import React, { useEffect, useState } from 'react';
import { startAuthentication } from '@simplewebauthn/browser';
import { Fingerprint, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { detectPlatformBiometrics } from '../../utils/biometricDevice';
import { getFriendlyAuthError } from '../../utils/authError';

export default function PasskeyAuthButton({
  scope = 'user',
  identity = '',
  label = 'Continue with Fingerprint / Passkey',
  variant = 'user',
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState({
    checked: false,
    platformSensorAvailable: true,
    deviceLabel: 'Biometric Sensor',
  });
  const [accountStatus, setAccountStatus] = useState({
    checking: false,
    accountChecked: false,
    biometricEnabled: true,
  });

  useEffect(() => {
    let active = true;
    detectPlatformBiometrics().then((info) => {
      if (!active) return;
      setDeviceInfo({
        checked: true,
        platformSensorAvailable: Boolean(info.platformSensorAvailable),
        deviceLabel: info.deviceLabel || 'Biometric Sensor',
      });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const trimmed = (identity || '').trim();
    if (!trimmed) {
      setAccountStatus({ checking: false, accountChecked: false, biometricEnabled: true });
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setAccountStatus((prev) => ({ ...prev, checking: true }));
      try {
        const res = await api.post('/auth/webauthn/check-status', {
          identity: trimmed,
          scope,
        });
        if (!active) return;
        setAccountStatus({
          checking: false,
          accountChecked: true,
          biometricEnabled: Boolean(res.data?.biometricEnabled),
        });
      } catch {
        if (!active) return;
        setAccountStatus({ checking: false, accountChecked: false, biometricEnabled: true });
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [identity, scope]);

  const noHardwareSensor = deviceInfo.checked && !deviceInfo.platformSensorAvailable;
  const notEnrolledOnAccount = accountStatus.accountChecked && !accountStatus.biometricEnabled;
  const isDisabled = loading || noHardwareSensor || notEnrolledOnAccount;

  const handlePasskeyLogin = async () => {
    if (noHardwareSensor || typeof window === 'undefined' || !window.PublicKeyCredential) {
      toast.error('No built-in fingerprint/biometric sensor detected on this device. Please use Google, Password, or CyberPass™.');
      return;
    }

    if (notEnrolledOnAccount) {
      toast.error('Fingerprint is not enabled for this account yet. Sign in with Password, Google, or CyberPass™ first to upgrade.');
      return;
    }

    setLoading(true);
    try {
      const optionsRes = await api.post('/auth/webauthn/login/options', {
        identity: identity?.trim() || undefined,
        scope,
      });

      const { options, challengeToken } = optionsRes.data || {};
      if (!options || !challengeToken) {
        throw new Error('Failed to obtain WebAuthn challenge from server.');
      }

      const assertionResponse = await startAuthentication({ optionsJSON: options });

      const verifyRes = await api.post('/auth/webauthn/login/verify', {
        challengeToken,
        response: assertionResponse,
        scope,
      });

      if (verifyRes.data?.success && verifyRes.data?.user) {
        onSuccess?.(verifyRes.data);
      } else {
        throw new Error(verifyRes.data?.error || 'Passkey verification failed');
      }
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        toast.error('Biometric prompt was cancelled or timed out.');
      } else {
        const msg = getFriendlyAuthError(
          err,
          'Fingerprint sign-in unavailable for this account. Sign in with Password, Google, or CyberPass™ to add it.'
        );
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = variant === 'admin' || scope === 'admin';

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={handlePasskeyLogin}
        disabled={isDisabled}
        data-testid={isAdmin ? 'admin-passkey-btn' : 'user-passkey-btn'}
        className={`w-full py-2.5 px-4 rounded-xl font-mono text-xs font-bold tracking-wide transition-all flex items-center justify-center gap-2 border ${
          isDisabled
            ? 'bg-white/[0.03] border-white/10 text-slate-400 cursor-not-allowed opacity-70'
            : isAdmin
              ? 'bg-red-500/10 hover:bg-red-500/20 border-red-500/35 text-red-200 hover:border-red-400/60 cursor-pointer'
              : 'bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/35 text-cyan-200 hover:border-cyan-400/60 cursor-pointer'
        }`}
      >
        {loading ? (
          <Loader2 size={15} className="animate-spin shrink-0" />
        ) : (
          <Fingerprint
            size={15}
            className={
              isDisabled
                ? 'text-slate-500 shrink-0'
                : isAdmin
                  ? 'text-red-400 shrink-0'
                  : 'text-cyan-400 shrink-0'
            }
          />
        )}
        <span>{loading ? 'Verifying Biometric...' : label}</span>
      </button>

      {noHardwareSensor && (
        <p data-testid="passkey-no-sensor-note" className="text-[10px] font-mono text-slate-400 text-center">
          No hardware fingerprint sensor on this device — use Password, Google, or CyberPass™.
        </p>
      )}

      {!noHardwareSensor && notEnrolledOnAccount && (
        <p data-testid="passkey-not-enrolled-note" className="text-[10px] font-mono text-amber-300/90 text-center">
          Fingerprint was not added on this account. Sign in with Password, Google, or CyberPass™ to upgrade it.
        </p>
      )}
    </div>
  );
}
