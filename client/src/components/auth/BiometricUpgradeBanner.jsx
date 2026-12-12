import React, { useEffect, useState } from 'react';
import { Fingerprint, ShieldCheck, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { detectPlatformBiometrics, enrollDevicePasskey } from '../../utils/biometricDevice';

export default function BiometricUpgradeBanner({ compact = false }) {
  const { user, updateUser } = useAuth();
  const [sensorAvailable, setSensorAvailable] = useState(false);
  const [deviceLabel, setDeviceLabel] = useState('Biometric Sensor');
  const [dismissed, setDismissed] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const userId = user?.id || user?._id || '';
  const dismissKey = userId ? `cybershield_bio_upgrade_dismissed_${userId}` : '';

  useEffect(() => {
    if (!user || user.biometricEnabled) return;
    try {
      if (dismissKey && window.sessionStorage?.getItem(dismissKey) === '1') {
        setDismissed(true);
        return;
      }
    } catch {}

    let active = true;
    detectPlatformBiometrics().then((info) => {
      if (!active) return;
      setSensorAvailable(Boolean(info.platformSensorAvailable));
      if (info.deviceLabel) setDeviceLabel(info.deviceLabel);
    });
    return () => {
      active = false;
    };
  }, [user, dismissKey]);

  if (!user || user.biometricEnabled || !sensorAvailable || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      if (dismissKey) window.sessionStorage?.setItem(dismissKey, '1');
    } catch {}
  };

  const handleUpgrade = async () => {
    setEnrolling(true);
    try {
      const res = await enrollDevicePasskey({ deviceName: deviceLabel });
      const count = Array.isArray(res?.passkeys) ? res.passkeys.length : 1;
      updateUser({ biometricEnabled: true, passkeyCount: count });
      toast.success(`${deviceLabel} attached! You can now sign in with 1-tap Fingerprint.`);
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        toast.error('Biometric prompt was cancelled or timed out.');
      } else {
        toast.error(err?.response?.data?.error || err?.message || 'Could not attach fingerprint passkey.');
      }
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div
      data-testid="biometric-upgrade-banner"
      className={`rounded-2xl border border-cyan-500/35 bg-gradient-to-r from-cyan-950/55 via-slate-900/90 to-emerald-950/45 backdrop-blur-xl ${
        compact ? 'p-3.5' : 'p-4'
      } flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_0_24px_rgba(0,212,255,0.12)]`}
    >
      <div className="flex items-start sm:items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0">
          <Fingerprint size={20} />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-display font-bold text-white tracking-wide">
              Upgrade Your Account: Add Fingerprint / Biometric Login
            </span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 font-mono text-[9px] font-bold text-emerald-300 uppercase">
              {deviceLabel} Detected
            </span>
          </div>
          <p className="text-[11px] font-mono text-slate-300 mt-0.5">
            Your existing account does not have a biometric sensor linked yet. Attach your fingerprint once for instant passwordless sign-in.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        <button
          type="button"
          onClick={handleUpgrade}
          disabled={enrolling}
          data-testid="biometric-upgrade-cta"
          className="px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
        >
          {enrolling ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
          <span>{enrolling ? 'Verifying...' : 'Attach Fingerprint'}</span>
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          data-testid="biometric-upgrade-skip"
          className="px-2.5 py-2 rounded-xl border border-white/10 text-[10px] font-mono text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          Skip
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss biometric upgrade prompt"
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
