const logger = require('../utils/logger');

const CSRF_EXEMPT_PATTERNS = [
  /^\/webhooks(\/|$)/,
  /^\/ingestion\/cloud(\/|$)/,
  /^\/integrations\/[^/]+\/webhook(\/|$)/,
  /^\/security\/csp-violation$/,
  /^\/scan\/verify-signature$/,
];

const isAllowedOriginHost = (originUrl) => {
  if (!originUrl?.hostname) return false;
  if (/^(www\.)?cybershieldx\.in$/i.test(originUrl.hostname)) return true;
  if (/^([a-zA-Z0-9-]+\.)+pages\.dev$/i.test(originUrl.hostname)) return true;
  if (originUrl.hostname === 'cybershield-x.onrender.com') return true;
  if (process.env.NODE_ENV !== 'production' && ['localhost', '127.0.0.1'].includes(originUrl.hostname)) {
    return true;
  }

  const configured = [];
  ['CLIENT_URL', 'ALT_CLIENT_URL'].forEach((envKey) => {
    const val = process.env[envKey];
    if (val) {
      configured.push(...val.split(',').map((item) => item.trim()).filter(Boolean));
    }
  });

  return configured.some((entry) => {
    try {
      return new URL(entry).host === originUrl.host;
    } catch {
      return false;
    }
  });
};

const csrfProtection = (req, res, next) => {
  // Allow safe idempotent methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Exempt machine-to-machine signed webhook endpoints
  const relativePath = req.path || '';
  if (CSRF_EXEMPT_PATTERNS.some((pattern) => pattern.test(relativePath))) {
    return next();
  }

  const originHeader = req.headers.origin || req.headers.referer;
  const hasCookieAuth = Boolean(req.cookies?.token || req.cookies?.refreshToken);

  // Pure non-browser / test client without cookies and without Origin/Referer uses Bearer JWT headers
  if (!originHeader) {
    if (hasCookieAuth && process.env.NODE_ENV === 'production') {
      logger.warn(`[SECURITY] CSRF blocked: Missing origin/referer with cookie session for ${req.method} ${req.originalUrl}`);
      return res.status(403).json({
        success: false,
        error: 'CSRF protection: Missing trusted origin header',
        code: 'CSRF_ORIGIN_REQUIRED',
      });
    }
    return next();
  }

  let parsedOrigin;
  try {
    parsedOrigin = new URL(originHeader);
  } catch {
    logger.warn(`[SECURITY] CSRF blocked: Malformed origin ${originHeader} for ${req.method} ${req.originalUrl}`);
    return res.status(403).json({
      success: false,
      error: 'CSRF protection: Malformed origin header',
      code: 'CSRF_ORIGIN_INVALID',
    });
  }

  // Same-host requests or trusted Cloudflare/Render frontend origins pass
  const requestHost = req.headers.host;
  if (requestHost && parsedOrigin.host === requestHost) {
    return next();
  }

  if (!isAllowedOriginHost(parsedOrigin)) {
    logger.warn(`[SECURITY] CSRF blocked: Untrusted origin ${originHeader} for ${req.method} ${req.originalUrl}`);
    return res.status(403).json({
      success: false,
      error: 'CSRF protection: Untrusted origin',
      code: 'CSRF_ORIGIN_FORBIDDEN',
    });
  }

  next();
};

module.exports = { csrfProtection, isAllowedOriginHost };
