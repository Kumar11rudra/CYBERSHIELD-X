const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require('@simplewebauthn/server');
const User = require('../../models/User');
const WebAuthnChallenge = require('../../models/WebAuthnChallenge');
const ActivityLog = require('../../models/ActivityLog');
const Session = require('../../models/Session');
const sessionService = require('../sessionService');
const { generateToken, generateRefreshToken } = require('../../utils/jwt');
const logger = require('../../utils/logger');
const { escapeRegex, getMobileHashCandidates } = require('../../utils/identityLookup');

const RP_NAME = 'CyberShield X Security';
const CHALLENGE_TTL_MS = 5 * 60 * 1000; // 5 minutes single-use TTL
const MAX_PASSKEYS_PER_USER = 10;

const isAllowedOrigin = (originUrl) => {
  if (!originUrl?.hostname) return false;
  if (/^(www\.)?cybershieldx\.in$/i.test(originUrl.hostname)) return true;
  if (/^([a-zA-Z0-9-]+\.)+pages\.dev$/i.test(originUrl.hostname)) return true;
  if (originUrl.hostname === 'cybershield-x.onrender.com') return true;
  if (process.env.NODE_ENV !== 'production' && ['localhost', '127.0.0.1'].includes(originUrl.hostname)) {
    return true;
  }

  const configured = [];
  ['WEBAUTHN_ORIGIN', 'CLIENT_URL', 'ALT_CLIENT_URL'].forEach((key) => {
    const val = process.env[key];
    if (val) {
      configured.push(...val.split(',').map((s) => s.trim()).filter(Boolean));
    }
  });

  return configured.some((entry) => {
    try {
      return new URL(entry).origin === originUrl.origin;
    } catch {
      return false;
    }
  });
};

const resolveWebAuthnContext = (req) => {
  const candidateOrigin =
    req.headers?.origin ||
    process.env.WEBAUTHN_ORIGIN ||
    process.env.CLIENT_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://www.cybershieldx.in' : 'http://localhost:3000');

  let parsed;
  try {
    parsed = new URL(candidateOrigin);
  } catch {
    const err = new Error('Invalid WebAuthn origin');
    err.status = 400;
    throw err;
  }

  if (!isAllowedOrigin(parsed)) {
    const err = new Error('Untrusted WebAuthn origin');
    err.status = 403;
    throw err;
  }

  // Share root rpID across cybershieldx.in and www.cybershieldx.in so passkeys seamlessly work across apex and www
  const rpID = /^(www\.)?cybershieldx\.in$/i.test(parsed.hostname)
    ? 'cybershieldx.in'
    : parsed.hostname;

  return {
    rpName: RP_NAME,
    rpID,
    expectedOrigin: parsed.origin,
  };
};

const getChallengeSigningSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET is required for WebAuthn challenge signing');
    }
    return 'test_webauthn_challenge_secret_not_for_production_use';
  }
  return secret;
};

const signChallengeToken = ({ nonce, purpose, scope }) => {
  return jwt.sign(
    { nonce, purpose, scope, type: 'webauthn_challenge' },
    getChallengeSigningSecret(),
    { expiresIn: '5m', issuer: 'cybershield-x', audience: 'cybershield-x-webauthn' }
  );
};

const verifyChallengeToken = (challengeToken, expectedPurpose) => {
  if (!challengeToken || typeof challengeToken !== 'string') {
    const err = new Error('Challenge token is required');
    err.status = 400;
    throw err;
  }
  let decoded;
  try {
    decoded = jwt.verify(challengeToken, getChallengeSigningSecret(), {
      issuer: 'cybershield-x',
      audience: 'cybershield-x-webauthn',
    });
  } catch {
    const err = new Error('Challenge expired or invalid. Please retry.');
    err.status = 400;
    throw err;
  }
  if (decoded.type !== 'webauthn_challenge' || decoded.purpose !== expectedPurpose || !decoded.nonce) {
    const err = new Error('Invalid challenge token scope');
    err.status = 400;
    throw err;
  }
  return decoded;
};

const findUserByIdentity = async ({ identity, scope = 'user', select = '_id isBanned webAuthnCredentials' }) => {
  const trimmed = String(identity || '').trim();
  if (!trimmed) return null;

  const emailHash = crypto.createHash('sha256').update(trimmed.toLowerCase()).digest('hex');
  const digits = trimmed.replace(/\D/g, '');
  const orClauses = [
    { emailHash },
    { email: trimmed.toLowerCase() },
    { username: trimmed },
    { username: new RegExp(`^${escapeRegex(trimmed)}$`, 'i') },
  ];
  if (digits.length >= 7) {
    for (const mobileHash of getMobileHashCandidates(digits)) {
      orClauses.push({ mobileHash });
    }
    orClauses.push({ mobileNumber: trimmed });
  }

  const query = scope === 'admin' ? { role: 'admin', $or: orClauses } : { $or: orClauses };
  return User.findOne(query).select(select);
};

