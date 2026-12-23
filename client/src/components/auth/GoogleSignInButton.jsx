import React, { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { getFriendlyAuthError, NETWORK_UNREACHABLE_MESSAGE } from '../../utils/authError';

let gsiScriptPromise = null;

function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window unavailable'));
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const waitForGoogleGlobal = (attemptsLeft = 30) => {
      if (window.google?.accounts?.id) {
        resolve();
        return;
      }
      if (attemptsLeft <= 0) {
        gsiScriptPromise = null;
        reject(new Error('Google Sign-In library unavailable'));
        return;
      }
      setTimeout(() => waitForGoogleGlobal(attemptsLeft - 1), 100);
    };

    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      if (window.google?.accounts?.id) {
        resolve();
      } else {
        existing.addEventListener('load', () => waitForGoogleGlobal());
        existing.addEventListener('error', () => {
          gsiScriptPromise = null;
          reject(new Error('Failed to load Google Sign-In script'));
        });
        waitForGoogleGlobal();
      }
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => waitForGoogleGlobal();
    script.onerror = () => {
      gsiScriptPromise = null;
      reject(new Error('Failed to load Google Sign-In script'));
    };
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

/**
 * Continue with Google button & popup backed by official Google Identity Services (OIDC ID Token)
 * verified server-side via google-auth-library on POST /api/auth/google.
 */
export default function GoogleSignInButton({
  label = 'Continue with Google',
  contextMode = 'signin', // 'signin' | 'signup'
  onSuccess,
  disabled = false,
  className = '',
}) {
  const wrapperRef = useRef(null);
  const containerRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  const lastRenderedWidthRef = useRef(0);

  const [gsiReady, setGsiReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [clientId, setClientId] = useState(() => (process.env.REACT_APP_GOOGLE_CLIENT_ID || '').trim());
  const [configStatus, setConfigStatus] = useState(() =>
    (process.env.REACT_APP_GOOGLE_CLIENT_ID || '').trim() ? 'ready' : 'loading'
  );

  // Always keep latest callback without tearing down & re-rendering the GSI iframe on typing
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  const fetchGoogleConfig = useCallback(async () => {
    const res = await api.get('/auth/google/config');
    const enabled = res?.data?.enabled;
    const fetchedId = res?.data?.clientId;
    if (typeof fetchedId === 'string' && fetchedId.trim()) {
      const clean = fetchedId.trim();
      setClientId(clean);
      setConfigStatus('ready');
      return { status: 'ready', clientId: clean };
    }
    if (enabled === false) {
      setConfigStatus('disabled');
      return { status: 'disabled', clientId: '' };
    }
    setConfigStatus('unreachable');
    return { status: 'unreachable', clientId: '' };
  }, []);

  // Resolve public Google Client ID from backend runtime config with automatic backoff retry
  useEffect(() => {
    if (clientId) {
      setConfigStatus('ready');
      return undefined;
    }

    let cancelled = false;
    let retryTimer = null;
    const retryDelays = [1500, 3000, 6000];

    const loadWithRetry = async (attempt = 0) => {
      if (cancelled) return;
      if (attempt === 0) setConfigStatus('loading');
      try {
        const result = await fetchGoogleConfig();
        if (cancelled) return;
        if (result.status === 'ready' || result.status === 'disabled') return;
      } catch {
        if (cancelled) return;
        setConfigStatus('unreachable');
      }

      if (attempt < retryDelays.length && !cancelled) {
        retryTimer = setTimeout(() => loadWithRetry(attempt + 1), retryDelays[attempt]);
      }
    };

    loadWithRetry(0);
    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [clientId, fetchGoogleConfig]);

  useEffect(() => {
    if (!clientId || !containerRef.current) return undefined;
    let cancelled = false;
    let resizeObserver = null;

    const renderGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !containerRef.current) return;
      const measured = wrapperRef.current?.offsetWidth || 360;
      const targetWidth = Math.min(Math.max(Math.floor(measured), 260), 400);

      if (Math.abs(lastRenderedWidthRef.current - targetWidth) < 8 && containerRef.current.childElementCount > 0) {
        return;
      }

      lastRenderedWidthRef.current = targetWidth;
      containerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'filled_black',
        size: 'large',
        shape: 'rectangular',
        width: targetWidth,
        text: contextMode === 'signup' ? 'signup_with' : 'continue_with',
        logo_alignment: 'center',
      });
      setGsiReady(true);
    };

    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id || !containerRef.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          ux_mode: 'popup',
          context: contextMode === 'signup' ? 'signup' : 'signin',
          itp_support: true,
          cancel_on_tap_outside: true,
          callback: async (response) => {
            if (!response?.credential) {
              toast.error('Google authentication did not return a valid credential.');
              return;
            }
            setSubmitting(true);
            try {
              const res = await api.post('/auth/google', { credential: response.credential });
              await onSuccessRef.current?.(res.data);
            } catch (err) {
              toast.error(getFriendlyAuthError(err, 'Google Sign-In failed.'));
            } finally {
              setSubmitting(false);
            }
          },
        });

        renderGoogleButton();

        if (typeof ResizeObserver !== 'undefined' && wrapperRef.current) {
          resizeObserver = new ResizeObserver(() => {
            renderGoogleButton();
          });
          resizeObserver.observe(wrapperRef.current);
        }
      })
      .catch(() => {
        if (!cancelled) setGsiReady(false);
      });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
    };
  }, [clientId, contextMode]);

  const handleFallbackClick = async () => {
    if (disabled || submitting) return;
    if (!clientId) {
      if (configStatus === 'disabled') {
        toast('Google Sign-In is not configured yet on this server. Please use Password, Biometrics, or CyberPass™.', {
          icon: '🔐',
        });
        return;
      }

      setSubmitting(true);
      try {
        const result = await fetchGoogleConfig();
        if (result.status === 'disabled') {
          toast('Google Sign-In is not configured yet on this server. Please use Password, Biometrics, or CyberPass™.', {
            icon: '🔐',
          });
        } else if (result.status === 'ready') {
          toast.success('Google Sign-In connected. Tap Continue with Google again.');
        } else {
          toast.error(NETWORK_UNREACHABLE_MESSAGE);
        }
      } catch {
        setConfigStatus('unreachable');
        toast.error(NETWORK_UNREACHABLE_MESSAGE);
      } finally {
        setSubmitting(false);
      }
      return;
    }
    if (window.google?.accounts?.id?.prompt) {
      window.google.accounts.id.prompt((notification) => {
        if (notification?.isNotDisplayed?.() || notification?.isSkippedMoment?.()) {
          toast('Google popup was blocked or dismissed by the browser. Allow popups for cybershieldx.in or use Password/Passkey.', {
            icon: 'ℹ️',
          });
        }
      });
    } else {
      toast.error('Google Sign-In script could not be loaded (check ad/tracker blocker).');
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={`w-full min-h-[42px] flex flex-col items-center justify-center relative ${className}`}
      data-testid="google-signin-wrapper"
    >
      {clientId && (
        <div
          style={{ colorScheme: 'dark' }}
          className={`inline-flex items-center justify-center rounded-xl overflow-hidden border border-white/15 bg-[#131314] shadow-sm transition-opacity ${
            gsiReady ? 'opacity-100' : 'opacity-0 pointer-events-none absolute'
          } ${submitting ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <div ref={containerRef} className="flex items-center justify-center min-h-[40px]" />
        </div>
      )}

      {submitting && (
        <div className="mt-1.5 font-mono text-[10px] text-cyan-300 animate-pulse">
          Verifying Google account clearance...
        </div>
      )}

      {(!clientId || !gsiReady) && (
        <button
          type="button"
          onClick={handleFallbackClick}
          disabled={disabled || submitting}
          data-testid="google-signin-button"
          className="w-full max-w-[400px] min-h-[42px] py-2.5 px-4 rounded-xl bg-[#131314] hover:bg-[#1f2023] border border-white/15 hover:border-cyan-400/50 text-slate-100 font-mono text-xs font-semibold flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
            />
            <path fill="#34A853" d="M3.6 7.4l3.2 2.3C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.4z" />
            <path fill="#FBBC05" d="M12 21.5c2.5 0 4.6-.8 6.2-2.3l-2.9-2.4c-.8.6-1.9 1-3.3 1-2.5 0-4.7-1.7-5.5-4.1l-3.2 2.5C4.8 19.3 8.1 21.5 12 21.5z" />
            <path fill="#4285F4" d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2.2 3l2.9 2.4c1.7-1.6 2.9-4.1 2.9-7.7z" />
          </svg>
          <span>{submitting ? 'Connecting Google...' : label}</span>
        </button>
      )}
    </div>
  );
}
