const crypto = require('crypto');
const mongoose = require('mongoose');
const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');
const SystemSettings = require('../models/SystemSettings');
const ActivityLog = require('../models/ActivityLog');
const logger = require('../utils/logger');

const resolveUser = async (id) => {
  try {
    const { getAuthModule } = require('../services/authComposition');
    const authModule = getAuthModule();
    if (authModule && authModule.userRepo) {
      const user = await authModule.userRepo.findById(id);
      if (user) return user;
    }
  } catch {}
  return await User.findById(id).select('-password');
};

// ─── Authenticate: Verify token + check banned status ─────────────────────────
const authenticate = async (req, res, next) => {
  try {
    let token = req.cookies?.token;
    
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      }
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_TOKEN_MISSING',
        errorDetails: { code: 'AUTH_TOKEN_MISSING', message: 'Authentication required' }
      });
    }

    const decoded = verifyToken(token);

    // Enforce session revocation verification
    if (decoded.sessionId) {
      const sessionService = require('../services/sessionService');
      const isSessionValid = await sessionService.isValid(decoded.sessionId);
      if (!isSessionValid) {
        return res.status(401).json({
          success: false,
          error: 'Session has been revoked. Please re-authenticate.',
          code: 'AUTH_SESSION_EXPIRED',
          errorDetails: { code: 'AUTH_SESSION_EXPIRED', message: 'Session has been revoked. Please re-authenticate.' }
        });
      }
    }

    // ─── #11: Session Fingerprinting (Anti-Hijacking) ─────────────────────────
    if (decoded.fingerprintHash) {
      const nexusToken = req.headers['x-nexus-session-token'];
      const isSafeMethod = ['get', 'head', 'options'].includes(req.method.toLowerCase());
      
      if (!nexusToken && !isSafeMethod) {
        return res.status(401).json({
          success: false,
          error: 'Session fingerprint missing. Please re-authenticate.',
          code: 'AUTH_TOKEN_INVALID',
          errorDetails: { code: 'AUTH_TOKEN_INVALID', message: 'Session fingerprint missing. Please re-authenticate.' }
        });
      }
      
      if (nexusToken) {
        const currentHash = crypto.createHash('sha256').update(nexusToken).digest('hex');
        if (currentHash !== decoded.fingerprintHash) {
          console.warn(`[SECURITY] Session Hijacking Attempt? Token fingerprint mismatch for user ${decoded.id}`);
          return res.status(401).json({
            success: false,
            error: 'Session context mismatch. Please re-authenticate.',
            code: 'AUTH_TOKEN_INVALID',
            errorDetails: { code: 'AUTH_TOKEN_INVALID', message: 'Session context mismatch. Please re-authenticate.' }
          });
        }
      }
    }

    const user = await resolveUser(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found or no longer exists',
        code: 'AUTH_UNAUTHORIZED',
        errorDetails: { code: 'AUTH_UNAUTHORIZED', message: 'User not found or no longer exists' }
      });
    }

    // ─── BANNED USER CHECK ─────────────────────────────────────────────────────
    if (user.isBanned) {
      return res.status(403).json({
        success: false,
        error: 'Your account has been suspended. Please contact support.',
        code: 'AUTH_ACCOUNT_DISABLED',
        errorDetails: { code: 'AUTH_ACCOUNT_DISABLED', message: 'Your account has been suspended. Please contact support.' }
      });
    }

    req.user = user;
    req.sessionId = decoded.sessionId;
    // ─── RED TEAM HARDENING: Session Tamper Detection ───────────────────────
    const currentFingerprint = crypto.createHash('sha256').update(req.get('User-Agent') + req.ip).digest('hex');
    
    // In a production scenario, we'd compare this against the stored session fingerprint
    // For now, we log any suspicious variance in the audit logs
    if (req.user.lastFingerprint && req.user.lastFingerprint !== currentFingerprint) {
      logger.warn(`[TAMPER ALERT] Session mismatch for user ${req.user._id}. Possible Hijack attempt from ${req.ip}`);
      await ActivityLog.create({
        userId: req.user._id,
        action: 'SESSION_TAMPER_DETECTED',
        status: 'warning',
        metadata: { ip: req.ip, userAgent: req.get('User-Agent'), details: 'Fingerprint mismatch detected' }
      });
    }

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token',
        code: 'AUTH_TOKEN_INVALID',
        errorDetails: { code: 'AUTH_TOKEN_INVALID', message: 'Invalid token' }
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expired',
        code: 'AUTH_SESSION_EXPIRED',
        errorDetails: { code: 'AUTH_SESSION_EXPIRED', message: 'Token expired' }
      });
    }
    next(error);
  }
};

// ─── Try Authenticate: Optional auth (doesn't fail if no token) ───────────────
const tryAuthenticate = async (req, res, next) => {
  try {
    let token = req.cookies?.token;
    
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      }
    }

    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = verifyToken(token);
    if (decoded.sessionId) {
      const sessionService = require('../services/sessionService');
      const isSessionValid = await sessionService.isValid(decoded.sessionId);
      if (!isSessionValid) {
        req.user = null;
        return next();
      }
    }
    const user = await resolveUser(decoded.id);
    // Set to null if banned or not found
    req.user = (user && !user.isBanned) ? user : null;
    next();
  } catch {
    req.user = null;
    next();
  }
};

// ─── RBAC Middleware Factories ────────────────────────────────────────────────
const getAuthorizationService = () => {
  const { storageManager, eventPublisher, activeStorageProvider, permissionManager, capabilityResolver } = require('../controllers/chatbot/chatbotController');
  const { getAuthModule } = require('../services/authComposition');
  const { authorizationService } = getAuthModule({ storageManager, eventPublisher, activeStorageProvider, permissionManager, capabilityResolver });
  return authorizationService;
};

