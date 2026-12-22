const bcrypt = require('bcryptjs');
const { generateToken, generateRefreshToken, verifyRefreshToken } = require('../../utils/jwt');
const { escapeRegex, getMobileHashCandidates } = require('../../utils/identityLookup');
const crypto = require('crypto');

/**
 * @module AuthService
 * @description Handles core business logic for authentication and user management.
 * Relies entirely on Dependency Injection for persistence and events.
 */
class AuthService {
    /**
     * @param {Object} deps
     * @param {import('./UserRepository')} deps.userRepo
     * @param {import('../chatbot_core/events/EventPublisher')} deps.eventPublisher
     */
    constructor(deps) {
        this.userRepo = deps.userRepo;
        this.eventPublisher = deps.eventPublisher;
    }

    /**
     * Hash password
     */
    async hashPassword(password) {
        const salt = await bcrypt.genSalt(12);
        return bcrypt.hash(password, salt);
    }

    /**
     * Compare password
     */
    async comparePassword(candidate, hash) {
        return bcrypt.compare(candidate, hash);
    }

    /**
     * Register a new user (Pending Verification)
     */
    async register({ username, email, password, mobileNumber, fullName, age, country, gender }) {
        if (!username || !email || !password || !mobileNumber) {
            throw new Error('Username, email, password, and mobile number are required');
        }

        const normalizedEmail = String(email).toLowerCase().trim();
        const normalizedUsername = String(username).toLowerCase().trim();
        
        // 1. Check duplicate username, email, and mobile number (Generic response to prevent enumeration)
        // Use emailHash for lookup since email field is encrypted at rest with random IV
        const emailHashCheck = crypto.createHash('sha256').update(normalizedEmail).digest('hex');
        const existingEmail = await this.userRepo.findOne({ emailHash: emailHashCheck });
        if (existingEmail) {
            throw new Error('Username, email, or mobile number is already registered.');
        }

        const existingUsername = await this.userRepo.findOne({ username: normalizedUsername });
        if (existingUsername) {
            throw new Error('Username, email, or mobile number is already registered.');
        }

        const digits = String(mobileNumber).replace(/\D/g, '');
        if (!digits) {
            throw new Error('Invalid mobile number.');
        }

        const mobileHash = crypto.createHash('sha256').update(digits).digest('hex');
        const existingMobile = await this.userRepo.findOne({ mobileHash });
        if (existingMobile) {
            throw new Error('Username, email, or mobile number is already registered.');
        }

        const hashedPassword = await this.hashPassword(password);
        const emailHash = crypto.createHash('sha256').update(normalizedEmail).digest('hex');
        const userId = crypto.randomBytes(12).toString('hex');
        
        const userData = {
            id: userId,
            _id: userId,
            username: normalizedUsername,
            email: normalizedEmail,
            emailHash,
            mobileHash,
            password: hashedPassword,
            role: 'user', // default role
            emailVerified: true,  // immediately active
            status: 'active',     // immediately active
            mobileNumber: mobileNumber.trim(),
            fullName,
            age: age ? Number(age) : undefined,
            country,
            gender,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const savedUser = await this.userRepo.create(userData);

        // Omit password from result DTO
        const userDTO = { 
            id: savedUser.id || savedUser._id || userData.id, 
            username: savedUser.username || userData.username, 
            email: savedUser.email || userData.email, 
            role: savedUser.role || userData.role,
            fullName: savedUser.fullName || userData.fullName,
            mobileNumber: savedUser.mobileNumber || userData.mobileNumber,
            status: savedUser.status || userData.status,
            age: savedUser.age || userData.age,
            country: savedUser.country || userData.country,
            gender: savedUser.gender || userData.gender
        };

        // Publish event
        await this.eventPublisher.publish({
            type: 'UserRegisteredActive',
            source: 'AuthService',
            payload: { userId: userDTO.id, email: userDTO.email }
        });

        return userDTO;
    }

    async _findUserByIdentity(rawIdentity) {
        const raw = String(rawIdentity || '').trim();
        if (!raw) return null;
        const normalized = raw.toLowerCase();
        const digits = raw.replace(/\D/g, '');

        const emailHash = crypto.createHash('sha256').update(normalized).digest('hex');
        let user = await this.userRepo.findOne({ emailHash });
        if (!user) user = await this.userRepo.findOne({ email: normalized });
        if (!user) user = await this.userRepo.findOne({ username: normalized });
        if (!user && raw !== normalized) user = await this.userRepo.findOne({ username: raw });
        if (!user) {
            user = await this.userRepo.findOne({ username: new RegExp(`^${escapeRegex(raw)}$`, 'i') });
        }
        if (!user && digits.length >= 7) {
            const hashCandidates = getMobileHashCandidates(digits);
            for (const mobileHash of hashCandidates) {
                user = await this.userRepo.findOne({ mobileHash });
                if (user) break;
            }
            if (!user) user = await this.userRepo.findOne({ mobileNumber: new RegExp(digits + '$') });
        }
        return user;
    }

    /**
     * Login user (Universal 3-Way Lookup: Username, Email, or Mobile Number)
     */
    async login({ email, identity, password, ip, userAgent }) {
        const rawLogin = String(email || identity || '').trim();
        if (!rawLogin || !password) {
            throw new Error('Username, Email, or Mobile Number and password are required');
        }

        const user = await this._findUserByIdentity(rawLogin);

        if (!user) {
            await this.eventPublisher.publish({
                type: 'UserLoginFailed',
                source: 'AuthService',
                payload: { identifier: rawLogin, reason: 'User not found', ip }
            });
            throw new Error('Invalid credentials');
        }

        // Account status validations
        if (user.status === 'suspended' || user.isBanned) {
            throw new Error('Account has been suspended. Please contact support.');
        }

        // Brute-force lockout check (when MongoDB User document supports failedLoginAttempts / lockoutUntil)
        let userSecurityRecord = null;
        try {
            const User = require('../../models/User');
            userSecurityRecord = await User.findById(user.id).select('+failedLoginAttempts +lockoutUntil');
            if (userSecurityRecord?.lockoutUntil && new Date(userSecurityRecord.lockoutUntil) > new Date()) {
                throw new Error('Too many failed login attempts. Account is temporarily locked for 15 minutes.');
            }
        } catch (lockErr) {
            if (lockErr.message && lockErr.message.includes('temporarily locked')) {
                throw lockErr;
            }
        }

        const isMatch = await this.comparePassword(password, user.password);
        if (!isMatch) {
            if (userSecurityRecord) {
                try {
                    const nextAttempts = (userSecurityRecord.failedLoginAttempts || 0) + 1;
                    const updatePatch = { failedLoginAttempts: nextAttempts };
                    if (nextAttempts >= 5) {
                        updatePatch.lockoutUntil = new Date(Date.now() + 15 * 60 * 1000);
                    }
                    await userSecurityRecord.updateOne(updatePatch);
                } catch {}
            }
            await this.eventPublisher.publish({
                type: 'UserLoginFailed',
                source: 'AuthService',
                payload: { identifier: rawLogin, reason: 'Invalid password', ip }
            });
            throw new Error('Invalid credentials');
        }

        if (userSecurityRecord && (userSecurityRecord.failedLoginAttempts > 0 || userSecurityRecord.lockoutUntil)) {
            try {
                await userSecurityRecord.updateOne({ failedLoginAttempts: 0, lockoutUntil: null });
            } catch {}
        }

        // Generate session ID and tokens
        const sessionId = crypto.randomUUID();
        try {
            const sessionService = require('../sessionService');
            await sessionService.createSession(user.id, sessionId, ip, userAgent);
        } catch {}

        const tokenPayload = { id: user.id, role: user.role, sessionId };
        const accessToken = generateToken(tokenPayload);
        const refreshToken = generateRefreshToken(tokenPayload);

        await this.userRepo.update({ id: user.id, lastLoginAt: new Date() });

        const userDTO = { id: user.id, username: user.username, email: user.email, role: user.role, status: user.status };

        // Publish event
        await this.eventPublisher.publish({
            type: 'UserLoggedIn',
            source: 'AuthService',
            payload: { userId: userDTO.id, email: userDTO.email, ip, userAgent }
        });

        return { user: userDTO, accessToken, refreshToken };
    }

    /**
     * Refresh Token
     */
    async refreshToken(token) {
        if (!token) throw new Error('Refresh token is required');
        
        let decoded;
        try {
            decoded = verifyRefreshToken(token);
        } catch (err) {
            throw new Error('Invalid or expired refresh token');
        }

        const user = await this.userRepo.findById(decoded.id);
        if (!user) {
            throw new Error('User not found');
        }

        if (user.status === 'suspended' || user.isBanned) {
            throw new Error('Account has been suspended. Please contact support.');
        }

        // Verify session is valid if sessionId is present
        if (decoded.sessionId) {
            try {
                const sessionService = require('../sessionService');
                const isSessionValid = await sessionService.isValid(decoded.sessionId);
                if (!isSessionValid) {
                    throw new Error('Session has been revoked');
                }
            } catch (sessErr) {
                if (sessErr.message.includes('revoked')) throw sessErr;
            }
        }

        const sessionId = decoded.sessionId || crypto.randomUUID();
        const tokenPayload = { id: user.id, role: user.role, sessionId };
        const newAccessToken = generateToken(tokenPayload);
        const newRefreshToken = generateRefreshToken(tokenPayload);

        const userDTO = { id: user.id, username: user.username, email: user.email, role: user.role, status: user.status };
        return { accessToken: newAccessToken, refreshToken: newRefreshToken, user: userDTO };
    }

    /**
     * Request Password Reset — issues cryptographically hashed 6-digit OTP (15 min TTL)
     */
    async requestPasswordReset(rawIdentity) {
        const user = await this._findUserByIdentity(rawIdentity);
        if (!user) return; // Fail silently to prevent account enumeration

        const otpCode = String(crypto.randomInt(100000, 1000000));
        const otpHash = crypto.createHash('sha256').update(otpCode).digest('hex');
        const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);

        const User = require('../../models/User');
        await User.findByIdAndUpdate(user.id || user._id, {
            otp: otpHash,
            otpExpiry,
        }).catch(() => {});

        try {
            const { sendPasswordResetOtp } = require('../emailAlerts');
            await sendPasswordResetOtp({
                to: user.email,
                username: user.username,
                otp: otpCode,
                expiresInMinutes: 15,
            });
        } catch {}

        await this.eventPublisher.publish({
            type: 'PasswordResetRequested',
            source: 'AuthService',
            payload: { userId: user.id || user._id }
        });
    }

