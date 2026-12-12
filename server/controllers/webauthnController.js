const webAuthnService = require('../services/auth/WebAuthnService');
const { getAuthCookieOptions } = require('../utils/jwt');

class WebAuthnController {
  listPasskeys = async (req, res) => {
    try {
      const userId = req.user?.id || req.user?._id;
      const passkeys = await webAuthnService.listUserPasskeys(userId);
      res.json({ success: true, passkeys });
    } catch (err) {
      res.status(err.status || 500).json({ success: false, error: err.message });
    }
  };

  getRegistrationOptions = async (req, res) => {
    try {
      const userId = req.user?.id || req.user?._id;
      const payload = await webAuthnService.createRegistrationOptions(userId, req);
      res.json({ success: true, ...payload });
    } catch (err) {
      res.status(err.status || 400).json({ success: false, error: err.message });
    }
  };

  verifyRegistration = async (req, res) => {
    try {
      const userId = req.user?.id || req.user?._id;
      const { challengeToken, response, deviceName } = req.body || {};
      const passkeys = await webAuthnService.verifyAndSaveRegistration(
        userId,
        { challengeToken, response, deviceName },
        req
      );
      res.status(201).json({
        success: true,
        message: 'Biometric passkey registered and verified cryptographically.',
        passkeys,
      });
    } catch (err) {
      res.status(err.status || 400).json({ success: false, error: err.message });
    }
  };

  deletePasskey = async (req, res) => {
    try {
      const userId = req.user?.id || req.user?._id;
      const { credentialId } = req.params;
      const passkeys = await webAuthnService.deletePasskey(userId, decodeURIComponent(credentialId), req);
      res.json({ success: true, message: 'Biometric passkey removed.', passkeys });
    } catch (err) {
      res.status(err.status || 400).json({ success: false, error: err.message });
    }
  };

  checkStatus = async (req, res) => {
    try {
      const { identity, scope } = req.body || {};
      const status = await webAuthnService.checkBiometricEnrollment({ identity, scope });
      res.json({ success: true, ...status });
    } catch (err) {
      res.status(err.status || 400).json({ success: false, error: err.message });
    }
  };

  getLoginOptions = async (req, res) => {
    try {
      const { identity, scope } = req.body || {};
      const payload = await webAuthnService.createAuthenticationOptions({ identity, scope }, req);
      res.json({ success: true, ...payload });
    } catch (err) {
      res.status(err.status || 400).json({
        success: false,
        error: err.message,
        ...(err.code ? { code: err.code } : {}),
      });
    }
  };

  verifyLogin = async (req, res) => {
    try {
      const { challengeToken, response, scope } = req.body || {};
      const result = await webAuthnService.verifyAuthentication(
        { challengeToken, response, scope },
        req
      );

      res.cookie('token', result.accessToken, getAuthCookieOptions(req, 15 * 60 * 1000, '/'));
      res.cookie('refreshToken', result.refreshToken, getAuthCookieOptions(req, 7 * 24 * 60 * 60 * 1000, '/api/auth/refresh'));

      res.json({
        success: true,
        message: 'Authenticated via Hardware Biometric Passkey',
        user: result.user,
        token: result.accessToken,
        refreshToken: result.refreshToken,
        role: result.role,
        redirectTo: result.redirectTo,
      });
    } catch (err) {
      res.status(err.status || 401).json({
        success: false,
        error: err.message,
        code: 'WEBAUTHN_AUTH_FAILED',
      });
    }
  };
}

module.exports = new WebAuthnController();
