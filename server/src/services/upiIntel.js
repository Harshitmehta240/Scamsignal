import Report from '../models/Report.js';
import { validateUpi } from '../utils/upi.js';

/**
 * UPI intelligence service.
 *
 * Evidence sources:
 *   1. Format validation (utils/upi.js)
 *   2. ScamSignal community reports (existing Report collection, Approved only)
 *   3. External sources: none has a verified, permitted public API, so each is
 *      reported honestly as "not queried" instead of pretending it was checked.
 *
 * Risk categories (transparent, count-based; no invented scores):
 *   HIGH_RISK         >= 3 approved matching community reports
 *   SUSPICIOUS        1-2 approved matching community reports
 *   NO_KNOWN_REPORTS  community lookup worked and found 0 approved reports
 *   UNABLE_TO_VERIFY  the community lookup failed
 */

export const HIGH_RISK_MIN_REPORTS = 3;
export const SUSPICIOUS_MIN_REPORTS = 1;

const MAX_EVIDENCE_REPORTS = 5;
const EXCERPT_LENGTH = 220;
const QUERY_TIMEOUT_MS = 5000;

export const CLASSIFICATIONS = {
  HIGH_RISK: { label: 'High Risk', level: 'high' },
  SUSPICIOUS: { label: 'Suspicious', level: 'medium' },
  NO_KNOWN_REPORTS: { label: 'No Known Reports', level: 'low' },
  // level null = nothing meaningful to save into scan history
  UNABLE_TO_VERIFY: { label: 'Unable to Verify', level: null },
};

const CATEGORY_LABELS = {
  phishing: 'Phishing',
  'upi-fraud': 'UPI fraud',
  'fake-job': 'Fake job',
  impersonation: 'Impersonation',
  'qr-fraud': 'QR fraud',
  other: 'Other',
};
const catLabel = (c) => CATEGORY_LABELS[c] || String(c);

/* ---------------- external sources ---------------- */

/**
 * Honest status of every external source we investigated. Nothing here is
 * queried: none offers a documented public reputation API we are permitted to
 * use. If one is added later, set status to 'available' and fill `findings`.
 */
export function getExternalSources() {
  return [
    {
      id: 'i4c-ncrp',
      name: 'I4C / National Cyber Crime Reporting Portal suspect registry',
      kind: 'reputation',
      status: 'not_available',
      findings: [],
      note: 'No public API is documented. We do not scrape websites or bypass access controls.',
    },
    {
      id: 'rbih-dpip',
      name: 'RBIH Digital Payment Intelligence Platform',
      kind: 'reputation',
      status: 'not_available',
      findings: [],
      note: 'Designed for banks. No public or third-party API is documented.',
    },
    {
      id: 'scamdb-india',
      name: 'ScamDB India',
      kind: 'reputation',
      status: 'not_available',
      findings: [],
      note: 'No official service or API could be verified.',
    },
    {
      id: 'payu-validate-vpa',
      name: 'PayU Validate VPA',
      kind: 'validation',
      status: 'not_configured',
      findings: [],
      note: 'Not enabled. It would only confirm that a VPA exists, never whether it is trustworthy, and it requires a PayU merchant account.',
    },
  ];
}

/* ---------------- community reports ---------------- */

function unavailableCommunity() {
  return { status: 'unavailable', reportCount: null, disputedCount: null, categories: [], reports: [] };
}

/**
 * Looks up Approved community reports for a normalized UPI ID.
 * Pending and Rejected reports are never counted. Disputed reports are only
 * counted separately and never treated as confirmed evidence.
 * Report authors are never returned.
 */
export async function lookupCommunity(upiId, reportModel = Report) {
  const approved = { type: 'upi', targetKey: upiId, status: 'Approved' };
  const disputed = { type: 'upi', targetKey: upiId, status: 'Disputed' };

  const [reportCount, byCategory, rows, disputedCount] = await Promise.all([
    reportModel.countDocuments(approved).maxTimeMS(QUERY_TIMEOUT_MS),
    reportModel
      .aggregate([
        { $match: approved },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ])
      .option({ maxTimeMS: QUERY_TIMEOUT_MS }),
    reportModel
      .find(approved)
      .sort({ helpful: -1, createdAt: -1 })
      .limit(MAX_EVIDENCE_REPORTS)
      .select('category description helpful commentCount createdAt')
      .maxTimeMS(QUERY_TIMEOUT_MS)
      .lean(),
    reportModel.countDocuments(disputed).maxTimeMS(QUERY_TIMEOUT_MS),
  ]);

  return {
    status: 'available',
    reportCount,
    disputedCount,
    categories: byCategory.map((c) => ({ category: c._id, count: c.count })),
    reports: rows.map((r) => ({
      id: String(r._id),
      category: r.category,
      excerpt: String(r.description || '').slice(0, EXCERPT_LENGTH),
      helpful: r.helpful || 0,
      commentCount: r.commentCount || 0,
      createdAt: r.createdAt,
    })),
  };
}