    /**
     * Verify 6-digit password reset OTP and issue single-use cryptographic reset token
     */
    async verifyResetOtp(rawIdentity, otp) {
        const cleanedOtp = String(otp || '').trim();
        if (!/^\d{6}$/.test(cleanedOtp)) {
            throw new Error('Invalid or expired verification code.');
        }

        const user = await this._findUserByIdentity(rawIdentity);
        if (!user) {
            throw new Error('Invalid or expired verification code.');
        }

        const User = require('../../models/User');
        const record = await User.findById(user.id || user._id).select('+otp +otpExpiry');
        if (!record || !record.otp || !record.otpExpiry || record.otpExpiry < new Date()) {
            throw new Error('Invalid or expired verification code.');
        }

        const providedHash = crypto.createHash('sha256').update(cleanedOtp).digest('hex');
        const bufA = Buffer.from(providedHash, 'utf8');
        const bufB = Buffer.from(String(record.otp), 'utf8');
        if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
            throw new Error('Invalid or expired verification code.');
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

        record.otp = undefined;
        record.otpExpiry = undefined;
        record.passwordResetTokenHash = resetTokenHash;
        record.passwordResetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
        await record.save();

        return { resetToken };
    }

    /**
     * Reset Password — strictly requires a valid unexpired cryptographic resetToken
     */
    async resetPassword(token, newPassword) {
        const cleanToken = String(token || '').trim();
        if (!cleanToken) {
            throw new Error('Reset token is required.');
        }

        const tokenHash = crypto.createHash('sha256').update(cleanToken).digest('hex');
        const User = require('../../models/User');
        const userRecord = await User.findOne({
            passwordResetTokenHash: tokenHash,
            passwordResetExpiresAt: { $gt: new Date() },
        }).select('+passwordResetTokenHash +passwordResetExpiresAt');

        if (!userRecord) {
            throw new Error('Invalid or expired password reset token.');
        }

        const hashedPassword = await this.hashPassword(newPassword);
        userRecord.password = hashedPassword;
        userRecord.passwordResetTokenHash = undefined;
        userRecord.passwordResetExpiresAt = undefined;
        await userRecord.save();

        try {
            const sessionService = require('../sessionService');
            if (typeof sessionService.revokeAllUserSessions === 'function') {
                await sessionService.revokeAllUserSessions(userRecord.id || userRecord._id);
            }
        } catch {}

        await this.eventPublisher.publish({
            type: 'PasswordChanged',
            source: 'AuthService',
            payload: { userId: userRecord.id || userRecord._id }
        });

        return true;
    }

    /**
     * Update Profile
     */
    async updateProfile(userId, updates) {
        const allowedUpdates = { id: userId };
        if (updates.fullName !== undefined) allowedUpdates.fullName = updates.fullName;
        if (updates.country !== undefined) allowedUpdates.country = updates.country;

        const updatedUser = await this.userRepo.update(allowedUpdates);
        return {
            id: updatedUser.id,
            username: updatedUser.username,
            email: updatedUser.email,
            role: updatedUser.role,
            fullName: updatedUser.fullName,
            country: updatedUser.country
        };
    }

    /**
     * Logout
     */
    async logout(userId) {
        // Publish event
        await this.eventPublisher.publish({
            type: 'UserLoggedOut',
            source: 'AuthService',
            payload: { userId }
        });
        return true;
    }
}

module.exports = AuthService;
