
import { analyzeUrl } from '../../../client/src/utils/analyze.js';

const VT_BASE = 'https://www.virustotal.com/api/v3';
const GSB_BASE = 'https://safebrowsing.googleapis.com/v4/threatMatches:find';

function normalizeUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) throw new Error('Please enter a URL.');
  if (raw.length > 2048) throw new Error('URL is too long.');

  let parsed;
  try {
    parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new Error('Please enter a valid URL.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only HTTP and HTTPS URLs can be checked.');
  }

  if (!parsed.hostname || parsed.hostname.includes(' ')) {
    throw new Error('Invalid website address.');
  }

  return parsed.href;
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

async function request(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    const body = safeJson(await response.text());

    if (!response.ok) {
      const error = new Error(
        body?.error?.message ||
        body?.error ||
        `Provider HTTP ${response.status}`
      );
      error.status = response.status;
      throw error;
    }

    return body;
  } finally {
    clearTimeout(timer);
  }
}

// VIRUSTOTAL
async function checkVirusTotal(url) {
  const key = process.env.VIRUSTOTAL_API_KEY;

  if (!key) {
    return {
      configured: false,
      available: false,
      reason: 'API key not configured',
    };
  }

  const id = Buffer.from(url)
    .toString('base64url')
    .replace(/=+$/g, '');

  try {
    let data;

    try {
      data = await request(`${VT_BASE}/urls/${id}`, {
        headers: {
          'x-apikey': key,
          accept: 'application/json',
        },
      });
    } catch (error) {
      if (error.status !== 404) throw error;

      const form = new URLSearchParams({ url });

      const submitted = await request(`${VT_BASE}/urls`, {
        method: 'POST',
        headers: {
          'x-apikey': key,
          'content-type': 'application/x-www-form-urlencoded',
        },
        body: form,
      });

      const analysisId = submitted?.data?.id;

      if (!analysisId) {
        throw new Error('VirusTotal did not return an analysis ID.');
      }

      const analysis = await request(
        `${VT_BASE}/analyses/${encodeURIComponent(analysisId)}`,
        {
          headers: { 'x-apikey': key },
        }
      );

      const stats = analysis?.data?.attributes?.stats || {};

      return {
        configured: true,
        available: true,
        status: analysis?.data?.attributes?.status || 'queued',
        stats: {
          malicious: Number(stats.malicious || 0),
          suspicious: Number(stats.suspicious || 0),
          harmless: Number(stats.harmless || 0),
          undetected: Number(stats.undetected || 0),
        },
        permalink: `https://www.virustotal.com/gui/url/${id}`,
      };
    }

    const attrs = data?.data?.attributes || {};
    const stats = attrs.last_analysis_stats || {};

    return {
      configured: true,
      available: true,
      status: 'completed',
      stats: {
        malicious: Number(stats.malicious || 0),
        suspicious: Number(stats.suspicious || 0),
        harmless: Number(stats.harmless || 0),
        undetected: Number(stats.undetected || 0),
      },
      permalink: `https://www.virustotal.com/gui/url/${id}`,
    };
  } catch (error) {
    return {
      configured: true,
      available: false,
      reason: error.message,
    };
  }
}

// GOOGLE SAFE BROWSING
async function checkGoogleSafeBrowsing(url) {
  const key = process.env.GOOGLE_SAFE_BROWSING_API_KEY;

  if (!key) {
    return {
      configured: false,
      available: false,
      reason: 'API key not configured',
      matches: [],
    };
  }

  try {
    const body = await request(
      `${GSB_BASE}?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          client: {
            clientId: 'scamsignal',
            clientVersion: '1.0.0',
          },
          threatInfo: {
            threatTypes: [
              'MALWARE',
              'SOCIAL_ENGINEERING',
              'UNWANTED_SOFTWARE',
              'POTENTIALLY_HARMFUL_APPLICATION',
            ],
            platformTypes: ['ANY_PLATFORM'],
            threatEntryTypes: ['URL'],
            threatEntries: [{ url }],
          },
        }),
      }
    );

    return {
      configured: true,
      available: true,
      matches: (body.matches || []).map((match) => ({
        threatType: match.threatType || 'UNKNOWN',
        platformType: match.platformType || 'UNKNOWN',
      })),
    };
  } catch (error) {
    return {
      configured: true,
      available: false,
      reason: error.message,
      matches: [],
    };
  }
}

// PHISHTANK
async function checkPhishTank(url) {
  const key = process.env.PHISHTANK_API_KEY;

  if (!key) {
    return {
      configured: false,
      available: false,
      inDatabase: false,
      verified: false,
      valid: false,
      reason: 'API key not configured',
    };
  }

  try {
    const form = new URLSearchParams({
      url,
      format: 'json',
      app_key: key,
    });

    const body = await request(
      'https://checkurl.phishtank.com/checkurl/',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/x-www-form-urlencoded',
          accept: 'application/json',
          'user-agent': 'phishtank/ScamSignal-URLChecker',
        },
        body: form,
      }
    );

    const result = body?.results || {};

    const yes = (value) =>
      value === true ||
      value === 'y' ||
      value === 'yes' ||
      value === 1;

    return {
      configured: true,
      available: true,
      inDatabase: yes(result.in_database),
      verified: yes(result.verified),
      valid: yes(result.valid),
      phishId: result.phish_id || null,
      detailPage: result.phish_detail_page || null,
    };
  } catch (error) {
    return {
      configured: true,
      available: false,
      inDatabase: false,
      verified: false,
      valid: false,
      reason: error.message,
    };
  }
}

// OPTIONAL AI EXPLANATION
async function explainWithAI(url, level, signals) {
  const key = process.env.OPENAI_API_KEY;

  if (!key) {
    return { status: 'not_configured', text: null };
  }

  try {
    const body = await request(
      'https://api.openai.com/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          authorization: `Bearer ${key}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
          temperature: 0.2,
          max_tokens: 180,
          messages: [
            {
              role: 'system',
              content:
                'Explain the URL security evidence in simple language. Never invent information or claim that a website is guaranteed safe.',
            },
            {
              role: 'user',
              content: JSON.stringify({
                url,
                verdict: level,
                signals,
              }),
            },
          ],
        }),
      },
      15000
    );

    return {
      status: 'available',
      text: body?.choices?.[0]?.message?.content?.trim() || null,
    };
  } catch {
    return { status: 'unavailable', text: null };
  }
}

