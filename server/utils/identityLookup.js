const crypto = require('crypto');

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Generates deduplicated SHA-256 mobileHash candidates so encrypted mobileNumber
 * records match regardless of +91 / 91 / leading-0 / raw 10-digit formatting.
 */
const getMobileHashCandidates = (rawDigits) => {
  const digits = String(rawDigits || '').replace(/\D/g, '');
  if (digits.length < 7) return [];

  const candidateDigits = new Set([digits]);
  if (digits.length === 10) {
    candidateDigits.add(`91${digits}`);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    candidateDigits.add(digits.slice(2));
  } else if (digits.length === 11 && digits.startsWith('0')) {
    const stripped = digits.slice(1);
    candidateDigits.add(stripped);
    candidateDigits.add(`91${stripped}`);
  }

  return Array.from(candidateDigits).map((d) =>
    crypto.createHash('sha256').update(d).digest('hex')
  );
};

module.exports = {
  escapeRegex,
  getMobileHashCandidates,
};
