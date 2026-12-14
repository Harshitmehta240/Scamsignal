
export function normalizeTarget(type, target) {
  const value = String(target || '').trim();

  if (!value) return '';

  switch (type) {
    case 'url': {
      try {
        const url = new URL(
          /^https?:\/\//i.test(value) ? value : `https://${value}`
        );

        return (
          url.hostname.toLowerCase() +
          url.pathname.replace(/\/+$/, '') +
          url.search
        ).toLowerCase();
      } catch {
        return value.toLowerCase();
      }
    }

    case 'phone':
      return value.replace(/\D/g, '');

    case 'upi':
      return value.replace(/\s+/g, '').toLowerCase();

    case 'qr':
      return value.replace(/\s+/g, '').toLowerCase();

    case 'other':
    default:
      return value.toLowerCase().replace(/\s+/g, ' ');
  }
}