class WebAuthnService {
  async listUserPasskeys(userId) {
    const user = await User.findById(userId).select('webAuthnCredentials role email username');
    if (!user) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }
    return (user.webAuthnCredentials || []).map((cred) => ({
      credentialID: cred.credentialID,
      deviceName: cred.deviceName || 'Biometric Passkey',
      transports: cred.transports || [],
      credentialDeviceType: cred.credentialDeviceType || 'singleDevice',
      credentialBackedUp: Boolean(cred.credentialBackedUp),
      userVerified: Boolean(cred.userVerified),
      createdAt: cred.createdAt,
      lastUsedAt: cred.lastUsedAt,
    }));
  }

  async createRegistrationOptions(userId, req) {
    const user = await User.findById(userId);
    if (!user || user.isBanned) {
      const err = new Error('Account unavailable for biometric registration');
      err.status = 403;
      throw err;
    }

    const existing = user.webAuthnCredentials || [];
    if (existing.length >= MAX_PASSKEYS_PER_USER) {
      const err = new Error(`Maximum ${MAX_PASSKEYS_PER_USER} passkeys allowed per account. Remove an old passkey first.`);
      err.status = 400;
      throw err;
    }

    const { rpName, rpID, expectedOrigin } = resolveWebAuthnContext(req);
    const scope = user.role === 'admin' ? 'admin' : 'user';

    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userName: user.email || user.username,
      userID: new TextEncoder().encode(String(user._id)),
      userDisplayName: user.fullName || user.username || user.email,
      timeout: 60000,
      attestationType: 'none',
      excludeCredentials: existing.map((cred) => ({
        id: cred.credentialID,
        transports: cred.transports || [],
      })),
      authenticatorSelection: {
        residentKey: 'required',
        requireResidentKey: true,
        userVerification: scope === 'admin' ? 'required' : 'preferred',
      },
    });

    const nonce = crypto.randomBytes(32).toString('hex');
    await WebAuthnChallenge.create({
      nonce,
      challenge: options.challenge,
      purpose: 'register',
      scope,
      userId: user._id,
      rpID,
      expectedOrigin,
      expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS),
    });

    const challengeToken = signChallengeToken({ nonce, purpose: 'register', scope });
    return { options, challengeToken };
  }

  async verifyAndSaveRegistration(userId, { challengeToken, response, deviceName }, req) {
    const decodedToken = verifyChallengeToken(challengeToken, 'register');
    const challengeDoc = await WebAuthnChallenge.findOneAndDelete({
      nonce: decodedToken.nonce,
      purpose: 'register',
      userId,
      expiresAt: { $gt: new Date() },
    });

    if (!challengeDoc) {
      const err = new Error('Registration challenge expired or already consumed. Please retry.');
      err.status = 400;
      throw err;
    }

    const user = await User.findById(userId);
    if (!user || user.isBanned) {
      const err = new Error('Account unavailable for biometric registration');
      err.status = 403;
      throw err;
    }

    const verification = await verifyRegistrationResponse({
      response,
      expectedChallenge: challengeDoc.challenge,
      expectedOrigin: challengeDoc.expectedOrigin,
      expectedRPID: challengeDoc.rpID,
      requireUserVerification: challengeDoc.scope === 'admin',
    });

    if (!verification.verified || !verification.registrationInfo) {
      const err = new Error('Biometric verification failed');
      err.status = 400;
      throw err;
    }

    const {
      credential,
      credentialDeviceType,
      credentialBackedUp,
      userVerified,
    } = verification.registrationInfo;

    // Prevent cross-account credential collisions
    const duplicateOwner = await User.findOne({ 'webAuthnCredentials.credentialID': credential.id }).select('_id');
    if (duplicateOwner) {
      const err = new Error('This biometric passkey is already registered to an account.');
      err.status = 409;
      throw err;
    }

    const cleanName = typeof deviceName === 'string' && deviceName.trim()
      ? deviceName.trim().slice(0, 64)
      : (user.role === 'admin' ? 'Admin Biometric Passkey' : 'Biometric Passkey');

    const serializedPublicKey = Buffer.from(credential.publicKey).toString('base64');

    await User.updateOne(
      { _id: user._id },
      {
        $push: {
          webAuthnCredentials: {
            credentialID: credential.id,
            publicKey: serializedPublicKey,
            counter: credential.counter || 0,
            transports: Array.isArray(credential.transports) ? credential.transports : [],
            deviceName: cleanName,
            credentialDeviceType: credentialDeviceType || 'singleDevice',
            credentialBackedUp: Boolean(credentialBackedUp),
            userVerified: Boolean(userVerified),
            createdAt: new Date(),
          },
        },
      }
    );

    try {
      await ActivityLog.create({
        userId: user._id,
        action: 'WEBAUTHN_PASSKEY_REGISTERED',
        status: 'success',
        metadata: {
          ip: req.ip,
          userAgent: req.get?.('User-Agent'),
          details: `Registered ${cleanName} (${credentialDeviceType || 'singleDevice'})`,
        },
      });
    } catch (logErr) {
      logger.warn('[WEBAUTHN] Audit log write skipped:', logErr.message);
    }

    return this.listUserPasskeys(user._id);
  }

  async deletePasskey(userId, credentialId, req) {
    const user = await User.findById(userId);
    if (!user) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }

    const remaining = (user.webAuthnCredentials || []).filter(
      (c) => c.credentialID !== credentialId
    );

    if (remaining.length === (user.webAuthnCredentials || []).length) {
      const err = new Error('Passkey not found');
      err.status = 404;
      throw err;
    }

    await User.updateOne(
      { _id: user._id },
      { $pull: { webAuthnCredentials: { credentialID: credentialId } } }
    );

    try {
      await ActivityLog.create({
        userId: user._id,
        action: 'WEBAUTHN_PASSKEY_REVOKED',
        status: 'warning',
        metadata: {
          ip: req.ip,
          userAgent: req.get?.('User-Agent'),
          details: `Revoked passkey ${credentialId.slice(0, 12)}...`,
        },
      });
    } catch {}

    return this.listUserPasskeys(user._id);
  }

  async checkBiometricEnrollment({ identity, scope = 'user' } = {}) {
    const normalizedScope = scope === 'admin' ? 'admin' : 'user';
    if (!identity || typeof identity !== 'string' || !identity.trim()) {
      const anyEnrolled = await User.exists({
        ...(normalizedScope === 'admin' ? { role: 'admin' } : {}),
        'webAuthnCredentials.0': { $exists: true },
      });
      return {
        biometricEnabled: Boolean(anyEnrolled),
        accountChecked: false,
      };
    }

    const user = await findUserByIdentity({ identity, scope: normalizedScope });
    const enrolled = Boolean(user && !user.isBanned && (user.webAuthnCredentials || []).length > 0);
    return {
      biometricEnabled: enrolled,
      accountChecked: true,
    };
  }

  async createAuthenticationOptions({ identity, scope = 'user' } = {}, req) {
    const normalizedScope = scope === 'admin' ? 'admin' : 'user';
    const { rpID, expectedOrigin } = resolveWebAuthnContext(req);

    let targetUserId = null;
    let allowCredentials;

    if (identity && typeof identity === 'string' && identity.trim()) {
      const user = await findUserByIdentity({ identity, scope: normalizedScope });
      if (!user || user.isBanned || (user.webAuthnCredentials || []).length === 0) {
        const err = new Error(
          'Fingerprint / Biometric login is not enabled for this account yet. Sign in with Password, Google, or CyberPass™ to upgrade your account.'
        );
        err.status = 403;
        err.code = 'BIOMETRIC_NOT_ENROLLED';
        throw err;
      }
      targetUserId = user._id;
      allowCredentials = user.webAuthnCredentials.map((cred) => ({
        id: cred.credentialID,
        transports: cred.transports || [],
      }));
    } else {
      const anyEnrolled = await User.exists({
        ...(normalizedScope === 'admin' ? { role: 'admin' } : {}),
        isBanned: { $ne: true },
        'webAuthnCredentials.0': { $exists: true },
      });
      if (!anyEnrolled) {
        const err = new Error(
          'No fingerprint / passkey is registered yet for this portal. Sign in with Password, Google, or CyberPass™ to add one.'
        );
        err.status = 403;
        err.code = 'BIOMETRIC_NOT_ENROLLED';
        throw err;
      }
    }

    const options = await generateAuthenticationOptions({
      rpID,
      timeout: 60000,
      ...(allowCredentials ? { allowCredentials } : {}),
      userVerification: normalizedScope === 'admin' ? 'required' : 'preferred',
    });

    const nonce = crypto.randomBytes(32).toString('hex');
    await WebAuthnChallenge.create({
      nonce,
      challenge: options.challenge,
      purpose: 'authenticate',
      scope: normalizedScope,
      userId: targetUserId,
      rpID,
      expectedOrigin,
      expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS),
    });

    const challengeToken = signChallengeToken({ nonce, purpose: 'authenticate', scope: normalizedScope });
    return { options, challengeToken };
  }

  async verifyAuthentication({ challengeToken, response, scope = 'user' }, req) {
    const normalizedScope = scope === 'admin' ? 'admin' : 'user';
    const decodedToken = verifyChallengeToken(challengeToken, 'authenticate');

    if (decodedToken.scope !== normalizedScope) {
      const err = new Error('Authentication scope mismatch');
      err.status = 403;
      throw err;
    }

    const challengeDoc = await WebAuthnChallenge.findOneAndDelete({
      nonce: decodedToken.nonce,
      purpose: 'authenticate',
      scope: normalizedScope,
      expiresAt: { $gt: new Date() },
    });

    if (!challengeDoc) {
      const err = new Error('Passkey sign-in challenge expired or already used. Please try again.');
      err.status = 400;
      throw err;
    }

    const credentialId = response?.id;
    if (!credentialId || typeof credentialId !== 'string') {
      const err = new Error('Invalid WebAuthn credential response');
      err.status = 400;
      throw err;
    }

    const user = await User.findOne({ 'webAuthnCredentials.credentialID': credentialId });
    if (!user) {
      const err = new Error('No account matches this passkey. Register your passkey inside Security Settings first.');
      err.status = 401;
      throw err;
    }

    if (challengeDoc.userId && String(challengeDoc.userId) !== String(user._id)) {
      const err = new Error('Passkey does not belong to the specified operator.');
      err.status = 401;
      throw err;
    }

    if (user.isBanned) {
      const err = new Error('Your account has been suspended. Please contact support.');
      err.status = 403;
      throw err;
    }

    if (user.lockoutUntil && user.lockoutUntil > new Date()) {
      const err = new Error('Account temporarily locked due to repeated failed attempts.');
      err.status = 423;
      throw err;
    }

    if (normalizedScope === 'admin' && user.role !== 'admin') {
      const err = new Error('Zero-Trust Access Denied: Administrator role required for Admin Portal passkey sign-in.');
      err.status = 403;
      throw err;
    }

    const storedCred = (user.webAuthnCredentials || []).find((c) => c.credentialID === credentialId);
    if (!storedCred) {
      const err = new Error('Registered passkey not found.');
      err.status = 401;
      throw err;
    }

    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challengeDoc.challenge,
      expectedOrigin: challengeDoc.expectedOrigin,
      expectedRPID: challengeDoc.rpID,
      credential: {
        id: storedCred.credentialID,
        publicKey: new Uint8Array(Buffer.from(storedCred.publicKey, 'base64')),
        counter: storedCred.counter || 0,
        transports: storedCred.transports || [],
      },
      requireUserVerification: normalizedScope === 'admin' || Boolean(storedCred.userVerified),
    });

    if (!verification.verified) {
      const err = new Error('Biometric passkey signature verification failed.');
      err.status = 401;
      throw err;
    }

    // Update monotonic signature counter & audit timestamps atomically
    await User.updateOne(
      { _id: user._id, 'webAuthnCredentials.credentialID': credentialId },
      {
        $set: {
          'webAuthnCredentials.$.counter': verification.authenticationInfo.newCounter,
          'webAuthnCredentials.$.lastUsedAt': new Date(),
          'webAuthnCredentials.$.userVerified': Boolean(verification.authenticationInfo.userVerified),
          lastLoginAt: new Date(),
        },
      }
    );

    const sessionId = crypto.randomUUID();
    const ip = req.ip;
    const userAgent = req.get?.('User-Agent');

    try {
      await sessionService.createSession(user._id, sessionId, ip, userAgent);
    } catch (sessErr) {
      logger.warn('[WEBAUTHN] Session persistence warning:', sessErr.message);
    }

    const tokenPayload = { id: String(user._id), role: user.role, sessionId };
    const accessToken = generateToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    try {
      await ActivityLog.create({
        userId: user._id,
        action: normalizedScope === 'admin' ? 'WEBAUTHN_ADMIN_LOGIN_SUCCESS' : 'WEBAUTHN_LOGIN_SUCCESS',
        status: 'success',
        metadata: {
          ip,
          userAgent,
          details: `Authenticated with ${storedCred.deviceName || 'Biometric Passkey'}`,
        },
      });
    } catch {}

    const userDTO = {
      id: String(user._id),
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
      isFounder: user.role === 'admin',
      passkeyCount: (user.webAuthnCredentials || []).length,
      biometricEnabled: (user.webAuthnCredentials || []).length > 0,
    };

    return {
      user: userDTO,
      accessToken,
      refreshToken,
      role: user.role,
      redirectTo: user.role === 'admin' ? '/nexus-admin/dashboard' : '/dashboard',
    };
  }
}

module.exports = new WebAuthnService();
