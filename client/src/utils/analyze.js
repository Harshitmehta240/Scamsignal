
export const LABELS = {
  high: 'High Risk',
  medium: 'Suspicious',
  low: 'No Major Warning Signs',
  unknown: 'Unknown',
};

function result(level, signals, details = [], extra = {}) {
  return { level, signals, details, ...extra };
}

function signal(level, title, text) {
  return { level, title, text };
}

// URL pattern analysis
export function analyzeUrl(input) {
  const value = String(input || '').trim();

  if (!value) return { error: 'Please enter a URL.' };

  let url;

  try {
    url = new URL(
      /^https?:\/\//i.test(value) ? value : `https://${value}`
    );
  } catch {
    return { error: 'Please enter a valid URL.' };
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    return { error: 'Unsupported URL protocol.' };
  }

  const signals = [];
  const host = url.hostname.toLowerCase();
  const full = value.toLowerCase();

  if (url.protocol === 'http:') {
    signals.push(signal(
      'medium',
      'Unencrypted connection',
      'This URL uses HTTP instead of HTTPS.'
    ));
  }

  if (url.username || url.password || full.includes('@')) {
    signals.push(signal(
      'high',
      'Unusual URL structure',
      'User information or an @ symbol may hide the actual destination.'
    ));
  }

  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(host)) {
    signals.push(signal(
      'high',
      'IP address used as domain',
      'The destination uses an IP address instead of a regular domain name.'
    ));
  }

  if (host.startsWith('xn--') || host.includes('.xn--')) {
    signals.push(signal(
      'medium',
      'Internationalized domain',
      'The domain contains encoded characters. Check carefully for lookalike characters.'
    ));
  }

  if (
    /bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly|shorturl\.at/i.test(host)
  ) {
    signals.push(signal(
      'medium',
      'Shortened URL',
      'The final destination is hidden behind a URL shortener.'
    ));
  }

  if (
    /login|verify|secure|account|update|wallet|banking|password|claim|reward/i.test(
      url.pathname + url.search
    )
  ) {
    signals.push(signal(
      'medium',
      'Sensitive-action keywords',
      'The URL contains words commonly used in account verification or reward-related scams.'
    ));
  }

  if (host.split('.').length >= 5) {
    signals.push(signal(
      'medium',
      'Multiple subdomains',
      'This domain has several subdomain levels. Verify the actual registered domain.'
    ));
  }

  if (signals.length === 0) {
    signals.push(signal(
      'low',
      'No obvious URL patterns detected',
      'Basic pattern checks did not identify common warning signs. This does not establish trustworthiness.'
    ));
  }

  const level = signals.some(s => s.level === 'high')
    ? 'high'
    : signals.some(s => s.level === 'medium')
      ? 'medium'
      : 'low';

  return result(level, signals, [
    { k: 'Domain', v: host },
    { k: 'Protocol', v: url.protocol.replace(':', '').toUpperCase() },
  ]);
}

// Phone number format analysis
export function analyzePhone(input) {
  const value = String(input || '').trim();

  if (!value) return { error: 'Please enter a phone number.' };

  const digits = value.replace(/\D/g, '');

  if (digits.length < 7 || digits.length > 15) {
    return { error: 'Please enter a phone number containing 7 to 15 digits.' };
  }

  const signals = [];

  if (/^(\d)\1+$/.test(digits)) {
    signals.push(signal(
      'high',
      'Repeated digits',
      'This number contains only repeated digits and may not be a genuine phone number.'
    ));
  }

  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    signals.push(signal(
      'low',
      'Indian mobile number format',
      'The number matches a common 10-digit Indian mobile format. This does not verify its owner.'
    ));
  } else {
    signals.push(signal(
      'low',
      'Number format detected',
      'The number has a plausible length, but its ownership and reputation have not been verified.'
    ));
  }

  const level = signals.some(s => s.level === 'high') ? 'high' : 'low';

  return result(level, signals, [
    { k: 'Digits', v: digits.length },
  ]);
}

// UPI ID format analysis
export function analyzeUpi(input) {
  const value = String(input || '').trim().toLowerCase();

  if (!value) return { error: 'Please enter a UPI ID.' };

  const signals = [];

  const validFormat =
    /^[a-z0-9._-]{2,256}@[a-z0-9.-]{2,64}$/.test(value);

  if (!validFormat) {
    signals.push(signal(
      'medium',
      'Invalid UPI ID format',
      'This value does not match the expected UPI ID structure: name@provider.'
    ));

    return result('medium', signals);
  }

  signals.push(signal(
    'low',
    'UPI ID format looks valid',
    'The ID matches a basic UPI-style format. This does not verify the account holder or establish that the ID is trustworthy.'
  ));

  return result('low', signals, [
    { k: 'UPI ID', v: value },
    { k: 'Provider handle', v: value.split('@')[1] },
  ]);
}

// QR content analysis
export function analyzeQrContent(input) {
  const value = String(input || '').trim();

  if (!value) return { error: 'No readable content found in the QR code.' };

  if (/^https?:\/\//i.test(value)) {
    const r = analyzeUrl(value);
    return {
      ...r,
      decoded: value,
    };
  }

  if (/^upi:\/\/pay\?/i.test(value)) {
    const signals = [
      signal(
        'medium',
        'UPI payment QR detected',
        'This QR contains payment information. Verify the recipient and amount in your payment app before authorizing anything.'
      ),
    ];

    try {
      const params = new URL(value).searchParams;
      const payee = params.get('pa');
      const amount = params.get('am');

      const details = [];

      if (payee) details.push({ k: 'Payee UPI ID', v: payee });
      if (amount) details.push({ k: 'Requested amount', v: amount });

      return result('medium', signals, details, { decoded: value });
    } catch {
      return result('medium', signals, [], { decoded: value });
    }
  }

  return result(
    'medium',
    [
      signal(
        'medium',
        'Unrecognized QR content',
        'The QR contains text or data that could not be classified as a standard web link or UPI payment.'
      ),
    ],
    [{ k: 'Content', v: value.slice(0, 300) }],
    { decoded: value }
  );
}
