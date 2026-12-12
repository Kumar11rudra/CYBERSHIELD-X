import { startRegistration } from '@simplewebauthn/browser';
import api from '../services/api';

/**
 * Derive a human-friendly hardware device label from userAgent without
 * claiming sensitive hardware serials or tracking identifiers.
 */
export function inferBiometricDeviceLabel() {
  if (typeof navigator === 'undefined') return 'Biometric Passkey';
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'Apple Face ID / Touch ID';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac Touch ID';
  if (/Android/i.test(ua)) return 'Android Fingerprint';
  if (/Windows/i.test(ua)) return 'Windows Hello';
  return 'Hardware Biometric Sensor';
}

/**
 * Detect whether the current browser + device exposes a real built-in
 * user-verifying biometric / platform authenticator sensor.
 */
export async function detectPlatformBiometrics() {
  if (typeof window === 'undefined' || !window.PublicKeyCredential) {
    return {
      supported: false,
      platformSensorAvailable: false,
      deviceLabel: 'Unavailable',
    };
  }

  let platformSensorAvailable = false;
  try {
    if (typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      platformSensorAvailable = Boolean(
        await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
      );
    }
  } catch {
    platformSensorAvailable = false;
  }

  return {
    supported: true,
    platformSensorAvailable,
    deviceLabel: inferBiometricDeviceLabel(),
  };
}

/**
 * Perform full server-challenged WebAuthn passkey registration for the
 * currently authenticated operator or admin.
 */
export async function enrollDevicePasskey({ deviceName } = {}) {
  const detection = await detectPlatformBiometrics();
  if (!detection.supported) {
    throw new Error('WebAuthn / Biometric Passkeys are not supported on this browser.');
  }

  const optRes = await api.post('/auth/webauthn/register/options');
  const { options, challengeToken } = optRes.data || {};
  if (!options || !challengeToken) {
    throw new Error('Failed to generate biometric registration challenge from server.');
  }

  const registrationResponse = await startRegistration({ optionsJSON: options });
  const verifyRes = await api.post('/auth/webauthn/register/verify', {
    challengeToken,
    response: registrationResponse,
    deviceName: (deviceName && deviceName.trim()) || detection.deviceLabel,
  });

  if (!verifyRes.data?.success) {
    throw new Error(verifyRes.data?.error || 'Biometric registration verification failed.');
  }

  return verifyRes.data;
}
