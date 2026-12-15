export const getPasswordRequirements = (password = '', t) => {
  const rules = [
    {
      key: 'atLeast8Chars',
      test: (pw) => pw.length >= 8,
    },
    {
      key: 'uppercaseLetter',
      test: (pw) => /[A-Z]/.test(pw),
    },
    {
      key: 'lowercaseLetter',
      test: (pw) => /[a-z]/.test(pw),
    },
    {
      key: 'number',
      test: (pw) => /\d/.test(pw),
    },
    {
      key: 'specialChar',
      test: (pw) => /[^A-Za-z0-9\s]/.test(pw),
    },
  ];

  return rules.map((rule) => ({
    label: t ? t(`auth.validation.${rule.key}`) : rule.key,
    met: rule.test(password),
  }));
};

export const isPasswordStrongEnough = (password = '') => {
  const tests = [
    (pw) => pw.length >= 8,
    (pw) => /[A-Z]/.test(pw),
    (pw) => /[a-z]/.test(pw),
    (pw) => /\d/.test(pw),
    (pw) => /[^A-Za-z0-9\s]/.test(pw),
  ];
  return tests.every(test => test(password));
};

export const formatApiError = (error, fallbackMessage) => {
  const details = error?.response?.data?.details;

  if (Array.isArray(details) && details.length > 0) {
    const messages = details
      .map((detail) => detail?.message)
      .filter(Boolean);

    if (messages.length > 0) {
      return Array.from(new Set(messages)).join(' • ');
    }
  }

  const rawError = error?.response?.data?.error || error?.message || fallbackMessage;

  // Clean guard: Never expose technical refresh token errors directly to end users
  if (typeof rawError === 'string' && (rawError.toLowerCase().includes('refresh token') || rawError.includes('AUTH_REFRESH_FAILED'))) {
    return 'Your session has expired. Please sign in again.';
  }

  return rawError;
};
