import { normalizeTarget } from './normalize.js';

/**
 * UPI ID validation + normalization.
 *
 * Normalization deliberately reuses normalizeTarget('upi', ...) from
 * ./normalize.js, the same function that creates Report.targetKey when a
 * community report is filed. That guarantees a checked UPI ID is compared
 * with reports using exactly the same key.
 *
 * A valid-looking UPI ID does NOT prove the account exists or who owns it.
 */

export const UPI_MAX_RAW_LENGTH = 120;

// name@handle  -> name: 2-64 chars of a-z 0-9 . _ -   handle: 2-32 chars of a-z 0-9 . -
const UPI_PATTERN = /^[a-z0-9._-]{2,64}@[a-z0-9.-]{2,32}$/;

const fail = (code, error) => ({ ok: false, code, error });

export function validateUpi(raw) {
  if (raw === undefined || raw === null) return fail('EMPTY', 'Please enter a UPI ID.');

  // Only plain strings are accepted. Objects/arrays (e.g. {"$ne":""}) are rejected
  // before they can get anywhere near a database query.
  if (typeof raw !== 'string') return fail('BAD_TYPE', 'The UPI ID must be text.');

  if (raw.length > UPI_MAX_RAW_LENGTH) {
    return fail('TOO_LONG', `That is too long to be a UPI ID (maximum ${UPI_MAX_RAW_LENGTH} characters).`);
  }

  const upiId = normalizeTarget('upi', raw);
  if (!upiId) return fail('EMPTY', 'Please enter a UPI ID.');

  if (!UPI_PATTERN.test(upiId)) {
    return fail(
      'BAD_FORMAT',
      'Enter a valid UPI ID in the form name@provider. Only letters, numbers, dots, hyphens and underscores are allowed.'
    );
  }

  const [localPart, handle] = upiId.split('@');
  if (!/[a-z]/.test(handle)) {
    return fail('BAD_FORMAT', 'The part after @ should be a payment provider handle such as okbank.');
  }

  return { ok: true, upiId, localPart, handle };
}