/**
 * @module AuthController
 * @description HTTP Adapter for AuthService.
 */
class AuthController {
    /**
     * @param {Object} deps 
     * @param {import('../services/auth/AuthService')} deps.authService
     * @param {import('../services/auth/RoleService')} deps.roleService
     */
    constructor(deps) {
        this.authService = deps.authService;
        this.roleService = deps.roleService;
    }

    // Cookie configuration helper supporting local dev (HTTP) and production (HTTPS)
    _getCookieOptions(req, maxAge, path = '/') {
        const { getAuthCookieOptions } = require('../utils/jwt');
        return getAuthCookieOptions(req, maxAge, path);
    }

    // Arrow functions to maintain 'this' binding when used in Express routes
    
    register = async (req, res) => {
        try {
            const { username, email, password, mobileNumber, fullName } = req.body;
            if (!username || !email || !password || !mobileNumber) {
                return res.status(400).json({
                    success: false,
                    error: 'Username, email, password, and mobile number are required',
                    code: 'AUTH_INVALID_INPUT',
                    errorDetails: { code: 'AUTH_INVALID_INPUT', message: 'Username, email, password, and mobile number are required' }
                });
            }

            // Create active user record directly (handled in AuthService)
            const user = await this.authService.register(req.body);

            // Generate authentication session tokens
            const { generateToken, generateRefreshToken } = require('../utils/jwt');
            const crypto = require('crypto');
            const sessionId = crypto.randomUUID();

            try {
                const sessionService = require('../services/sessionService');
                await sessionService.createSession(user.id, sessionId, req.ip, req.get('User-Agent'));
            } catch {}

            const tokenPayload = { id: user.id, role: user.role, sessionId };
            const accessToken = generateToken(tokenPayload);
            const refreshToken = generateRefreshToken(tokenPayload);

            res.cookie('token', accessToken, this._getCookieOptions(req, 15 * 60 * 1000, '/'));
            res.cookie('refreshToken', refreshToken, this._getCookieOptions(req, 7 * 24 * 60 * 60 * 1000, '/api/auth/refresh'));

            let cyberPassBadge = null;
            try {
                const cyberPassService = require('../services/cyberPassService');
                const User = require('../models/User');
                const freshUser = await User.findById(user.id);
                if (freshUser) {
                    freshUser.cyberPassSecret = crypto.randomBytes(24).toString('hex');
                    await freshUser.save();
                    cyberPassBadge = await cyberPassService.generateUserPass(freshUser);
                }
            } catch {}

            res.status(201).json({
                success: true,
                authenticated: true,
                user: { id: user.id, username: user.username, email: user.email, fullName: user.fullName || fullName || user.username, role: user.role, status: user.status, passkeyCount: 0, biometricEnabled: false },
                token: accessToken,
                refreshToken: refreshToken,
                cyberPassBadge
            });
        } catch (err) {
            // Normalize duplicate database key errors/validation blocks generics to prevent account enumeration
            const isDup = (err.message.includes('already registered') || err.message.includes('duplicate') || err.code === 11000);
            const errMsg = isDup
                ? 'Username, email, or mobile number is already registered.'
                : (err.message.includes('required') ? err.message : 'Registration failed. Please verify your inputs.');
            const code = isDup ? 'AUTH_ACCOUNT_EXISTS' : 'AUTH_INVALID_INPUT';
            res.status(400).json({
                success: false,
                error: errMsg,
                code,
                errorDetails: { code, message: errMsg }
            });
        }
    }

    login = async (req, res) => {
        try {
            const { email, identity, password } = req.body;
            const loginId = (email || identity || '').trim();
            const ip = req.ip;
            const userAgent = req.get('User-Agent');

            const { user, accessToken, refreshToken } = await this.authService.login({ email: loginId, identity: loginId, password, ip, userAgent });

            res.cookie('token', accessToken, this._getCookieOptions(req, 15 * 60 * 1000, '/'));
            res.cookie('refreshToken', refreshToken, this._getCookieOptions(req, 7 * 24 * 60 * 60 * 1000, '/api/auth/refresh'));

            res.json({
                success: true,
                message: 'Login successful',
                user,
                token: accessToken,
                refreshToken: refreshToken
            });
        } catch (err) {
            const message = err?.message || 'Authentication failed';
            const isLocked = message.includes('temporarily locked');
            const isSuspended = message.includes('suspended');
            const status = isLocked ? 429 : 401;
            const code = isLocked
                ? 'AUTH_RATE_LIMITED'
                : isSuspended
                    ? 'AUTH_ACCOUNT_DISABLED'
                    : 'AUTH_INVALID_CREDENTIALS';
            res.status(status).json({
                success: false,
                error: message,
                code,
                errorDetails: { code, message }
            });
        }
    }