/* ---------------- risk engine ---------------- */

const FORMAT_SIGNAL = {
  level: 'info',
  title: 'UPI ID format is valid',
  text: 'The structure matches name@provider. This does not prove that the account exists or who owns it.',
};

const EXTERNAL_SIGNAL = {
  level: 'info',
  title: 'External intelligence not checked',
  text: 'No external scam-reputation source with a permitted public API is available, so only ScamSignal community reports were used.',
};

/**
 * Pure function: community evidence in, classification + reasons out.
 */
export function assessRisk({ community }) {
  const signals = [FORMAT_SIGNAL];

  if (!community || community.status !== 'available') {
    signals.push({
      level: 'info',
      title: 'Community lookup unavailable',
      text: 'ScamSignal could not search its community reports just now, so no conclusion can be drawn about this UPI ID.',
    });
    signals.push(EXTERNAL_SIGNAL);
    return {
      classification: 'UNABLE_TO_VERIFY',
      signals,
      message: 'We could not complete the community report lookup right now, so nothing can be concluded. Please try again shortly.',
    };
  }

  const n = community.reportCount;
  const cats = community.categories.map((c) => `${catLabel(c.category)} (${c.count})`).join(', ');

  let classification;
  let message;

  if (n >= HIGH_RISK_MIN_REPORTS) {
    classification = 'HIGH_RISK';
    message = `${n} approved community reports match this UPI ID. Treat it as high risk and do not send money until you have independently verified who you are paying.`;
    signals.push({
      level: 'high',
      title: `${n} approved community reports match this UPI ID`,
      text: `Reported as: ${cats}. These are allegations submitted by ScamSignal users and approved by moderators, not proof.`,
    });
  } else if (n >= SUSPICIOUS_MIN_REPORTS) {
    classification = 'SUSPICIOUS';
    message = `${n} approved community ${n === 1 ? 'report matches' : 'reports match'} this UPI ID. The evidence is limited, so be cautious and verify the recipient independently.`;
    signals.push({
      level: 'medium',
      title: `${n} approved community ${n === 1 ? 'report matches' : 'reports match'} this UPI ID`,
      text: `Reported as: ${cats}. These are allegations submitted by ScamSignal users and approved by moderators, not proof.`,
    });
  } else {
    classification = 'NO_KNOWN_REPORTS';
    message = 'No approved ScamSignal community reports match this UPI ID. This does not mean it is safe: only ScamSignal community reports were checked.';
    signals.push({
      level: 'low',
      title: 'No approved community reports found',
      text: 'Nobody has had a report about this UPI ID approved on ScamSignal. That is not a guarantee of safety.',
    });
  }

  if (community.disputedCount > 0) {
    signals.push({
      level: 'info',
      title: `${community.disputedCount} disputed ${community.disputedCount === 1 ? 'report' : 'reports'} not counted`,
      text: 'Disputed reports are under review and are not treated as confirmed evidence.',
    });
  }

  signals.push(EXTERNAL_SIGNAL);
  return { classification, signals, message };
}

/* ---------------- orchestration ---------------- */

/**
 * Full UPI check. Returns either
 *   { ok: false, status: 400, code, error }
 * or
 *   { ok: true, body }   (body is the JSON response)
 *
 * `reportModel` can be injected for testing; production uses the real Report model.
 */
export async function checkUpi(rawInput, { reportModel = Report } = {}) {
  const v = validateUpi(rawInput);
  if (!v.ok) return { ok: false, status: 400, code: v.code, error: v.error };

  let community;
  try {
    community = await lookupCommunity(v.upiId, reportModel);
  } catch (err) {
    // Log only the error type. Never log the UPI ID or the database error text.
    console.error('UPI community lookup failed:', err?.name || 'Error', err?.code || '');
    community = unavailableCommunity();
  }

  const { classification, signals, message } = assessRisk({ community });
  const meta = CLASSIFICATIONS[classification];

  return {
    ok: true,
    body: {
      success: true,
      upiId: v.upiId,
      handle: v.handle,
      formatValid: true,
      classification,
      label: meta.label,
      level: meta.level,
      message,
      community,
      externalSources: getExternalSources(),
      signals,
      checkedAt: new Date().toISOString(),
    },
  };
}