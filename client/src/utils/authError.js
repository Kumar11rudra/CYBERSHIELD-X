export const NETWORK_UNREACHABLE_MESSAGE =
  'Cannot reach the CyberShield X server right now (it may be waking up). Please wait a few seconds and try again.';

export function isNetworkOrTimeoutError(err) {
  if (!err) return false;
  if (!err.response) {
    return (
      err.code === 'ECONNABORTED' ||
      err.code === 'ERR_NETWORK' ||
      err.message === 'Network Error' ||
      /timeout/i.test(err.message || '')
    );
  }
  return err.response.status >= 502 && err.response.status <= 504;
}

export function getFriendlyAuthError(err, fallback = 'Authentication failed. Please try again.') {
  if (isNetworkOrTimeoutError(err)) {
    return NETWORK_UNREACHABLE_MESSAGE;
  }
  return err?.response?.data?.error || err?.message || fallback;
}
