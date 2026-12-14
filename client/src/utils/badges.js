export const BADGES = [
  { id: 'first-scan', name: 'First Check', desc: 'Save your first scan.' },
  { id: 'scanner-10', name: 'Vigilant', desc: 'Save 10 scans.' },
  { id: 'first-report', name: 'First Report', desc: 'Submit your first community report.' },
  { id: 'reporter-5', name: 'Watchful Reporter', desc: 'Get 5 reports approved.' },
  { id: 'voice', name: 'Voice', desc: 'Post your first comment.' },
  { id: 'helper-10', name: 'Trusted Helper', desc: 'Receive 10 helpful votes.' },
];

export const LEVELS = [
  { name: 'Rookie', min: 0 },
  { name: 'Watcher', min: 50 },
  { name: 'Guardian', min: 150 },
  { name: 'Sentinel', min: 400 },
];

export function levelFor(points = 0) {
  let i = 0;
  LEVELS.forEach((l, idx) => { if (points >= l.min) i = idx; });
  const cur = LEVELS[i];
  const next = LEVELS[i + 1] || null;
  const pct = next ? Math.round(((points - cur.min) / (next.min - cur.min)) * 100) : 100;
  return { cur, next, pct };
}