// MAIN URL CHECKER
export async function checkUrl(input) {
  const url = normalizeUrl(input);
  const local = analyzeUrl(url);

  const [virusTotal, googleSafeBrowsing, phishTank] =
    await Promise.all([
      checkVirusTotal(url),
      checkGoogleSafeBrowsing(url),
      checkPhishTank(url),
    ]);

  const signals = [...(local.signals || [])];

  const vtStats = virusTotal.stats || {};

  const vtMalicious =
    virusTotal.available && vtStats.malicious > 0;

  const vtSuspicious =
    virusTotal.available && vtStats.suspicious > 0;

  const gsbDetected =
    googleSafeBrowsing.available &&
    googleSafeBrowsing.matches.length > 0;

  const phishTankConfirmed =
    phishTank.available &&
    phishTank.inDatabase &&
    phishTank.verified &&
    phishTank.valid;

  const phishTankUnverified =
    phishTank.available &&
    phishTank.inDatabase &&
    !phishTankConfirmed;

  if (phishTankConfirmed) {
    signals.unshift({
      level: 'high',
      title: 'Confirmed Phishing - PhishTank',
      text: `This URL is listed as verified and currently valid phishing. Report ID: ${phishTank.phishId || 'Available'}.`,
    });
  } else if (phishTankUnverified) {
    signals.unshift({
      level: 'medium',
      title: 'PhishTank Report Found',
      text: 'A report exists, but it is not both verified and currently valid.',
    });
  } else if (phishTank.available) {
    signals.push({
      level: 'low',
      title: 'No PhishTank Match',
      text: 'No matching phishing report was returned. This does not prove safety.',
    });
  }

  if (vtMalicious || vtSuspicious) {
    signals.unshift({
      level: vtMalicious ? 'high' : 'medium',
      title: `VirusTotal: ${vtStats.malicious || 0} malicious, ${vtStats.suspicious || 0} suspicious`,
      text: 'Security vendors have returned detections for this URL.',
    });
  } else if (virusTotal.available) {
    signals.push({
      level: 'low',
      title: 'No VirusTotal Detection',
      text: 'No malicious or suspicious detections were returned.',
    });
  }

  if (gsbDetected) {
    signals.unshift({
      level: 'high',
      title: 'Google Safe Browsing Warning',
      text: `Threat types: ${googleSafeBrowsing.matches
        .map((m) => m.threatType)
        .join(', ')}`,
    });
  } else if (googleSafeBrowsing.available) {
    signals.push({
      level: 'low',
      title: 'No Google Safe Browsing Match',
      text: 'Google returned no known threat match.',
    });
  }

  const localWarning =
    local.level === 'medium' || local.level === 'high';

  let level = 'unknown';

  if (phishTankConfirmed || gsbDetected || vtMalicious) {
    level = 'high';
  } else if (
    phishTankUnverified ||
    vtSuspicious ||
    localWarning
  ) {
    level = 'medium';
  } else if (
    virusTotal.available ||
    googleSafeBrowsing.available ||
    phishTank.available
  ) {
    level = 'low';
  }

  const ai = await explainWithAI(url, level, signals);

  const details = [
    { k: 'URL', v: url },
    { k: 'Domain', v: new URL(url).hostname },
    {
      k: 'VirusTotal',
      v: !virusTotal.configured
        ? 'Not configured'
        : !virusTotal.available
          ? 'Unavailable'
          : `${vtStats.malicious || 0} malicious / ${vtStats.suspicious || 0} suspicious`,
    },
    {
      k: 'Google Safe Browsing',
      v: !googleSafeBrowsing.configured
        ? 'Not configured'
        : !googleSafeBrowsing.available
          ? 'Unavailable'
          : gsbDetected
            ? `${googleSafeBrowsing.matches.length} threat match(es)`
            : 'No match',
    },
    {
      k: 'PhishTank',
      v: !phishTank.configured
        ? 'Not configured'
        : !phishTank.available
          ? 'Unavailable'
          : phishTankConfirmed
            ? 'Verified phishing'
            : phishTankUnverified
              ? 'Report found, not verified'
              : 'No match',
    },
  ];

  if (phishTank.detailPage) {
    details.push({
      k: 'PhishTank Report',
      v: phishTank.detailPage,
    });
  }

  if (ai.text) {
    details.push({
      k: 'AI Explanation',
      v: ai.text,
    });
  }

  const providers = {
    virusTotal,
    googleSafeBrowsing,
    phishTank,
  };

  const configuredCount = [
    virusTotal,
    googleSafeBrowsing,
    phishTank,
  ].filter((p) => p.configured).length;

  const availableCount = [
    virusTotal,
    googleSafeBrowsing,
    phishTank,
  ].filter((p) => p.available).length;

  return {
    success: true,
    url,
    level,
    signals,
    details,
    providers,
    aiExplanation: ai.text,
    aiStatus: ai.status,
    coverage: {
      configured: configuredCount,
      available: availableCount,
      total: 3,
    },
    disclaimer:
      'No detection does not guarantee that a website is safe. New or unreported phishing links may not appear in these databases.',
  };
}
