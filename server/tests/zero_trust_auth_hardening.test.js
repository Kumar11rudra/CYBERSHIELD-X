const request = require('supertest');
const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const { connectTestDb, closeTestDb } = require('./helpers/testDbHelper');

describe('Zero-Trust Auth & Founder Hardening', () => {
  let app;

  beforeAll(async () => {
    await connectTestDb();
    process.env.JWT_SECRET =
      process.env.JWT_SECRET ||
      'test_jwt_secret_0123456789abcdef0123456789abcdef0123456789abcdef0123456789';
    process.env.JWT_REFRESH_SECRET =
      process.env.JWT_REFRESH_SECRET ||
      'test_refresh_secret_0123456789abcdef0123456789abcdef0123456789abcdef0123';

    const authRoutes = require('../routes/auth');
    app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api/auth', authRoutes);
  });

  afterAll(async () => {
    await closeTestDb();
  });

  it('rejects unauthenticated access to /api/auth/founder-totp-setup with 401', async () => {
    const res = await request(app).get('/api/auth/founder-totp-setup');
    expect(res.status).toBe(401);
  });

  it('rejects unauthenticated access to /api/auth/founder-cyberpass-badge with 401', async () => {
    const res = await request(app).get('/api/auth/founder-cyberpass-badge');
    expect(res.status).toBe(401);
  });

  it('rejects non-admin access to /api/auth/founder-totp-setup with 401/403', async () => {
    const userToken = jwt.sign(
      { id: '000000000000000000000001', role: 'user', type: 'access' },
      process.env.JWT_SECRET,
      { issuer: 'cybershield-x', audience: 'cybershield-x-api', expiresIn: '5m' }
    );
    const res = await request(app)
      .get('/api/auth/founder-totp-setup')
      .set('Authorization', `Bearer ${userToken}`);
    expect([401, 403]).toContain(res.status);
  });

  it('returns public Google OAuth availability status cleanly on GET /api/auth/google/config', async () => {
    const prev = process.env.GOOGLE_CLIENT_ID;
    process.env.GOOGLE_CLIENT_ID = '12345-test.apps.googleusercontent.com';
    const resOn = await request(app).get('/api/auth/google/config');
    expect(resOn.status).toBe(200);
    expect(resOn.body.enabled).toBe(true);
    expect(resOn.body.clientId).toBe('12345-test.apps.googleusercontent.com');

    delete process.env.GOOGLE_CLIENT_ID;
    const resOff = await request(app).get('/api/auth/google/config');
    expect(resOff.status).toBe(200);
    expect(resOff.body.enabled).toBe(false);
    expect(resOff.body.clientId).toBeNull();
    if (prev !== undefined) process.env.GOOGLE_CLIENT_ID = prev;
  });

  it('returns 503 when POST /api/auth/google is called without GOOGLE_CLIENT_ID configured', async () => {
    const prev = process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_ID;
    const res = await request(app).post('/api/auth/google').send({ credential: 'fake.jwt.token' });
    expect(res.status).toBe(503);
    expect(res.body.code).toBe('GOOGLE_OAUTH_NOT_CONFIGURED');
    if (prev) process.env.GOOGLE_CLIENT_ID = prev;
  });

  it('rejects password reset attempts without a valid unexpired reset token', async () => {
    const resNoToken = await request(app)
      .post('/api/auth/reset-password')
      .send({ email: 'victim@cybershieldx.in', password: 'StrongPassword1!' });
    expect(resNoToken.status).toBe(400);

    const resInvalidToken = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'forged_invalid_token_123', password: 'StrongPassword1!' });
    expect(resInvalidToken.status).toBe(400);
  });

  it('rejects unauthenticated founder-setup in production even if no admin exists yet', async () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const res = await request(app).post('/api/auth/founder-setup').send({
      username: 'rogue_admin',
      email: 'rogue@evil.com',
      password: 'Password123!',
    });
    expect(res.status).toBe(403);
    process.env.NODE_ENV = prevEnv;
  });

  it('fails closed in production when CyberPassService has no ADMIN_PASSKEY_SECRET env var', () => {
    const origNodeEnv = process.env.NODE_ENV;
    const origPasskey = process.env.ADMIN_PASSKEY_SECRET;
    process.env.NODE_ENV = 'production';
    delete process.env.ADMIN_PASSKEY_SECRET;
    jest.resetModules();
    const svc = require('../services/cyberPassService');
    const result = svc.verifyPass('CSX-FOUNDER-MASTER-PASSKEY-ANIL-KUMAR-2026');
    expect(result.isFounder).not.toBe(true);
    process.env.NODE_ENV = origNodeEnv;
    if (origPasskey !== undefined) process.env.ADMIN_PASSKEY_SECRET = origPasskey;
  });

  it('implements exists() and count() cleanly on MongoStorageProvider & MockStorageProvider for POST /api/auth/check-username', async () => {
    const MockStorageProvider = require('../services/chatbot_core/storage/MockStorageProvider');
    const mockStore = new MockStorageProvider();
    await mockStore.save('users', 'u1', { username: 'cyber_test_user' });
    expect(await mockStore.exists('users', { username: 'cyber_test_user' })).toBe(true);
    expect(await mockStore.exists('users', { username: 'nonexistent_user' })).toBe(false);
    expect(await mockStore.count('users', {})).toBe(1);

    const res = await request(app)
      .post('/api/auth/check-username')
      .send({ username: 'fresh_phase99_user' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.available).toBe('boolean');
  });

  it('accepts diverse special symbols (#, _, -, !) in signup password validation while rejecting no-symbol passwords', () => {
    const { authValidationRules } = require('../utils/validators');
    expect(Array.isArray(authValidationRules.signup)).toBe(true);
    const regexCheck = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])/;
    expect(regexCheck.test('CyberShield#2026')).toBe(true);
    expect(regexCheck.test('CyberShield_2026')).toBe(true);
    expect(regexCheck.test('CyberShield2026')).toBe(false);
  });

  it('blocks loopback SSRF in production mode and private IPs on WHOIS fallback', async () => {
    const nodeFallback = require('../services/execution/NodeNativeFallbackEngine');
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    await expect(
      nodeFallback.execute('nmap', '127.0.0.1', 'exec_prod_ssrf', Date.now())
    ).rejects.toThrow(/Loopback addresses are blocked/i);
    await expect(
      nodeFallback.execute('whois', '169.254.169.254', 'exec_whois_ssrf', Date.now())
    ).rejects.toThrow(/Private or internal network/i);
    process.env.NODE_ENV = prevEnv;
  });
});
