import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  KeyRound,
  Lock,
  UserCheck,
  Eye,
  EyeOff,
  Mail,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Fingerprint,
} from 'lucide-react';
import api from '../services/api';
import BrandLogo from '../components/common/BrandLogo';
import CyberPassScanner from '../components/auth/CyberPassScanner';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';
import PasskeyAuthButton from '../components/auth/PasskeyAuthButton';
import AuthShowcasePanel from '../components/auth/AuthShowcasePanel';
import { getFriendlyAuthError, isNetworkOrTimeoutError } from '../utils/authError';

const TAB_IDS = {
  SIGNIN: 'signin',
  CYBERPASS: 'cyberpass',
  ADMIN: 'admin',
};

function resolveInitialTab(searchParams) {
  const tab = (searchParams.get('tab') || '').toLowerCase();
  const mode = (searchParams.get('mode') || '').toLowerCase();
  if (tab === TAB_IDS.ADMIN) return TAB_IDS.ADMIN;
  if (tab === TAB_IDS.CYBERPASS || mode === TAB_IDS.CYBERPASS) return TAB_IDS.CYBERPASS;
  return TAB_IDS.SIGNIN;
}

export default function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = resolveInitialTab(searchParams);

  // Standard Operator Sign-In State
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('creds');
  const [otp, setOtp] = useState('');
  const [otpLoad, setOtpLoad] = useState(false);

  // CyberPass State
  const [isAuthenticatingPasskey, setIsAuthenticatingPasskey] = useState(false);

  // Admin Portal State (Merged onto Sign-In page)
  const [adminMode, setAdminMode] = useState('credentials'); // 'credentials' | 'passkey' | 'setup'
  const [adminIdentity, setAdminIdentity] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPw, setShowAdminPw] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);

  // First-Time Founder Setup State
  const [setupUsername, setSetupUsername] = useState('anil-kumar');
  const [setupEmail, setSetupEmail] = useState('admin@cybershieldx.in');
  const [setupFullName, setSetupFullName] = useState('Anil Kumar');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [setupPasskey, setSetupPasskey] = useState('');
  const [setupLoading, setSetupLoading] = useState(false);

  const { user, login, adminLogin, cyberPassLogin, acceptGoogleSession, acceptPasskeySession, founderSetup } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const returnTo = searchParams.get('returnTo');
  const isExpired = searchParams.get('expired') === '1';

  const getSafeReturnUrl = (url) => {
    if (!url) return '/dashboard';
    if (url.startsWith('/') && !url.startsWith('//')) return url;
    return '/dashboard';
  };

  useEffect(() => {
    if (isExpired) {
      toast.error('Your session has expired. Please sign in again.', { id: 'session-expired' });
    }
  }, [isExpired]);

  useEffect(() => {
    if (activeTab === TAB_IDS.ADMIN && user?.role === 'admin') {
      navigate('/nexus-admin/dashboard', { replace: true });
    }
  }, [activeTab, user, navigate]);

  const switchTab = (nextTab) => {
    setStep('creds');
    const nextParams = new URLSearchParams(searchParams);
    if (nextTab === TAB_IDS.SIGNIN) {
      nextParams.delete('tab');
      nextParams.delete('mode');
    } else {
      nextParams.set('tab', nextTab);
      nextParams.delete('mode');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleExternalAuthSuccess = (authData, providerLabel, isAdminPortal = false) => {
    (isAdminPortal ? acceptPasskeySession : acceptGoogleSession)(authData);
    toast.success(`Signed in with ${providerLabel} as ${authData?.user?.fullName || authData?.user?.username || 'Operator'}`);
    const dest =
      authData?.user?.role === 'admin'
        ? '/nexus-admin/dashboard'
        : getSafeReturnUrl(returnTo);
    navigate(dest, { replace: true });
  };

  const handleGoogleSuccess = (authData) => handleExternalAuthSuccess(authData, 'Google');
  const handlePasskeySuccess = (authData, isAdminPortal = false) =>
    handleExternalAuthSuccess(authData, 'Fingerprint / Passkey', isAdminPortal);

  const handleCyberPassLogin = async (passkeyData, identityInput = null) => {
    setIsAuthenticatingPasskey(true);
    try {
      const res = await cyberPassLogin(passkeyData, identityInput);
      const { role, redirectTo } = res;
      if (role === 'admin') {
        toast.success('Founder Admin clearance granted.');
        navigate(redirectTo || '/nexus-admin/dashboard', { replace: true });
      } else {
        toast.success('CyberPass identity verified.');
        navigate(redirectTo || getSafeReturnUrl(returnTo), { replace: true });
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid or unrecognized CyberPass / TOTP code');
    } finally {
      setIsAuthenticatingPasskey(false);
    }
  };

  const doLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const signedInUser = await login(identity, password);
      toast.success(t('auth.validation.welcomeOperator') || 'Welcome, Operator.');
      if (signedInUser?.role === 'admin') {
        navigate('/nexus-admin/dashboard', { replace: true });
      } else {
        navigate(getSafeReturnUrl(returnTo), { replace: true });
      }
    } catch (err) {
      const d = err.response?.data;
      if (d?.otpRequired || d?.totpRequired) {
        toast(d?.otpRequired
          ? 'Enter the verification code sent to your registered contact.'
          : (t('auth.validation.authCodeRequired') || 'Authenticator code required.'));
        setStep('otp');
      } else {
        const errorMsg = isNetworkOrTimeoutError(err)
          ? getFriendlyAuthError(err)
          : d?.code === 'AUTH_ACCOUNT_DISABLED'
            ? 'Account is suspended or locked. Please contact support.'
            : d?.code === 'AUTH_RATE_LIMITED'
              ? d?.error || 'Too many login attempts. Please wait a few minutes before retrying.'
              : d?.error || t('auth.login.failed') || 'Invalid credentials.';
        toast.error(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const doOtp = async (e) => {
    e.preventDefault();
    if (!otp) return;
    setOtpLoad(true);
    try {
      await login(identity, password, otp);
      toast.success(t('auth.validation.verified') || 'Authentication verified.');
      navigate(getSafeReturnUrl(returnTo), { replace: true });
    } catch (err) {
      toast.error(getFriendlyAuthError(err, t('auth.validation.invalidOtp') || 'Invalid verification code.'));
    } finally {
      setOtpLoad(false);
    }
  };

  const handleAdminCredentialLogin = async (e) => {
    e.preventDefault();
    if (adminLoading) return;
    setAdminLoading(true);
    try {
      await adminLogin(adminIdentity, adminPassword);
      toast.success('Admin clearance verified.');
      navigate('/nexus-admin/dashboard', { replace: true });
    } catch (err) {
      toast.error(getFriendlyAuthError(err, 'Admin authentication failed.'));
    } finally {
      setAdminLoading(false);
    }
  };

  const handleFounderSetupSubmit = async (e) => {
    e.preventDefault();
    if (setupPassword.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSetupLoading(true);
    try {
      const res = await founderSetup({
        username: setupUsername,
        email: setupEmail,
        fullName: setupFullName,
        password: setupPassword,
        founderPasskey: setupPasskey || undefined,
      });
      toast.success('Founder Admin credentials initialized.');
      navigate(res.redirectTo || '/nexus-admin/dashboard', { replace: true });
    } catch (err) {
      toast.error(getFriendlyAuthError(err, 'Failed to initialize Founder Admin'));
    } finally {
      setSetupLoading(false);
    }
  };

  const isAdminTab = activeTab === TAB_IDS.ADMIN;

  return (
    <div className="flex min-h-[100dvh] bg-cyber-bg overflow-x-hidden relative">
      <div
        className={`absolute inset-0 pointer-events-none opacity-60 transition-colors duration-300 ${
          isAdminTab
            ? 'bg-[radial-gradient(ellipse_at_center,_rgba(239,68,68,0.12),_transparent_70%)]'
            : 'bg-[radial-gradient(ellipse_at_center,_rgba(0,255,136,0.1),_transparent_70%)]'
        }`}
      />

      <AuthShowcasePanel
        variant={isAdminTab ? 'crimson' : 'emerald'}
        badgeText={isAdminTab ? 'ADMIN PORTAL • ZERO-TRUST' : 'CYBERSHIELD X v64.4.2'}
        headingPrimary={isAdminTab ? 'COMMAND' : 'SECURE'}
        headingAccent={isAdminTab ? 'CONTROL' : 'ACCESS'}
        subtitle={
          isAdminTab
            ? 'Privileged Founder & SOC Administrator authentication portal with strict RBAC isolation.'
            : t('auth.login.desc') || 'Authenticate to enter the zero-trust cybersecurity operations workstation.'
        }
        footerLeftTitle={isAdminTab ? 'CLEARANCE: ADMIN ONLY' : 'NETWORK: SECURE'}
        footerLeftSub={isAdminTab ? 'Authenticated RBAC gateway' : 'Encrypted zero-trust session'}
      />

      {/* RIGHT HEMISPHERE: Unified Auth Card */}
      <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] relative z-10 bg-gradient-to-l from-black/80 to-transparent w-full overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-[460px] relative my-auto py-3"
        >
          {/* Mobile Header Logo */}
          <div className="text-center mb-4 lg:hidden">
            <div className="inline-flex justify-center mb-1.5 relative">
              <div
                className={`absolute inset-0 rounded-full blur-xl pointer-events-none ${
                  isAdminTab ? 'bg-red-500/25' : 'bg-emerald-400/20'
                }`}
              />
              <BrandLogo size={44} className="relative z-10" />
            </div>
            <div className="flex items-center justify-center gap-2">
              <h1 className="font-display text-base font-bold text-white tracking-widest">CYBERSHIELD X</h1>
              <span
                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                  isAdminTab
                    ? 'bg-red-500/10 text-red-400 border-red-500/30'
                    : 'bg-cyber-green/10 text-cyber-green border-cyber-green/30'
                }`}
              >
                v64.4.2
              </span>
            </div>
          </div>

          <div
            className={`bg-white/[0.03] backdrop-blur-2xl border p-4 sm:p-6 rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.65)] relative overflow-hidden transition-colors duration-300 ${
              isAdminTab ? 'border-red-500/25' : 'border-white/[0.1]'
            }`}
          >
            {/* Primary 3-Tab Switcher: Sign In | CyberPass™ | Admin Portal */}
            <div
              role="tablist"
              aria-label="Authentication Portal Mode"
              className="grid grid-cols-3 p-1 rounded-xl bg-black/75 border border-white/10 mb-5 gap-1 relative z-10"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === TAB_IDS.SIGNIN}
                data-testid="auth-tab-signin"
                onClick={() => switchTab(TAB_IDS.SIGNIN)}
                className={`py-2 px-2 rounded-lg font-mono text-[11px] font-bold tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === TAB_IDS.SIGNIN
                    ? 'bg-cyber-green text-slate-950 shadow-[0_0_12px_rgba(0,255,136,0.35)]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <KeyRound size={13} />
                <span>Sign In</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === TAB_IDS.CYBERPASS}
                data-testid="auth-tab-cyberpass"
                onClick={() => switchTab(TAB_IDS.CYBERPASS)}
                className={`py-2 px-2 rounded-lg font-mono text-[11px] font-bold tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === TAB_IDS.CYBERPASS
                    ? 'bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(0,212,255,0.35)]'
                    : 'text-slate-400 hover:text-cyan-200 hover:bg-white/[0.04]'
                }`}
              >
                <Fingerprint size={13} />
                <span>CyberPass™</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === TAB_IDS.ADMIN}
                data-testid="auth-tab-admin"
                onClick={() => switchTab(TAB_IDS.ADMIN)}
                className={`py-2 px-2 rounded-lg font-mono text-[11px] font-bold tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === TAB_IDS.ADMIN
                    ? 'bg-red-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                    : 'text-slate-400 hover:text-red-300 hover:bg-white/[0.04]'
                }`}
              >
                <Shield size={13} />
                <span>Admin Panel</span>
              </button>
            </div>

            {/* ── TAB 1: STANDARD USER SIGN-IN + CONTINUE WITH GOOGLE ── */}
            {activeTab === TAB_IDS.SIGNIN && (
              <AnimatePresence mode="wait">
                {step === 'creds' ? (
                  <motion.div
                    key="signin-creds"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="space-y-4 relative z-10"
                  >
                    <div>
                      <h2 className="font-display text-xl font-bold text-white tracking-wide">Welcome Back</h2>
                      <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                        Sign in to access 100+ security tools and CyberSOC workspaces
                      </p>
                    </div>

                    {/* Continue with Google & Account/Device-Aware Biometric Passkey */}
                    <div className="space-y-2.5">
                      <GoogleSignInButton label="Continue with Google" contextMode="signin" onSuccess={handleGoogleSuccess} />
                      <PasskeyAuthButton
                        scope="user"
                        identity={identity}
                        label="Sign In with Fingerprint / Passkey"
                        onSuccess={(data) => handlePasskeySuccess(data, false)}
                      />
                    </div>

                    <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500 uppercase">
                      <span className="h-px flex-1 bg-white/10" />
                      <span>Or Sign In With Credentials</span>
                      <span className="h-px flex-1 bg-white/10" />
                    </div>

                    <form onSubmit={doLogin} className="space-y-4">
                      <div>
                        <label className="block font-mono text-[10px] text-cyber-muted uppercase tracking-[0.18em] mb-1.5">
                          Username, Email, or Mobile Number
                        </label>
                        <div className="relative">
                          <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                          <input
                            type="text"
                            value={identity}
                            onChange={(e) => setIdentity(e.target.value)}
                            className="w-full bg-black/45 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white font-mono text-base sm:text-sm focus:outline-none focus:border-cyber-green focus:ring-1 focus:ring-cyber-green transition-all placeholder:text-white/30"
                            placeholder="username / email / +919876543210"
                            required
                            autoFocus
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block font-mono text-[10px] text-cyber-muted uppercase tracking-[0.18em]">
                            {t('auth.login.password') || 'Password'}
                          </label>
                          <Link
                            to="/forgot-password"
                            className="font-mono text-[10px] text-cyber-green hover:underline underline-offset-2"
                          >
                            {t('auth.login.forgotPassword') || 'Forgot Password?'}
                          </Link>
                        </div>
                        <div className="relative">
                          <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                          <input
                            type={showPw ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-black/45 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-white font-mono text-base sm:text-sm focus:outline-none focus:border-cyber-green focus:ring-1 focus:ring-cyber-green transition-all placeholder:text-white/20"
                            placeholder="••••••••••••"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPw(!showPw)}
                            aria-label={showPw ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                          >
                            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 rounded-xl bg-cyber-green hover:bg-emerald-400 text-slate-950 font-mono font-black tracking-[0.14em] uppercase text-xs shadow-[0_0_20px_rgba(0,255,136,0.28)] transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {loading ? (
                          <span>{t('auth.login.authenticating') || 'Authenticating...'}</span>
                        ) : (
                          <>
                            <span>{t('auth.login.loginButton') || 'Sign In & Enter'}</span>
                            <ArrowRight size={15} />
                          </>
                        )}
                      </button>
                    </form>

                    <div className="pt-3 border-t border-white/10 text-center">
                      <p className="font-mono text-[11px] text-cyber-muted">
                        {t('auth.login.dontHaveAccount') || "Don't have an operator account?"}{' '}
                        <Link
                          to={`/signup?returnTo=${encodeURIComponent(returnTo || '')}`}
                          className="text-cyber-green font-semibold hover:underline underline-offset-4"
                        >
                          Create Account →
                        </Link>
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="signin-otp"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="text-center relative z-10 space-y-4 py-2"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-cyber-green/10 border border-cyber-green/30 flex items-center justify-center mx-auto text-cyber-green">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <h2 className="font-display text-lg text-white tracking-wider font-bold uppercase">
                        {t('auth.login.twoFactorVerify') || 'Two-Factor Authentication'}
                      </h2>
                      <p className="font-mono text-xs text-cyber-muted mt-1">
                        Enter verification code for <strong className="text-cyber-green">{identity}</strong>
                      </p>
                    </div>

                    <form onSubmit={doOtp} className="space-y-4">
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 8))}
                        placeholder="• • • • • •"
                        autoFocus
                        required
                        className="w-full bg-black/45 border border-cyber-green/35 rounded-xl py-3.5 text-cyber-green font-mono text-2xl text-center tracking-[0.45em] focus:outline-none focus:border-cyber-green"
                      />
                      <button
                        type="submit"
                        disabled={otpLoad}
                        className="w-full py-3 rounded-xl bg-cyber-green text-slate-950 font-mono font-bold tracking-widest uppercase text-xs cursor-pointer disabled:opacity-50"
                      >
                        {otpLoad ? 'Verifying...' : 'Verify & Enter'}
                      </button>
                    </form>
                    <button
                      type="button"
                      onClick={() => {
                        setStep('creds');
                        setOtp('');
                      }}
                      className="font-mono text-[11px] text-cyber-muted hover:text-white uppercase tracking-wider cursor-pointer"
                    >
                      ← Back to Credentials
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            )}

            {/* ── TAB 2: UNIVERSAL CYBERPASS™ PORTAL ── */}
            {activeTab === TAB_IDS.CYBERPASS && (
              <div className="relative z-10 flex flex-col items-center space-y-4">
                <div className="text-center space-y-1">
                  <h3 className="font-display font-black text-sm uppercase tracking-widest text-cyan-400">
                    Universal CyberPass™ Clearance
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Scan passkey QR badge or paste cryptographic token / TOTP
                  </p>
                </div>

                <CyberPassScanner
                  onPasskeyDetected={handleCyberPassLogin}
                  isAuthenticating={isAuthenticatingPasskey}
                />

                <div className="pt-3 border-t border-white/10 text-center w-full">
                  <p className="font-mono text-[11px] text-slate-400">
                    Need a clearance badge?{' '}
                    <Link to="/signup" className="text-cyan-400 hover:underline">
                      Create Account & Get Badge →
                    </Link>
                  </p>
                </div>
              </div>
            )}

            {/* ── TAB 3: ADMIN PANEL PORTAL (Moved onto Sign-In Page) ── */}
            {activeTab === TAB_IDS.ADMIN && (
              <div className="relative z-10 space-y-4" data-testid="admin-portal-panel">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white uppercase tracking-wider">
                      Admin Command Portal
                    </h2>
                    <p className="font-mono text-[11px] text-red-300/80">
                      Zero-Trust privileged authentication
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 font-mono text-[10px] font-bold text-red-400 uppercase">
                    RBAC: ADMIN
                  </span>
                </div>

                {/* Sub-mode switcher inside Admin Portal */}
                <div className="grid grid-cols-3 gap-1.5 bg-black/55 p-1 rounded-xl border border-red-500/20 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setAdminMode('credentials')}
                    className={`py-1.5 px-2 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                      adminMode === 'credentials' ? 'bg-red-600 text-white' : 'text-red-300/70 hover:text-white'
                    }`}
                  >
                    <Lock size={11} />
                    <span>Password</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminMode('passkey')}
                    className={`py-1.5 px-2 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                      adminMode === 'passkey' ? 'bg-red-600 text-white' : 'text-red-300/70 hover:text-white'
                    }`}
                  >
                    <KeyRound size={11} />
                    <span>Passkey/2FA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminMode('setup')}
                    className={`py-1.5 px-2 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                      adminMode === 'setup' ? 'bg-red-600 text-white' : 'text-red-300/70 hover:text-white'
                    }`}
                  >
                    <Sparkles size={11} />
                    <span>Setup</span>
                  </button>
                </div>

                {adminMode === 'credentials' && (
                  <form onSubmit={handleAdminCredentialLogin} className="space-y-3.5">
                    <div>
                      <label className="block font-mono text-[10px] text-red-300/80 uppercase tracking-wider mb-1">
                        Admin Email or Username
                      </label>
                      <div className="relative">
                        <UserCheck size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-400/70 pointer-events-none" />
                        <input
                          type="text"
                          value={adminIdentity}
                          onChange={(e) => setAdminIdentity(e.target.value)}
                          placeholder="admin@cybershieldx.in"
                          required
                          className="w-full bg-black/50 border border-red-500/25 rounded-xl pl-9 pr-3 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-red-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-red-300/80 uppercase tracking-wider mb-1">
                        Admin Password
                      </label>
                      <div className="relative">
                        <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-400/70 pointer-events-none" />
                        <input
                          type={showAdminPw ? 'text' : 'password'}
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          placeholder="••••••••••••"
                          required
                          className="w-full bg-black/50 border border-red-500/25 rounded-xl pl-9 pr-9 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-red-400"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAdminPw(!showAdminPw)}
                          aria-label={showAdminPw ? 'Hide admin password' : 'Show admin password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-red-300/70 hover:text-white cursor-pointer"
                        >
                          {showAdminPw ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={adminLoading}
                      className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono font-bold uppercase tracking-widest text-xs transition-all cursor-pointer disabled:opacity-50"
                    >
                      {adminLoading ? 'Verifying Clearance...' : 'Authorize Admin Session →'}
                    </button>

                    <div className="flex items-center gap-2 text-[10px] font-mono text-red-300/60 uppercase pt-1">
                      <span className="h-px flex-1 bg-red-500/20" />
                      <span>Or Hardware Biometric</span>
                      <span className="h-px flex-1 bg-red-500/20" />
                    </div>

                    <PasskeyAuthButton
                      scope="admin"
                      identity={adminIdentity}
                      variant="admin"
                      label="Admin Fingerprint / Touch ID"
                      onSuccess={(data) => handlePasskeySuccess(data, true)}
                    />
                  </form>
                )}

                {adminMode === 'passkey' && (
                  <div className="space-y-3">
                    <PasskeyAuthButton
                      scope="admin"
                      identity={adminIdentity}
                      variant="admin"
                      label="Verify Admin Fingerprint / Hardware Key"
                      onSuccess={(data) => handlePasskeySuccess(data, true)}
                    />
                    <div className="flex items-center gap-2 text-[10px] font-mono text-red-300/60 uppercase">
                      <span className="h-px flex-1 bg-red-500/20" />
                      <span>Or CyberPass™ / Authenticator</span>
                      <span className="h-px flex-1 bg-red-500/20" />
                    </div>
                    <p className="text-[11px] font-mono text-slate-300 leading-relaxed">
                      Present an authorized Founder CyberPass badge or 6-digit RFC 6238 Authenticator code. Passkeys & secrets are attached strictly inside authenticated Security Settings.
                    </p>
                    <CyberPassScanner
                      onPasskeyDetected={handleCyberPassLogin}
                      isAuthenticating={isAuthenticatingPasskey}
                    />
                  </div>
                )}

                {adminMode === 'setup' && (
                  <form onSubmit={handleFounderSetupSubmit} className="space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block font-mono text-[9px] text-red-300/80 uppercase mb-1">Username</label>
                        <input
                          type="text"
                          value={setupUsername}
                          onChange={(e) => setSetupUsername(e.target.value)}
                          required
                          className="w-full bg-black/50 border border-red-500/25 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-red-400"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[9px] text-red-300/80 uppercase mb-1">Full Name</label>
                        <input
                          type="text"
                          value={setupFullName}
                          onChange={(e) => setSetupFullName(e.target.value)}
                          required
                          className="w-full bg-black/50 border border-red-500/25 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-red-400"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-mono text-[9px] text-red-300/80 uppercase mb-1">Admin Email</label>
                      <input
                        type="email"
                        value={setupEmail}
                        onChange={(e) => setSetupEmail(e.target.value)}
                        required
                        className="w-full bg-black/50 border border-red-500/25 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-red-400"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block font-mono text-[9px] text-red-300/80 uppercase mb-1">New Password</label>
                        <input
                          type="password"
                          value={setupPassword}
                          onChange={(e) => setSetupPassword(e.target.value)}
                          required
                          minLength={8}
                          className="w-full bg-black/50 border border-red-500/25 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-red-400"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[9px] text-red-300/80 uppercase mb-1">Confirm</label>
                        <input
                          type="password"
                          value={setupConfirmPassword}
                          onChange={(e) => setSetupConfirmPassword(e.target.value)}
                          required
                          className="w-full bg-black/50 border border-red-500/25 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-red-400"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-mono text-[9px] text-red-300/80 uppercase mb-1">
                        Founder Passkey Secret (Required if Admin exists)
                      </label>
                      <input
                        type="password"
                        value={setupPasskey}
                        onChange={(e) => setSetupPasskey(e.target.value)}
                        placeholder="Configured ADMIN_PASSKEY_SECRET"
                        className="w-full bg-black/50 border border-red-500/25 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-red-400"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={setupLoading}
                      className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono font-bold uppercase tracking-wider text-xs cursor-pointer disabled:opacity-50"
                    >
                      {setupLoading ? 'Initializing...' : 'Initialize Founder Account'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
