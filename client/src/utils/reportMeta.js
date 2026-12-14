export const TYPE_OPTS = [
  ['url', 'Website / link'], ['phone', 'Phone number'], ['upi', 'UPI ID'], ['qr', 'QR code'], ['other', 'Other'],
];
export const CAT_OPTS = [
  ['phishing', 'Phishing'], ['upi-fraud', 'UPI fraud'], ['fake-job', 'Fake job'],
  ['impersonation', 'Impersonation'], ['qr-fraud', 'QR fraud'], ['other', 'Other'],
];
export const label = (opts, k) => opts.find((o) => o[0] === k)?.[1] || k;
export const STATUS_TONE = { Pending: '#ffb23d', Approved: '#c6ff3d', Rejected: '#ff5d5d', Disputed: '#4fe3ff' };

export function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const dd = Math.floor(h / 24);
  if (dd < 30) return `${dd}d ago`;
  return new Date(d).toLocaleDateString();
}