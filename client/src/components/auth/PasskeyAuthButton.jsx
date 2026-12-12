import React, { useState } from 'react';
import { startAuthentication } from '@simplewebauthn/browser';
import { Fingerprint, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function PasskeyAuthButton({
  scope = 'user',
  identity = '',
  label = 'Continue with Fingerprint / Passkey',
  variant = 'user',
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);

  const handlePasskeyLogin = async () => {
    if (typeof window === 'undefined' || !window.PublicKeyCredential) {
      toast.error('WebAuthn / Biometric Passkeys are not supported on this browser or device.');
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
        const msg =
          err?.response?.data?.error ||
          err?.message ||
          'Passkey sign-in failed. Make sure your fingerprint/passkey is registered in Settings.';
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = variant === 'admin' || scope === 'admin';

  return (
    <button
      type="button"
      onClick={handlePasskeyLogin}
      disabled={loading}
      data-testid={isAdmin ? 'admin-passkey-btn' : 'user-passkey-btn'}
      className={`w-full py-2.5 px-4 rounded-xl font-mono text-xs font-bold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 border ${
        isAdmin
          ? 'bg-red-500/10 hover:bg-red-500/20 border-red-500/35 text-red-200 hover:border-red-400/60'
          : 'bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/35 text-cyan-200 hover:border-cyan-400/60'
      }`}
    >
      {loading ? (
        <Loader2 size={15} className="animate-spin shrink-0" />
      ) : (
        <Fingerprint size={15} className={isAdmin ? 'text-red-400 shrink-0' : 'text-cyan-400 shrink-0'} />
      )}
      <span>{loading ? 'Verifying Biometric...' : label}</span>
    </button>
  );
}