    adminLogin = async (req, res) => {
        try {
            const { email, identity, password } = req.body;
            const loginIdentifier = email || identity;
            const ip = req.ip;
            const userAgent = req.get('User-Agent');

            const { user, accessToken, refreshToken } = await this.authService.login({ email: loginIdentifier, password, ip, userAgent });

            if (user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    error: 'Admin access required',
                    code: 'AUTH_FORBIDDEN',
                    errorDetails: { code: 'AUTH_FORBIDDEN', message: 'Admin access required' }
                });
            }

            res.cookie('token', accessToken, this._getCookieOptions(req, 15 * 60 * 1000, '/'));
            res.cookie('refreshToken', refreshToken, this._getCookieOptions(req, 7 * 24 * 60 * 60 * 1000, '/api/auth/refresh'));

            res.json({
                success: true,
                message: 'Admin login successful',
                user,
                token: accessToken,
                refreshToken: refreshToken
            });
        } catch (err) {
            const message = err?.message || 'Authentication failed';
            const isLocked = message.includes('temporarily locked');
            const isSuspended = message.includes('suspended');
            const status = isLocked ? 429 : 401;
            const code = isLocked
                ? 'AUTH_RATE_LIMITED'
                : isSuspended
                    ? 'AUTH_ACCOUNT_DISABLED'
                    : 'AUTH_INVALID_CREDENTIALS';
            res.status(status).json({
                success: false,
                error: message,
                code,
                errorDetails: { code, message }
            });
        }
    }

    logout = async (req, res) => {
        try {
            const userId = req.user ? (req.user.id || req.user._id) : 'unknown';
            if (req.sessionId) {
                try {
                    const sessionService = require('../services/sessionService');
                    await sessionService.revokeSession(req.sessionId);
                } catch {}
            }
            await this.authService.logout(userId);
            
            const clearOpts = this._getCookieOptions(req, 0);
            res.clearCookie('token', { ...clearOpts, path: '/' });
            res.clearCookie('refreshToken', { ...clearOpts, path: '/api/auth/refresh' });
            res.json({ success: true, message: 'Logged out successfully' });
        } catch (err) {
            res.status(500).json({
                success: false,
                error: 'Logout failed',
                code: 'AUTH_SERVER_ERROR',
                errorDetails: { code: 'AUTH_SERVER_ERROR', message: 'Logout failed' }
            });
        }
    }

    refresh = async (req, res) => {
        try {
            const refreshTokenStr = req.cookies?.refreshToken || req.body?.refreshToken || req.headers['x-refresh-token'];
            if (!refreshTokenStr) {
                return res.status(401).json({
                    success: false,
                    error: 'Refresh token is required',
                    code: 'AUTH_REFRESH_FAILED',
                    errorDetails: { code: 'AUTH_REFRESH_FAILED', message: 'Refresh token is required' }
                });
            }

            const { accessToken, refreshToken, user } = await this.authService.refreshToken(refreshTokenStr);

            res.cookie('token', accessToken, this._getCookieOptions(req, 15 * 60 * 1000, '/'));
            res.cookie('refreshToken', refreshToken, this._getCookieOptions(req, 7 * 24 * 60 * 60 * 1000, '/api/auth/refresh'));

            res.json({
                success: true,
                message: 'Token refreshed',
                token: accessToken,
                refreshToken: refreshToken,
                user: user || undefined
            });
        } catch (err) {
            res.status(401).json({
                success: false,
                error: err.message || 'Invalid or expired refresh token',
                code: 'AUTH_REFRESH_FAILED',
                errorDetails: { code: 'AUTH_REFRESH_FAILED', message: err.message || 'Invalid or expired refresh token' }
            });
        }
    }

    requestPasswordReset = async (req, res) => {
        try {
            await this.authService.requestPasswordReset(req.body.identity || req.body.email);
            res.json({ success: true, message: 'If an account exists, a reset code was generated.' });
        } catch (err) {
            res.status(400).json({ success: false, error: err.message });
        }
    }

    verifyResetOtp = async (req, res) => {
        try {
            const { resetToken } = await this.authService.verifyResetOtp(
                req.body.identity || req.body.email,
                req.body.otp
            );
            res.json({ success: true, resetToken });
        } catch (err) {
            res.status(400).json({ success: false, error: err.message || 'Invalid or expired reset code.' });
        }
    }

    resetPassword = async (req, res) => {
        try {
            await this.authService.resetPassword(req.body.token, req.body.password);
            res.json({ success: true, message: 'Password reset successful' });
        } catch (err) {
            res.status(400).json({ success: false, error: err.message });
        }
    }

    getProfile = async (req, res) => {
        try {
            const raw = req.user;
            const passkeyCount = Array.isArray(raw?.webAuthnCredentials)
                ? raw.webAuthnCredentials.length
                : (typeof raw?.passkeyCount === 'number' ? raw.passkeyCount : 0);
            const biometricEnabled = typeof raw?.biometricEnabled === 'boolean'
                ? raw.biometricEnabled
                : passkeyCount > 0;
            const safeUser = raw && typeof raw.toObject === 'function'
                ? (() => {
                    const obj = raw.toObject();
                    delete obj.webAuthnCredentials;
                    return { ...obj, passkeyCount, biometricEnabled };
                })()
                : { ...raw, passkeyCount, biometricEnabled };
            res.json({ success: true, user: safeUser });
        } catch (err) {
            res.status(500).json({ success: false, error: 'Failed to fetch profile' });
        }
    }

    updateProfile = async (req, res) => {
        try {
            const user = await this.authService.updateProfile(req.user.id, req.body);
            res.json({ success: true, message: 'Profile updated', user });
        } catch (err) {
            res.status(400).json({ success: false, error: err.message });
        }
    }

    getRoles = async (req, res) => {
        try {
            const roles = await this.roleService.listRoles();
            res.json({ success: true, roles });
        } catch (err) {
            res.status(500).json({ success: false, error: 'Failed to retrieve roles' });
        }
    }

    getPermissions = async (req, res) => {
        try {
            const permissions = await this.roleService.listPermissions();
            res.json({ success: true, permissions });
        } catch (err) {
            res.status(500).json({ success: false, error: 'Failed to retrieve permissions' });
        }
    }

    /**
     * Email risk check — analyse an email address for disposability, MX validity,
     * and known risk indicators using the EmailRisk service.
     * Route: POST /api/auth/email-check  (authenticated)
     */
    emailCheck = async (req, res) => {
        try {
            const { analyzeEmailRisk } = require('../services/emailRisk');
            const result = await analyzeEmailRisk(req.body.email);
            res.json({ success: true, analysis: result });
        } catch (err) {
            res.status(400).json({ success: false, error: err.message });
        }
    }

    checkUsername = async (req, res) => {
        try {
            const { username } = req.body || {};
            if (!username || typeof username !== 'string') {
                return res.status(400).json({ success: false, error: 'Username is required' });
            }
            const normalized = username.trim().toLowerCase();
            if (normalized.length < 3 || normalized.length > 30 || !/^[a-z0-9_]+$/.test(normalized)) {
                return res.status(400).json({ success: false, error: 'Username must be 3-30 lowercase letters, numbers, or underscores' });
            }

            let exists = false;
            if (typeof this.authService?.userRepo?.exists === 'function') {
                exists = await this.authService.userRepo.exists({ username: normalized });
            } else {
                const found = await this.authService?.userRepo?.findOne({ username: normalized });
                exists = Boolean(found);
            }
            if (exists) {
                const suggestions = [
                    `${normalized}${Math.floor(10 + Math.random() * 90)}`,
                    `${normalized}_nx`,
                    `op_${normalized}`
                ];
                return res.json({ success: true, available: false, suggestions });
            }
            return res.json({ success: true, available: true });
        } catch (err) {
            return res.status(500).json({ success: false, error: 'Unable to verify username availability right now.' });
        }
    }

    requestEmailOtp = async (req, res) => {
        try {
            const { requestEmailOtp } = require('../services/emailVerification');
            const result = await requestEmailOtp(req.body.email);
            res.json(result);
        } catch (err) {
            res.status(err.status || 400).json({ error: err.message });
        }
    }

    verifyEmailOtp = async (req, res) => {
        try {
            const { verifyEmailOtp } = require('../services/emailVerification');
            const result = await verifyEmailOtp(req.body.email, req.body.otp);
            res.json(result);
        } catch (err) {
            res.status(err.status || 400).json({ error: err.message });
        }
    }

    /**
     * Universal CyberPass™ Login Endpoint
     * Smartly identifies Founder Admin vs Regular User from cryptographic payload
     */
    cyberpassLogin = async (req, res) => {
        try {
            const { passkey } = req.body;
            if (!passkey) {
                return res.status(400).json({
                    success: false,
                    error: 'Passkey token or QR payload is required',
                    code: 'AUTH_PASSKEY_REQUIRED'
                });
            }

            const cyberPassService = require('../services/cyberPassService');
            const User = require('../models/User');
            const { generateToken, generateRefreshToken } = require('../utils/jwt');
            const crypto = require('crypto');

            const verification = cyberPassService.verifyPass(passkey);
            if (!verification.valid) {
                return res.status(401).json({
                    success: false,
                    error: verification.error || 'Invalid or unrecognized CyberPass',
                    code: 'AUTH_INVALID_PASSKEY'
                });
            }

            // ── Case 1: Founder Admin Passkey ────────────────────────────────
            if (verification.isFounder) {
                let adminUser = await User.findOne({ role: 'admin' });
                if (!adminUser) {
                    // Safe auto-bootstrap for Founder Admin
                    const tempPassword = crypto.randomBytes(32).toString('hex');
                    adminUser = await User.create({
                        username: 'anil-kumar',
                        email: 'founder@cybershieldx.local',
                        password: tempPassword,
                        role: 'admin',
                        fullName: 'Anil Kumar',
                        status: 'active',
                        emailVerified: true
                    });
                }

                const sessionId = crypto.randomUUID();
                try {
                    const sessionService = require('../services/sessionService');
                    await sessionService.createSession(adminUser.id, sessionId, req.ip, req.get('User-Agent'));
                } catch {}

                const tokenPayload = { id: adminUser.id, role: 'admin', sessionId };
                const accessToken = generateToken(tokenPayload);
                const refreshToken = generateRefreshToken(tokenPayload);

                res.cookie('token', accessToken, this._getCookieOptions(req, 15 * 60 * 1000, '/'));
                res.cookie('refreshToken', refreshToken, this._getCookieOptions(req, 7 * 24 * 60 * 60 * 1000, '/api/auth/refresh'));

                const userDTO = {
                    id: adminUser.id,
                    username: adminUser.username,
                    email: adminUser.email,
                    role: 'admin',
                    fullName: 'Anil Kumar',
                    status: 'active'
                };

                return res.json({
                    success: true,
                    message: 'Founder Admin Clearance Granted',
                    user: userDTO,
                    token: accessToken,
                    refreshToken,
                    role: 'admin',
                    redirectTo: '/nexus-admin/dashboard'
                });
            }

            // ── Case 2: Regular User Passkey (HMAC Payload or Raw Code or TOTP) ─────
            let user = null;
            if (verification.id) {
                user = await User.findById(verification.id).select('+cyberPassSecret +cyberPassBackupCodes +totpSecret');
                if (user && user.cyberPassSecret && user.cyberPassSecret !== verification.passkey) {
                    user = null;
                }
            }

            // Check if 6-digit TOTP code provided with identity
            const rawInput = (passkey || '').trim();
            if (!user && /^\d{6}$/.test(rawInput) && req.body.identity) {
                const searchId = req.body.identity.trim().toLowerCase();
                const candidate = await User.findOne({
                    $or: [{ email: searchId }, { username: searchId }]
                }).select('+totpSecret +cyberPassSecret');

                if (candidate && candidate.totpSecret) {
                    const isValidTotp = cyberPassService.verifyTotpCode(candidate.totpSecret, rawInput);
                    if (isValidTotp) {
                        user = candidate;
                    }
                }
            }

            if (!user && verification.isRawToken) {
                user = await User.findOne({
                    $or: [
                        { cyberPassSecret: verification.rawPasskey },
                        { cyberPassBackupCodes: verification.rawPasskey }
                    ]
                });
            }

            if (!user) {
                return res.status(401).json({
                    success: false,
                    error: 'Unrecognized CyberPass token, invalid Authenticator code, or revoked badge',
                    code: 'AUTH_PASSKEY_NOT_FOUND'
                });
            }

            if (user.status === 'suspended' || user.isBanned) {
                return res.status(403).json({
                    success: false,
                    error: 'Account has been suspended. Please contact security team.',
                    code: 'AUTH_ACCOUNT_SUSPENDED'
                });
            }

            const sessionId = crypto.randomUUID();
            try {
                const sessionService = require('../services/sessionService');
                await sessionService.createSession(user.id, sessionId, req.ip, req.get('User-Agent'));
            } catch {}

            const tokenPayload = { id: user.id, role: user.role, sessionId };
            const accessToken = generateToken(tokenPayload);
            const refreshToken = generateRefreshToken(tokenPayload);

            res.cookie('token', accessToken, this._getCookieOptions(req, 15 * 60 * 1000, '/'));
            res.cookie('refreshToken', refreshToken, this._getCookieOptions(req, 7 * 24 * 60 * 60 * 1000, '/api/auth/refresh'));

            const userDTO = {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                fullName: user.fullName,
                status: user.status
            };

            const targetDestination = user.role === 'admin' ? '/nexus-admin/dashboard' : '/dashboard';

            return res.json({
                success: true,
                message: 'CyberPass Identity Verified',
                user: userDTO,
                token: accessToken,
                refreshToken,
                role: user.role,
                redirectTo: targetDestination
            });
        } catch (err) {
            return res.status(500).json({
                success: false,
                error: err.message || 'Authentication processing error',
                code: 'AUTH_SERVER_ERROR'
            });
        }
    }

    /**
     * First-Time Founder Setup / Password Initialization
     * Allows Founder Anil Kumar to initialize or set their admin password
     */
    founderSetup = async (req, res) => {
        try {
            const { username, email, password, fullName, founderPasskey } = req.body;
            const User = require('../models/User');
            const bcrypt = require('bcryptjs');
            const crypto = require('crypto');
            const cyberPassService = require('../services/cyberPassService');

            // Verify authorization:
            // - In production, require either an authenticated admin OR a valid configured ADMIN_PASSKEY_SECRET (even on fresh DB)
            // - Outside production, allow bootstrapping if no admin exists yet or passkey matches
            const existingAdminCount = await User.countDocuments({ role: 'admin' });
            const isAuthenticatedAdmin = req.user?.role === 'admin';
            const hasConfiguredPasskey = Boolean(cyberPassService.founderPasskeySecret);
            const isPasskeyValid = Boolean(
                founderPasskey &&
                hasConfiguredPasskey &&
                (
                    cyberPassService._safeCompare(founderPasskey, cyberPassService.founderPasskeySecret) ||
                    cyberPassService.verifyPass(founderPasskey).role === 'admin'
                )
            );
            const requireGate = process.env.NODE_ENV === 'production' || existingAdminCount > 0;
            if (requireGate && !isAuthenticatedAdmin && !isPasskeyValid) {
                return res.status(403).json({
                    success: false,
                    error: 'Admin authorization or configured Founder Master Passkey is required.',
                    code: 'AUTH_FOUNDER_PASSKEY_REQUIRED'
                });
            }

            if (!password || password.length < 8) {
                return res.status(400).json({
                    success: false,
                    error: 'Password must be at least 8 characters long',
                    code: 'AUTH_INVALID_PASSWORD'
                });
            }

            const adminUsername = (username || 'anil-kumar').trim().toLowerCase();
            const adminEmail = (email || 'admin@cybershieldx.in').trim().toLowerCase();
            const adminFullName = fullName || 'Anil Kumar';

            // Hash password securely with bcrypt
            const salt = await bcrypt.genSalt(12);
            const hashedPassword = await bcrypt.hash(password, salt);

            let adminUser = await User.findOne({
                $or: [{ role: 'admin' }, { username: adminUsername }, { email: adminEmail }]
            });

            const founderTotpSecret = cyberPassService.getFounderTotpSecret();

            if (!adminUser) {
                adminUser = new User({
                    username: adminUsername,
                    email: adminEmail,
                    fullName: adminFullName,
                    role: 'admin',
                    status: 'active',
                    emailVerified: true,
                    emailVerifiedAt: new Date(),
                    password: hashedPassword,
                    cyberPassSecret: crypto.randomBytes(24).toString('hex'),
                    cyberPassEnabled: true,
                    totpSecret: founderTotpSecret,
                    isTotpEnabled: true
                });
            } else {
                adminUser.username = adminUsername;
                adminUser.email = adminEmail;
                adminUser.fullName = adminFullName;
                adminUser.role = 'admin';
                adminUser.status = 'active';
                adminUser.password = hashedPassword;
                adminUser.totpSecret = founderTotpSecret;
                adminUser.isTotpEnabled = true;
                adminUser.cyberPassEnabled = true;
            }

            await adminUser.save();

            const { generateToken, generateRefreshToken } = require('../utils/jwt');
            const sessionId = crypto.randomUUID();
            try {
                const sessionService = require('../services/sessionService');
                await sessionService.createSession(adminUser.id, sessionId, req.ip, req.get('User-Agent'));
            } catch {}

            const tokenPayload = { id: adminUser.id, role: 'admin', sessionId };
            const accessToken = generateToken(tokenPayload);
            const refreshToken = generateRefreshToken(tokenPayload);

            res.cookie('token', accessToken, this._getCookieOptions(req, 15 * 60 * 1000, '/'));
            res.cookie('refreshToken', refreshToken, this._getCookieOptions(req, 7 * 24 * 60 * 60 * 1000, '/api/auth/refresh'));

            const userDTO = {
                id: adminUser.id,
                username: adminUser.username,
                email: adminUser.email,
                role: 'admin',
                fullName: adminUser.fullName,
                status: 'active'
            };

            return res.json({
                success: true,
                message: 'Founder Admin account successfully initialized',
                user: userDTO,
                token: accessToken,
                refreshToken,
                role: 'admin',
                redirectTo: '/nexus-admin/dashboard'
            });
        } catch (err) {
            return res.status(500).json({
                success: false,
                error: err.message || 'Failed to initialize Founder Admin',
                code: 'AUTH_SETUP_ERROR'
            });
        }
    };

    /**
     * Get Founder Google Authenticator (TOTP) Setup Details
     */
    getFounderTotpSetup = async (req, res) => {
        try {
            const cyberPassService = require('../services/cyberPassService');
            const setup = await cyberPassService.getFounderTotpSetup();
            return res.json({
                success: true,
                ...setup
            });
        } catch (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
    };

    /**
     * Public non-secret Google Identity Services client availability check
     */
    getGoogleConfig = (req, res) => {
        const clientId = process.env.GOOGLE_CLIENT_ID ? String(process.env.GOOGLE_CLIENT_ID).trim() : '';
        return res.json({
            success: true,
            enabled: Boolean(clientId),
            clientId: clientId || null,
        });
    };

    /**
     * Verified Google Identity Services (OAuth 2.0 / OIDC ID Token) Authentication
     */
    googleAuth = async (req, res) => {
        try {
            const googleClientId = process.env.GOOGLE_CLIENT_ID;
            if (!googleClientId) {
                return res.status(503).json({
                    success: false,
                    code: 'GOOGLE_OAUTH_NOT_CONFIGURED',
                    error: 'Google Sign-In is not configured on the server yet.'
                });
            }

            const { credential } = req.body || {};
            if (!credential || typeof credential !== 'string') {
                return res.status(400).json({
                    success: false,
                    code: 'AUTH_INVALID_INPUT',
                    error: 'Google identity credential token is required.'
                });
            }

            const { OAuth2Client } = require('google-auth-library');
            const oauthClient = new OAuth2Client(googleClientId);
            const ticket = await oauthClient.verifyIdToken({
                idToken: credential,
                audience: googleClientId,
            });
            const payload = ticket.getPayload();

            if (!payload || !payload.email || payload.email_verified !== true) {
                return res.status(401).json({
                    success: false,
                    code: 'AUTH_GOOGLE_UNVERIFIED',
                    error: 'Google account email must be verified.'
                });
            }

            const User = require('../models/User');
            const bcrypt = require('bcryptjs');
            const crypto = require('crypto');
            const { generateToken, generateRefreshToken } = require('../utils/jwt');
            const cyberPassService = require('../services/cyberPassService');

            const normalizedEmail = String(payload.email).toLowerCase().trim();
            const emailHash = crypto.createHash('sha256').update(normalizedEmail).digest('hex');

            let user = await User.findOne({ $or: [{ emailHash }, { googleId: payload.sub }] });

            if (user && (user.isBanned || user.status === 'suspended')) {
                return res.status(403).json({
                    success: false,
                    code: 'AUTH_ACCOUNT_DISABLED',
                    error: 'Account is suspended or locked. Please contact support.'
                });
            }

            let isNewUser = false;
            let cyberPassBadge = null;

            if (!user) {
                isNewUser = true;
                const baseHandle = (normalizedEmail.split('@')[0] || 'operator')
                    .toLowerCase()
                    .replace(/[^a-z0-9_]/g, '_')
                    .slice(0, 18);
                const candidateBase = baseHandle.length >= 3 ? baseHandle : `op_${baseHandle}`;
                let username = candidateBase;
                let suffixAttempt = 0;
                while (await User.exists({ username })) {
                    suffixAttempt += 1;
                    username = `${candidateBase.slice(0, 22)}_${crypto.randomBytes(2).toString('hex')}`;
                    if (suffixAttempt > 5) break;
                }

                const randomSecret = crypto.randomBytes(32).toString('hex');
                const hashedPassword = await bcrypt.hash(randomSecret, 12);

                user = await User.create({
                    username,
                    email: normalizedEmail,
                    emailHash,
                    password: hashedPassword,
                    fullName: payload.name || username,
                    avatar: typeof payload.picture === 'string' ? payload.picture : '',
                    googleId: payload.sub,
                    authProvider: 'google',
                    role: 'user', // Least privilege: never auto-elevate
                    status: 'active',
                    emailVerified: true,
                    emailVerifiedAt: new Date(),
                    cyberPassSecret: crypto.randomBytes(24).toString('hex'),
                    cyberPassEnabled: true,
                    totpSecret: cyberPassService.base32Encode(crypto.randomBytes(10)),
                    isTotpEnabled: true,
                });

                try {
                    cyberPassBadge = await cyberPassService.generateUserPass(user);
                } catch {}
            } else {
                let dirty = false;
                if (!user.googleId) {
                    user.googleId = payload.sub;
                    dirty = true;
                }
                if (!user.avatar && typeof payload.picture === 'string') {
                    user.avatar = payload.picture;
                    dirty = true;
                }
                if (!user.emailVerified) {
                    user.emailVerified = true;
                    user.emailVerifiedAt = new Date();
                    dirty = true;
                }
                if (dirty) {
                    await user.save();
                }
            }

            const sessionId = crypto.randomUUID();
            try {
                const sessionService = require('../services/sessionService');
                await sessionService.createSession(user.id, sessionId, req.ip, req.get('User-Agent'));
            } catch {}

            const tokenPayload = { id: user.id, role: user.role, sessionId };
            const accessToken = generateToken(tokenPayload);
            const refreshToken = generateRefreshToken(tokenPayload);

            res.cookie('token', accessToken, this._getCookieOptions(req, 15 * 60 * 1000, '/'));
            res.cookie('refreshToken', refreshToken, this._getCookieOptions(req, 7 * 24 * 60 * 60 * 1000, '/api/auth/refresh'));

            return res.status(isNewUser ? 201 : 200).json({
                success: true,
                authenticated: true,
                isNewUser,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    fullName: user.fullName,
                    role: user.role,
                    status: user.status,
                    avatar: user.avatar,
                    passkeyCount: Array.isArray(user.webAuthnCredentials) ? user.webAuthnCredentials.length : 0,
                    biometricEnabled: Array.isArray(user.webAuthnCredentials) && user.webAuthnCredentials.length > 0,
                },
                token: accessToken,
                refreshToken,
                cyberPassBadge,
                redirectTo: user.role === 'admin' ? '/nexus-admin/dashboard' : '/dashboard',
            });
        } catch (err) {
            return res.status(401).json({
                success: false,
                code: 'AUTH_GOOGLE_FAILED',
                error: 'Invalid or expired Google Sign-In credential.'
            });
        }
    };

    /**
     * Get Founder Master CyberPass Badge
     */
    getFounderBadge = async (req, res) => {
        try {
            const cyberPassService = require('../services/cyberPassService');
            const badge = await cyberPassService.generateFounderPass();
            return res.json({
                success: true,
                badge
            });
        } catch (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
    };

    /**
     * Get or Generate Current User's CyberPass Badge
     */
    getUserBadge = async (req, res) => {
        try {
            const crypto = require('crypto');
            const User = require('../models/User');
            const cyberPassService = require('../services/cyberPassService');

            const userId = req.user.id || req.user._id;
            const user = await User.findById(userId).select('+cyberPassSecret +totpSecret');
            if (!user) {
                return res.status(404).json({ success: false, error: 'User not found' });
            }

            if (!user.cyberPassSecret) {
                user.cyberPassSecret = crypto.randomBytes(24).toString('hex');
            }
            if (!user.totpSecret) {
                user.totpSecret = cyberPassService.base32Encode(crypto.randomBytes(10));
                user.isTotpEnabled = true;
            }
            await user.save();

            const badge = await cyberPassService.generateUserPass(user);
            return res.json({
                success: true,
                badge
            });
        } catch (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
    };

    /**
     * Sign out across all active sessions for the current user/admin
     */
    logoutAll = async (req, res) => {
        try {
            const userId = req.user.id || req.user._id;
            const sessionService = require('../services/sessionService');
            await sessionService.revokeAllUserSessions(userId);
            await this.authService.logout(userId);

            const clearOpts = this._getCookieOptions(req, 0);
            res.clearCookie('token', { ...clearOpts, path: '/' });
            res.clearCookie('refreshToken', { ...clearOpts, path: '/api/auth/refresh' });
            return res.json({ success: true, message: 'Signed out from all active devices.' });
        } catch (err) {
            return res.status(500).json({ success: false, error: 'Failed to revoke all sessions' });
        }
    };

    /**
     * List active sessions for Settings / Security Audit panel
     */
    getSessions = async (req, res) => {
        try {
            const userId = req.user.id || req.user._id;
            const sessionService = require('../services/sessionService');
            const active = await sessionService.getUserActiveSessions(userId);
            const sessions = (active || []).map((s) => ({
                deviceId: String(s._id),
                ipAddress: s.ipAddress || 'Unknown IP',
                userAgent: s.userAgent || 'Browser Session',
                createdAt: s.createdAt,
            }));
            return res.json({ success: true, sessions });
        } catch (err) {
            return res.status(500).json({ success: false, error: 'Failed to fetch active sessions' });
        }
    };

    /**
     * Revoke a specific session node by Session _id
     */
    revokeSession = async (req, res) => {
        try {
            const userId = req.user.id || req.user._id;
            const { deviceId } = req.body || {};
            if (!deviceId) {
                return res.status(400).json({ success: false, error: 'Session deviceId is required' });
            }
            const Session = require('../models/Session');
            const cache = require('../utils/cache');
            const sessionDoc = await Session.findOneAndUpdate(
                { _id: deviceId, userId },
                { isRevoked: true },
                { new: true }
            );
            if (sessionDoc?.tokenHash) {
                await cache.set(`session:${sessionDoc.tokenHash}`, { isRevoked: true, userId: String(userId) }, 24 * 3600);
            }
            return res.json({ success: true, message: 'Session revoked successfully.' });
        } catch (err) {
            return res.status(500).json({ success: false, error: 'Session revocation failed' });
        }
    };
}

module.exports = AuthController;
