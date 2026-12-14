export function normalizeTarget(type, raw) {
  const t = String(raw || '').trim().toLowerCase();
  if (type === 'url') {
    try {
      const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//.test(t) ? t : `http://${t}`);
      return u.hostname.replace(/^www\./, '');
    } catch { return t; }
  }
  if (type === 'phone') {
    const d = t.replace(/\D/g, '');
    return d.length >= 10 ? d.slice(-10) : d;
  }
  return t;
}