const getCapabilityAuthorizationService = () => {
  const { storageManager, eventPublisher, activeStorageProvider, permissionManager, capabilityResolver } = require('../controllers/chatbot/chatbotController');
  const { getAuthModule } = require('../services/authComposition');
  const { capabilityAuthorizationService } = getAuthModule({ storageManager, eventPublisher, activeStorageProvider, permissionManager, capabilityResolver });
  return capabilityAuthorizationService;
};

const requireRole = (role) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_UNAUTHORIZED',
        errorDetails: { code: 'AUTH_UNAUTHORIZED', message: 'Authentication required' }
      });
    }
    const authorizationService = getAuthorizationService();
    const result = await authorizationService.authorize({
      userId: req.user._id || req.user.id,
      requiredRole: role,
      action: 'access_route'
    }, req.user, { ip: req.ip });

    if (!result.isGranted) {
      const errorMsg = role === 'admin' ? 'Admin access required' : (result.reason || 'Access denied');
      return res.status(403).json({
        success: false,
        error: errorMsg,
        code: 'AUTH_FORBIDDEN',
        errorDetails: { code: 'AUTH_FORBIDDEN', message: errorMsg }
      });
    }
    next();
  };
};

const requirePermission = (permission) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_UNAUTHORIZED',
        errorDetails: { code: 'AUTH_UNAUTHORIZED', message: 'Authentication required' }
      });
    }
    const authorizationService = getAuthorizationService();
    const result = await authorizationService.authorize({
      userId: req.user._id || req.user.id,
      requiredPermission: permission,
      action: 'access_route'
    }, req.user, { ip: req.ip });

    if (!result.isGranted) {
      return res.status(403).json({
        success: false,
        error: result.reason || 'Access denied',
        code: 'AUTH_FORBIDDEN',
        errorDetails: { code: 'AUTH_FORBIDDEN', message: result.reason || 'Access denied' }
      });
    }
    next();
  };
};

const requireCapability = (capabilitySource) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const capAuthService = getCapabilityAuthorizationService();
    const CapabilityExecutionContext = require('../services/runtime/dto/CapabilityExecutionContext');
    
    const capabilityId = typeof capabilitySource === 'function' ? capabilitySource(req) : capabilitySource;

    if (!capabilityId) {
      return res.status(400).json({ error: 'Capability ID is required' });
    }

    const context = new CapabilityExecutionContext({
      userId: req.user._id || req.user.id,
      capabilityId: capabilityId,
      parameters: req.body || {},
      environment: { ip: req.ip }
    });

    const result = await capAuthService.authorizeExecution(context, req.user);

    if (!result.isGranted) {
      return res.status(403).json({ error: result.reason || 'Capability access denied' });
    }
    next();
  };
};

// ─── IP Firewall & Maintenance Mode Enforcement ───────────────────────────────
const MAINTENANCE_EXEMPT_PREFIXES = [
  '/health',
  '/api/status',
  '/api/health',
  '/api/readiness',
  '/api/auth/login',
  '/api/auth/admin-login',
  '/api/auth/cyberpass-login',
  '/api/auth/google',
  '/api/auth/webauthn',
  '/api/auth/founder-setup',
  '/api/auth/refresh',
  '/api/auth/logout',
  '/api/auth/me',
  '/api/admin',
];

const ipFirewall = async (req, res, next) => {
  try {
    // Get real IP (prefer Cloudflare header only if behind trusted proxy chain, else req.ip)
    const clientIP = req.ip || req.connection?.remoteAddress || '';

    // Skip for health check and status (avoid DB call on monitoring pings)
    if (req.path === '/health' || req.path === '/api/status' || req.path === '/api/admin/system-health' || req.path.startsWith('/api/admin/deployments')) return next();
    if (mongoose.connection.readyState !== 1) return next();

    const settings = await SystemSettings.findById('global').select('blockedIPs maintenanceMode maintenanceMessage').lean();
    const blockedIPs = settings?.blockedIPs || [];

    if (blockedIPs.includes(clientIP)) {
      logger.warn(`[FIREWALL] Blocked request from IP: ${clientIP} -> ${req.path}`);
      return res.status(403).json({
        error: 'Access denied. Your IP address has been blocked.',
        code: 'IP_BLOCKED',
      });
    }

    if (settings?.maintenanceMode) {
      const isExemptPath = MAINTENANCE_EXEMPT_PREFIXES.some((prefix) => req.path.startsWith(prefix));
      if (!isExemptPath) {
        // Allow authenticated administrators to continue managing the platform
        let isAdminRequest = false;
        try {
          const bearer = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null;
          const token = req.cookies?.token || bearer;
          if (token) {
            const decoded = verifyToken(token);
            if (decoded?.role === 'admin') {
              isAdminRequest = true;
            }
          }
        } catch {}

        if (!isAdminRequest) {
          return res.status(503).json({
            success: false,
            error: settings.maintenanceMessage || 'CyberShield X is currently undergoing scheduled maintenance.',
            code: 'MAINTENANCE_MODE',
          });
        }
      }
    }

    next();
  } catch (err) {
    // Don't fail the request if firewall lookup fails — fail open safely
    logger.error('[FIREWALL ERROR]', err.message);
    next();
  }
};

const requireAdmin = requireRole('admin');
module.exports = { authenticate, tryAuthenticate, requireRole, requirePermission, requireCapability, ipFirewall, requireAdmin };

