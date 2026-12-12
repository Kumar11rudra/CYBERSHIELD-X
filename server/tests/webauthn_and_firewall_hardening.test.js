const request = require('supertest');
const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { connectTestDb, closeTestDb } = require('./helpers/testDbHelper');

describe('WebAuthn Biometric Passkeys & Firewall Hardening', () => {
  let app;
  let User;
  let SystemSettings;
  let WebAuthnChallenge;
  let webAuthnService;

  beforeAll(async () => {
    await connectTestDb();
    process.env.JWT_SECRET =
      process.env.JWT_SECRET ||
      'test_jwt_secret_0123456789abcdef0123456789abcdef0123456789abcdef0123456789';
    process.env.JWT_REFRESH_SECRET =
      process.env.JWT_REFRESH_SECRET ||
      'test_refresh_secret_0123456789abcdef0123456789abcdef0123456789abcdef0123';

    User = require('../models/User');
    SystemSettings = require('../models/SystemSettings');
    WebAuthnChallenge = require('../models/WebAuthnChallenge');
    webAuthnService = require('../services/auth/WebAuthnService');

    const { app: realApp } = require('../index');
    app = realApp;
  });

  afterEach(async () => {
    await SystemSettings.findOneAndUpdate(
      { _id: 'global' },
      { blockedIPs: [], maintenanceMode: false, maintenanceMessage: '' },
      { upsert: true }
    );
  });

  afterAll(async () => {
    await closeTestDb();
  });

  describe('Firewall, CSRF & Detection Endpoint Auth', () => {
    it('blocks unauthenticated access to detection coverage, health, and regression test endpoints', async () => {
      const r1 = await request(app).get('/api/detection-coverage');
      const r2 = await request(app).get('/api/attack-coverage');
      const r3 = await request(app).get('/api/detection-health');
      const r4 = await request(app).get('/api/detection-tests');
      const r5 = await request(app).post('/api/detection-tests').send({});

      expect(r1.status).toBe(401);
      expect(r2.status).toBe(401);
      expect(r3.status).toBe(401);
      expect(r4.status).toBe(401);
      expect(r5.status).toBe(401);
    });

    it('enforces CORS and csrfProtection against untrusted origins on mutating /api requests while allowing trusted origins', async () => {
      const evilOriginRes = await request(app)
        .post('/api/auth/login')
        .set('Origin', 'https://evil-attacker.example.com')
        .send({ identity: 'test', password: 'wrong' });
      expect(evilOriginRes.status).toBe(403);

      // Referer-based CSRF without Origin bypasses CORS and must still be blocked by csrfProtection
      const evilRefererRes = await request(app)
        .post('/api/auth/login')
        .set('Referer', 'https://evil-attacker.example.com/phish')
        .send({ identity: 'test', password: 'wrong' });
      expect(evilRefererRes.status).toBe(403);
      expect(evilRefererRes.body.code).toBe('CSRF_ORIGIN_FORBIDDEN');

      const trustedRes = await request(app)
        .post('/api/auth/webauthn/check-status')
        .set('Origin', 'https://www.cybershieldx.in')
        .send({ scope: 'user' });
      expect(trustedRes.status).toBe(200);
      expect(trustedRes.body.success).toBe(true);
    });

    it('enforces SystemSettings maintenanceMode with 503 while preserving admin & login recovery exemptions', async () => {
      await SystemSettings.findOneAndUpdate(
        { _id: 'global' },
        { maintenanceMode: true, maintenanceMessage: 'Scheduled Security Maintenance' },
        { upsert: true }
      );

      const userBlocked = await request(app).get('/api/history');
      expect(userBlocked.status).toBe(503);
      expect(userBlocked.body.code).toBe('MAINTENANCE_MODE');

      const healthRes = await request(app).get('/health');
      expect(healthRes.status).toBe(200);

      const loginStatusRes = await request(app)
        .post('/api/auth/webauthn/check-status')
        .set('Origin', 'https://www.cybershieldx.in')
        .send({ scope: 'admin' });
      expect(loginStatusRes.status).toBe(200);

      const adminToken = jwt.sign(
        { id: '000000000000000000000001', role: 'admin', type: 'access' },
        process.env.JWT_SECRET,
        { issuer: 'cybershield-x', audience: 'cybershield-x-api', expiresIn: '5m' }
      );
      const adminBypass = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      // Passes ipFirewall maintenance gate (reaches auth middleware / controller)
      expect(adminBypass.status).not.toBe(503);
    });
  });

  describe('WebAuthn Biometric Passkey Endpoints & Zero-Trust Controls', () => {
    it('requires authentication for passkey listing, registration, and logout-all', async () => {
      expect((await request(app).get('/api/auth/webauthn/passkeys')).status).toBe(401);
      expect((await request(app).post('/api/auth/webauthn/register/options')).status).toBe(401);
      expect((await request(app).post('/api/auth/webauthn/register/verify').send({})).status).toBe(401);
      expect((await request(app).post('/api/auth/logout-all')).status).toBe(401);
      expect((await request(app).get('/api/auth/sessions')).status).toBe(401);
    });

    it('generates registration options bound to cybershieldx.in RP ID and rejects untrusted origins', async () => {
      const unique = crypto.randomBytes(4).toString('hex');
      const user = await User.create({
        username: `passkeyuser_${unique}`,
        fullName: 'Passkey Tester',
        email: `passkey_${unique}@cybershieldx.in`,
        password: 'StrongPassword#123!',
        role: 'user',
        emailVerified: true,
      });

      const token = jwt.sign(
        { id: String(user._id), role: 'user', type: 'access' },
        process.env.JWT_SECRET,
        { issuer: 'cybershield-x', audience: 'cybershield-x-api', expiresIn: '5m' }
      );

      const res = await request(app)
        .post('/api/auth/webauthn/register/options')
        .set('Authorization', `Bearer ${token}`)
        .set('Origin', 'https://www.cybershieldx.in')
        .send({});

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.options.rp.id).toBe('cybershieldx.in');
      expect(res.body.challengeToken).toBeTruthy();

      const spoofed = await request(app)
        .post('/api/auth/webauthn/register/options')
        .set('Authorization', `Bearer ${token}`)
        .set('Origin', 'https://phish.example.com')
        .send({});
      expect(spoofed.status).toBe(403);
    });

    it('blocks biometric login for un-enrolled accounts and permits only accounts with enrolled passkeys', async () => {
      const unique = crypto.randomBytes(4).toString('hex');
      const legacyEmail = `legacy_${unique}@cybershieldx.in`;
      const unEnrolledUser = await User.create({
        username: `legacy_${unique}`,
        fullName: 'Legacy User',
        email: legacyEmail,
        password: 'StrongPassword#123!',
        role: 'user',
        emailVerified: true,
      });

      const statusRes = await request(app)
        .post('/api/auth/webauthn/check-status')
        .set('Origin', 'https://www.cybershieldx.in')
        .send({ identity: legacyEmail, scope: 'user' });
      expect(statusRes.status).toBe(200);
      expect(statusRes.body.biometricEnabled).toBe(false);

      const blockedOptRes = await request(app)
        .post('/api/auth/webauthn/login/options')
        .set('Origin', 'https://www.cybershieldx.in')
        .send({ identity: legacyEmail, scope: 'user' });
      expect(blockedOptRes.status).toBe(403);
      expect(blockedOptRes.body.code).toBe('BIOMETRIC_NOT_ENROLLED');

      await User.updateOne(
        { _id: unEnrolledUser._id },
        {
          $push: {
            webAuthnCredentials: {
              credentialID: `enrolled_${unique}`,
              publicKey: Buffer.from('mock-public-key').toString('base64'),
              counter: 0,
              deviceName: 'Mac Touch ID',
              userVerified: true,
            },
          },
        }
      );

      const upgradedStatusRes = await request(app)
        .post('/api/auth/webauthn/check-status')
        .set('Origin', 'https://www.cybershieldx.in')
        .send({ identity: legacyEmail, scope: 'user' });
      expect(upgradedStatusRes.status).toBe(200);
      expect(upgradedStatusRes.body.biometricEnabled).toBe(true);

      const allowedOptRes = await request(app)
        .post('/api/auth/webauthn/login/options')
        .set('Origin', 'https://www.cybershieldx.in')
        .send({ identity: legacyEmail, scope: 'user' });
      expect(allowedOptRes.status).toBe(200);
      expect(allowedOptRes.body.options.allowCredentials).toHaveLength(1);
      expect(allowedOptRes.body.challengeToken).toBeTruthy();

      await User.deleteOne({ _id: unEnrolledUser._id });
      await WebAuthnChallenge.deleteMany({});
    });

    it('rejects non-admin user passkey authentication in Admin Portal scope and enforces single-use challenges', async () => {
      const unique = crypto.randomBytes(4).toString('hex');
      const credId = `cred_${unique}`;
      const adminUser = await User.create({
        username: `adm_${unique}`,
        fullName: 'Admin Operator',
        email: `adm_${unique}@cybershieldx.in`,
        password: 'StrongPassword#123!',
        role: 'admin',
        emailVerified: true,
        webAuthnCredentials: [
          {
            credentialID: `adm_cred_${unique}`,
            publicKey: Buffer.from('mock-admin-key').toString('base64'),
            counter: 0,
            deviceName: 'Admin Touch ID',
            userVerified: true,
          },
        ],
      });
      const regularUser = await User.create({
        username: `regular_${unique}`,
        fullName: 'Regular Operator',
        email: `regular_${unique}@cybershieldx.in`,
        password: 'StrongPassword#123!',
        role: 'user',
        emailVerified: true,
        webAuthnCredentials: [
          {
            credentialID: credId,
            publicKey: Buffer.from('mock-public-key').toString('base64'),
            counter: 0,
            deviceName: 'User Touch ID',
            userVerified: true,
          },
        ],
      });

      const optRes = await request(app)
        .post('/api/auth/webauthn/login/options')
        .set('Origin', 'https://www.cybershieldx.in')
        .send({ scope: 'admin' });

      expect(optRes.status).toBe(200);
      const { challengeToken } = optRes.body;

      // Attempting admin login with non-admin credential ID must fail closed with 403
      const failRes = await request(app)
        .post('/api/auth/webauthn/login/verify')
        .set('Origin', 'https://www.cybershieldx.in')
        .send({
          challengeToken,
          scope: 'admin',
          response: { id: credId },
        });

      expect(failRes.status).toBe(403);
      expect(failRes.body.error).toMatch(/Administrator role required/i);

      // Replaying the same challengeToken again must fail because nonce was consumed atomically
      const replayRes = await request(app)
        .post('/api/auth/webauthn/login/verify')
        .set('Origin', 'https://www.cybershieldx.in')
        .send({
          challengeToken,
          scope: 'admin',
          response: { id: credId },
        });
      expect(replayRes.status).toBe(400);

      await User.deleteOne({ _id: adminUser._id });
      await User.deleteOne({ _id: regularUser._id });
      await WebAuthnChallenge.deleteMany({});
    });
  });
});
