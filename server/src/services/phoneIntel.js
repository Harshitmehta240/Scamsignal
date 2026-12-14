
import Report from '../models/Report.js';
import { normalizeTarget } from '../utils/normalize.js';

const IPQS_BASE = 'https://www.ipqualityscore.com/api/json/phone';
const CALLERAPI_BASE = 'https://api.callerapi.com/api/lookup';
const callerApiCache = new Map();
const CALLERAPI_CACHE_MS = 24 * 60 * 60 * 1000;

function makeSignal(level, title, text) {
  return { level, title, text };
}

function getCountryName(code) {
  if (!code || code === 'N/A') return 'Not available';

  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code;
  } catch {
    return code;
  }
}

function classifyRisk(data, reportCount, callerApi) {
  const score = Number(data.fraud_score);
  const callerScore = Number(callerApi?.spamScore);
  const callerReports = Number(callerApi?.totalComplaints || 0);

  if (
    data.recent_abuse === true ||
    data.risky === true ||
    data.spammer === true ||
    (Number.isFinite(score) && score >= 85) ||
    (Number.isFinite(callerScore) && callerScore >= 80) ||
    callerReports >= 3 ||
    reportCount >= 3
  ) {
    return 'high';
  }

  if (
    (Number.isFinite(score) && score >= 70) ||
    (Number.isFinite(callerScore) && callerScore >= 50) ||
    callerReports > 0 ||
    reportCount > 0
  ) {
    return 'medium';
  }

  return 'low';
}

function buildSignals(data, reportCount) {
  const signals = [];
  const score = Number(data.fraud_score);

  if (data.valid === true) {
    signals.push(makeSignal(
      'low',
      'Phone number format validated',
      'IPQS recognizes this as a valid phone number. Validity does not establish that the caller is trustworthy.'
    ));
  } else if (data.valid === false) {
    signals.push(makeSignal(
      'medium',
      'Phone number could not be validated',
      'IPQS could not validate this number. It may be invalid or unrecognized.'
    ));
  }

  if (Number.isFinite(score)) {
    const level = score >= 85 ? 'high' : score >= 70 ? 'medium' : 'low';

    signals.push(makeSignal(
      level,
      `IPQS fraud score: ${score}/100`,
      score >= 85
        ? 'IPQS returned a high fraud score. Treat this number with caution.'
        : score >= 70
          ? 'IPQS returned an elevated fraud score. Verify the caller independently.'
          : 'IPQS returned a low fraud score. This does not guarantee that the number is safe.'
    ));
  } else {
    signals.push(makeSignal(
      'info',
      'Fraud score unavailable',
      'The current IPQS response did not include a usable fraud score.'
    ));
  }

  if (data.recent_abuse === true) {
    signals.push(makeSignal(
      'high',
      'Recent abuse detected',
      'IPQS indicates recent abusive activity associated with this number.'
    ));
  } else if (data.recent_abuse === false) {
    signals.push(makeSignal(
      'low',
      'No recent abuse signal returned',
      'IPQS did not flag recent abuse in this lookup. This is not a safety guarantee.'
    ));
  } else {
    signals.push(makeSignal(
      'info',
      'Recent abuse status unavailable',
      'IPQS did not return this field for the current lookup.'
    ));
  }

  if (data.risky === true) {
    signals.push(makeSignal(
      'high',
      'Risky number indicator',
      'IPQS marked this number as risky.'
    ));
  }

  if (data.spammer === true) {
    signals.push(makeSignal(
      'high',
      'Spam activity indicator',
      'IPQS marked this number as associated with spam activity.'
    ));
  }

  if (data.VOIP === true) {
    signals.push(makeSignal(
      'medium',
      'VoIP number',
      'IPQS identifies this as a Voice over IP number. VoIP is not automatically fraudulent.'
    ));
  } else if (data.VOIP === false) {
    signals.push(makeSignal(
      'low',
      'No VoIP signal returned',
      'IPQS did not identify this number as VoIP.'
    ));
  }

  if (data.prepaid === true) {
    signals.push(makeSignal(
      'info',
      'Prepaid line',
      'IPQS identifies this as a prepaid line. Prepaid status alone is not evidence of fraud.'
    ));
  }

  if (data.active === false) {
    signals.push(makeSignal(
      'medium',
      'Inactive line indicator',
      'IPQS indicates that the line is inactive.'
    ));
  }

  if (reportCount >= 3) {
    signals.push(makeSignal(
      'high',
      'Multiple community reports',
      `${reportCount} approved ScamSignal community reports match this number.`
    ));
  } else if (reportCount > 0) {
    signals.push(makeSignal(
      'medium',
      'Community report found',
      `${reportCount} approved ScamSignal community report(s) match this number.`
    ));
  } else {
    signals.push(makeSignal(
      'low',
      'No approved community reports found',
      'No approved ScamSignal report matches this number. This does not prove it is safe.'
    ));
  }

  return signals;
}

