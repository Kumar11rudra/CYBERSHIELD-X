const crypto = require('crypto');
const { escapeRegex, getMobileHashCandidates } = require('../utils/identityLookup');
const AuthService = require('../services/auth/AuthService');
const AuthController = require('../controllers/authController');
const User = require('../models/User');
const webAuthnService = require('../services/auth/WebAuthnService');

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

describe('Auth Credential Fixes (v64.4.1)', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('escapeRegex escapes regex metacharacters safely', () => {
    expect(escapeRegex('user.*+?^${}()|[]\\')).toBe('user\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\');
  });

  test('getMobileHashCandidates covers 10-digit, +91/91, and leading-0 mobile variants', () => {
    const raw10 = sha256('9876543210');
    const with91 = sha256('919876543210');
    const with0 = sha256('09876543210');

    expect(getMobileHashCandidates('9876543210')).toEqual(expect.arrayContaining([raw10, with91]));
    expect(getMobileHashCandidates('919876543210')).toEqual(expect.arrayContaining([with91, raw10]));
    expect(getMobileHashCandidates('09876543210')).toEqual(expect.arrayContaining([with0, raw10, with91]));
    expect(getMobileHashCandidates('12345')).toEqual([]);
  });

  test('AuthService._findUserByIdentity resolves legacy uppercase username regardless of input case', async () => {
    const storedUser = { id: 'u1', username: 'ANIL2000', email: 'anil@example.com' };
    const findOne = jest.fn(async (query) => {
      if (query.username instanceof RegExp && query.username.test(storedUser.username)) {
        return storedUser;
      }
      return null;
    });

    const service = new AuthService({
      userRepo: { findOne },
      eventPublisher: { publish: jest.fn() },
    });

    expect(await service._findUserByIdentity('anil2000')).toEqual(storedUser);
    expect(await service._findUserByIdentity('ANIL2000')).toEqual(storedUser);
    expect(findOne).toHaveBeenCalledWith(
      expect.objectContaining({ username: expect.any(RegExp) })
    );
  });

  test('AuthService._findUserByIdentity matches encrypted +91 mobile account when logging in with 10 digits', async () => {
    const storedHash = sha256('919876543210');
    const storedUser = { id: 'u2', username: 'operator_mobile', mobileHash: storedHash };
    const findOne = jest.fn(async (query) => {
      if (query.mobileHash === storedHash) return storedUser;
      return null;
    });

    const service = new AuthService({
      userRepo: { findOne },
      eventPublisher: { publish: jest.fn() },
    });

    expect(await service._findUserByIdentity('9876543210')).toEqual(storedUser);
    expect(await service._findUserByIdentity('+91 98765-43210')).toEqual(storedUser);
  });

  test('WebAuthnService checkBiometricEnrollment queries case-insensitive username and mobileHash candidates', async () => {
    const selectMock = jest.fn().mockResolvedValue({
      _id: 'u3',
      isBanned: false,
      webAuthnCredentials: [{ credentialID: 'cred-1' }],
    });
    const findOneSpy = jest.spyOn(User, 'findOne').mockReturnValue({ select: selectMock });

    const res = await webAuthnService.checkBiometricEnrollment({ identity: '9876543210' });
    expect(res).toEqual({ biometricEnabled: true, accountChecked: true });

    const passedQuery = findOneSpy.mock.calls[0][0];
    expect(passedQuery.$or).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ username: expect.any(RegExp) }),
        { mobileHash: sha256('9876543210') },
        { mobileHash: sha256('919876543210') },
      ])
    );
  });

  test('AuthController.login and adminLogin return 429 AUTH_RATE_LIMITED on temporary lockout', async () => {
    const makeRes = () => {
      const res = {};
      res.status = jest.fn().mockReturnValue(res);
      res.json = jest.fn().mockReturnValue(res);
      res.cookie = jest.fn().mockReturnValue(res);
      return res;
    };

    const controller = new AuthController({
      authService: {
        login: jest.fn().mockRejectedValue(
          new Error('Too many failed login attempts. Account is temporarily locked for 15 minutes.')
        ),
      },
      roleService: {},
    });

    const req = { body: { identity: 'anil2000', password: 'Password1!' }, ip: '1.2.3.4', get: () => 'jest' };
    const loginRes = makeRes();
    await controller.login(req, loginRes);
    expect(loginRes.status).toHaveBeenCalledWith(429);
    expect(loginRes.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, code: 'AUTH_RATE_LIMITED' })
    );

    const adminRes = makeRes();
    await controller.adminLogin(req, adminRes);
    expect(adminRes.status).toHaveBeenCalledWith(429);
    expect(adminRes.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, code: 'AUTH_RATE_LIMITED' })
    );
  });
});