async function lookupCommunity(phone) {
  const normalized = normalizeTarget('phone', phone);
  const keys = [normalized];

  if (normalized.startsWith('91') && normalized.length === 12) {
    keys.push(normalized.slice(2));
  }

  const filter = {
    type: 'phone',
    targetKey: { $in: keys },
    status: 'Approved',
  };

  const [count, rows] = await Promise.all([
    Report.countDocuments(filter),
    Report.find(filter)
      .select('category description helpful commentCount createdAt')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
  ]);

  const categories = {};

  for (const row of rows) {
    categories[row.category] = (categories[row.category] || 0) + 1;
  }

  return {
    count,
    categories: Object.entries(categories).map(([category, count]) => ({
      category,
      count,
    })),
    reports: rows.map((row) => ({
      category: row.category,
      excerpt: String(row.description || '').slice(0, 180),
      helpful: row.helpful || 0,
      commentCount: row.commentCount || 0,
      createdAt: row.createdAt,
    })),
  };
}

async function lookupCallerApi(phoneDigits) {
  const apiKey = process.env.CALLERAPI_API_KEY;

  if (!apiKey) {
    return {
      configured: false,
      available: false,
      reason: 'not_configured',
    };
  }

  const cached = callerApiCache.get(phoneDigits);

  if (cached && Date.now() - cached.timestamp < CALLERAPI_CACHE_MS) {
    return { ...cached.value, cached: true };
  }

  try {
    const response = await fetch(
      `${CALLERAPI_BASE}/${encodeURIComponent(phoneDigits)}?hlr=false`,
      {
        headers: {
          'x-auth': apiKey,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(12000),
      }
    );

    if (!response.ok) {
      const error = new Error(`CallerAPI HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }

    const body = await response.json();

    if (body.status !== 'success' || !body.data) {
      throw new Error('CallerAPI returned an unsuccessful response');
    }

    const data = body.data;
    const business = data.business_info || null;

    const value = {
      configured: true,
      available: true,
      phone: data.phone || null,
      entityType: data.entity_type || null,
      isSpam: typeof data.is_spam === 'boolean' ? data.is_spam : null,
      spamScore: Number.isFinite(Number(data.spam_score))
        ? Number(data.spam_score)
        : null,
      totalComplaints: Number.isFinite(Number(data.total_complaints))
        ? Number(data.total_complaints)
        : 0,
      complaints: Array.isArray(data.complaints)
        ? data.complaints.slice(0, 10).map((item) => ({
            subject: item.subject || item.category || 'Reported activity',
            comment: String(item.comment || item.description || '').slice(0, 220),
            createdAt: item.createdAt || item.created_at || item.date || null,
          }))
        : [],
      reputation: data.reputation || 'Not available',
      businessInfo: business
        ? {
            name: business.business_name || null,
            category: business.category || null,
            industry: business.industry || null,
            city: business.city || null,
            state: business.state || null,
            country: business.country || null,
            verified: business.verified === true,
          }
        : null,
    };

    callerApiCache.set(phoneDigits, {
      timestamp: Date.now(),
      value,
    });

    return value;
  } catch (error) {
    console.error(
      'CallerAPI phone lookup failed:',
      error?.message || error?.name || 'Error'
    );

    return {
      configured: true,
      available: false,
      reason:
        error.status === 401
          ? 'unauthorized'
          : error.status === 429
            ? 'rate_limited'
            : 'unavailable',
    };
  }
}

async function explainWithAI(phone, community, signals) {
  if (!process.env.OPENAI_API_KEY) {
    return {
      status: 'not_configured',
      text: 'AI explanation is not configured. Review the IPQS signals and community reports above.',
    };
  }

  const facts = {
    country: phone.country,
    countryCode: phone.countryCode,
    carrier: phone.carrier,
    lineType: phone.lineType,
    valid: phone.valid,
    active: phone.active,
    activeStatus: phone.activeStatus,
    fraudScore: phone.fraudScore,
    recentAbuse: phone.recentAbuse,
    risky: phone.risky,
    spammer: phone.spammer,
    voip: phone.voip,
    prepaid: phone.prepaid,
    leaked: phone.leaked,
    userActivity: phone.userActivity,
    communityReportCount: community.count,
    callerApi: phone.callerApi || null,
    signals: signals.map(({ level, title, text }) => ({
      level,
      title,
      text,
    })),
  };

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        instructions: [
          'You are ScamSignal, a phone-number risk explanation assistant.',
          'Explain only the supplied provider and community facts.',
          'Never invent a carrier, owner, location, activity, or criminal allegation.',
          'Do not identify or accuse the owner of a phone number.',
          'A valid number, low fraud score, prepaid line, or VoIP line alone does not prove safety or fraud.',
          'Explicitly mention unavailable data when relevant.',
          'Write 3 to 5 concise sentences and end with a practical safety recommendation.',
        ].join(' '),
        input: JSON.stringify(facts),
        max_output_tokens: 220,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`OpenAI HTTP ${response.status}`);
    }

    const body = await response.json();

    const text = (body.output || [])
      .flatMap((item) => item.content || [])
      .filter((item) => item.type === 'output_text')
      .map((item) => item.text)
      .join('\n')
      .trim();

    return {
      status: text ? 'available' : 'unavailable',
      text: text || 'AI could not generate an explanation for this lookup.',
    };
  } catch (error) {
    console.error('Phone AI explanation failed:', error?.name || 'Error');

    return {
      status: 'unavailable',
      text: 'AI explanation is temporarily unavailable. The phone result below is still based on IPQS and community data.',
    };
  }
}

export async function checkPhone(rawPhone) {
  const input = String(rawPhone || '').trim();

  if (!input) {
    return {
      ok: false,
      status: 400,
      error: 'Please enter a phone number.',
    };
  }

  if (!input.startsWith('+')) {
    return {
      ok: false,
      status: 400,
      error: 'Enter an international phone number with its country code, for example +91 9876543210.',
    };
  }

  const digits = input.replace(/\D/g, '');

  if (digits.length < 8 || digits.length > 15) {
    return {
      ok: false,
      status: 400,
      error: 'Enter a phone number containing 8 to 15 digits.',
    };
  }

  const apiKey = process.env.IPQS_API_KEY;

  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      error: 'IPQS is not configured. Add IPQS_API_KEY to server/.env.',
    };
  }

  const endpoint = `${IPQS_BASE}/${encodeURIComponent(apiKey)}/${digits}`;

  let provider;

  try {
    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`IPQS HTTP ${response.status}`);
    }

    provider = await response.json();
  } catch (error) {
    console.error('IPQS phone lookup failed:', error?.name || 'Error');

    return {
      ok: false,
      status: 502,
      error: 'IPQS is temporarily unavailable. Please try again later.',
    };
  }

  if (provider.success !== true) {
    const message = String(provider.message || '');

    if (/insufficient credits/i.test(message)) {
      return {
        ok: false,
        status: 402,
        error: 'Your IPQS lookup credits are exhausted. Check your IPQS dashboard.',
      };
    }

    if (/premium|plan|upgrade/i.test(message)) {
      return {
        ok: false,
        status: 403,
        error: 'IPQS requires a plan upgrade for this lookup. No result was generated.',
      };
    }

    return {
      ok: false,
      status: 422,
      error: message || 'IPQS could not validate this phone number.',
    };
  }

  let community;

  try {
    community = await lookupCommunity(`+${digits}`);
  } catch (error) {
    console.error('Phone community lookup failed:', error?.name || 'Error');

    return {
      ok: false,
      status: 503,
      error: 'Community intelligence is temporarily unavailable. Please try again.',
    };
  }

  const callerApi = await lookupCallerApi(digits);

  const countryCode =
    provider.country && provider.country !== 'N/A'
      ? provider.country
      : null;

  const phone = {
    formatted: provider.formatted || `+${digits}`,
    localFormat: provider.local_format || 'N/A',
    country: getCountryName(countryCode),
    countryCode: countryCode || 'N/A',
    dialingCode: provider.dialing_code
      ? `+${provider.dialing_code}`
      : 'N/A',
    region: provider.region || 'N/A',
    city: provider.city || 'N/A',
    carrier: provider.carrier || 'N/A',
    lineType: provider.line_type || 'N/A',
    valid: typeof provider.valid === 'boolean' ? provider.valid : null,
    active: typeof provider.active === 'boolean' ? provider.active : null,
    activeStatus: provider.active_status || 'Not available on current plan',
    fraudScore: Number.isFinite(Number(provider.fraud_score))
      ? Number(provider.fraud_score)
      : null,
    recentAbuse: typeof provider.recent_abuse === 'boolean'
      ? provider.recent_abuse
      : null,
    risky: typeof provider.risky === 'boolean' ? provider.risky : null,
    spammer: typeof provider.spammer === 'boolean' ? provider.spammer : null,
    voip: typeof provider.VOIP === 'boolean' ? provider.VOIP : null,
    prepaid: typeof provider.prepaid === 'boolean' ? provider.prepaid : null,
    leaked: typeof provider.leaked === 'boolean' ? provider.leaked : null,
    userActivity: provider.user_activity || 'Not available on current plan',
    timezone: provider.timezone || 'N/A',
    doNotCall: typeof provider.do_not_call === 'boolean'
      ? provider.do_not_call
      : null,
    smsPumping: provider.sms_pumping || null,
    callerApi,
  };

  const externalReports = callerApi.available ? callerApi.totalComplaints : 0;
  const totalKnownReports = community.count + externalReports;
  const level = classifyRisk(provider, community.count, callerApi);
  const signals = buildSignals(provider, community.count);

  if (callerApi.available) {
    if (
      callerApi.isSpam === true ||
      externalReports >= 3 ||
      (callerApi.spamScore ?? 0) >= 80
    ) {
      signals.push(makeSignal(
        'high',
        'CallerAPI reports suspicious activity',
        `${externalReports} external complaint(s); CallerAPI spam score: ${callerApi.spamScore ?? 'not available'}.`
      ));
    } else if (externalReports > 0 || callerApi.isSpam === false) {
      signals.push(makeSignal(
        externalReports > 0 ? 'medium' : 'low',
        'CallerAPI reputation result',
        `${externalReports} external complaint(s); reputation: ${callerApi.reputation}.`
      ));
    } else {
      signals.push(makeSignal(
        'info',
        'CallerAPI found no recorded complaints',
        'CallerAPI returned zero complaints for this number. This does not prove the number is safe.'
      ));
    }
  } else if (callerApi.configured) {
    signals.push(makeSignal(
      'info',
      'CallerAPI lookup unavailable',
      'CallerAPI could not be reached for this lookup. IPQS and ScamSignal community results are still shown.'
    ));
  }

  const ai = await explainWithAI(phone, community, signals);

  return {
    ok: true,
    body: {
      success: true,
      level,
      phone,
      community,
      externalReputation: callerApi,
      reportTotals: {
        scamsignal: community.count,
        callerApi: externalReports,
        knownCombined: totalKnownReports,
      },
      aiExplanation: ai.text,
      aiStatus: ai.status,
      provider: callerApi.available
        ? 'IPQualityScore + CallerAPI'
        : 'IPQualityScore',
      plan: callerApi.available
        ? 'IPQS + CallerAPI lookup'
        : 'IPQS lookup',
      checkedAt: new Date().toISOString(),
      disclaimer: 'A phone number risk score is an indicator, not proof of fraud or safety.',
      signals,
    },
  };
}
