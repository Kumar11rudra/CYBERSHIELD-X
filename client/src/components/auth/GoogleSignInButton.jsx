import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';

let gsiScriptPromise = null;

function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window unavailable'));
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In script')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Sign-In script'));
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

/**
 * Continue with Google button backed by official Google Identity Services (OIDC ID Token)
 * verified server-side via google-auth-library on POST /api/auth/google.
 */
export default function GoogleSignInButton({
  label = 'Continue with Google',
  onSuccess,
  disabled = false,
  className = '',
}) {
  const wrapperRef = useRef(null);
  const containerRef = useRef(null);
  const [gsiReady, setGsiReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [clientId, setClientId] = useState(() => (process.env.REACT_APP_GOOGLE_CLIENT_ID || '').trim());

  // Resolve public Google Client ID from backend runtime config if not baked into build env
  useEffect(() => {
    if (clientId) return undefined;
    let cancelled = false;
    api
      .get('/auth/google/config')
      .then((res) => {
        const fetchedId = res?.data?.clientId;
        if (!cancelled && typeof fetchedId === 'string' && fetchedId.trim()) {
          setClientId(fetchedId.trim());
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  useEffect(() => {
    if (!clientId || !containerRef.current) return undefined;
    let cancelled = false;

    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id || !containerRef.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response?.credential) {
              toast.error('Google authentication did not return a valid credential.');
              return;
            }
            setSubmitting(true);
            try {
              const res = await api.post('/auth/google', { credential: response.credential });
              onSuccess?.(res.data);
            } catch (err) {
              toast.error(err.response?.data?.error || 'Google Sign-In failed.');
            } finally {
              setSubmitting(false);
            }
          },
        });
        const parentWidth = wrapperRef.current?.offsetWidth || 360;
        const targetWidth = Math.min(Math.max(parentWidth, 260), 400);
        containerRef.current.innerHTML = '';
        // Rectangular shape prevents white corners inside Google's cross-origin iframe on dark surfaces
        window.google.accounts.id.renderButton(containerRef.current, {
          theme: 'filled_black',
          size: 'large',
          shape: 'rectangular',
          width: targetWidth,
          text: 'continue_with',
          logo_alignment: 'left',
        });
        setGsiReady(true);
      })
      .catch(() => {
        if (!cancelled) setGsiReady(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, onSuccess]);

  const handleFallbackClick = () => {
    if (disabled || submitting) return;
    if (!clientId) {
      toast('Google Sign-In is not enabled yet on this server. Please sign in with Credentials or CyberPass™.', {
        icon: '🔐',
      });
      return;
    }
    window.google?.accounts?.id?.prompt?.();
  };

  return (
    <div ref={wrapperRef} className={`w-full ${className}`} data-testid="google-signin-wrapper">
      {clientId && (
        <div
          className={`w-full rounded-xl overflow-hidden border border-white/15 bg-[#131314] flex items-center justify-center ${
            gsiReady ? '' : 'hidden'
          }`}
        >
          <div ref={containerRef} className="flex items-center justify-center w-full" />
        </div>
      )}
      {(!clientId || !gsiReady) && (
        <button
          type="button"
          onClick={handleFallbackClick}
          disabled={disabled || submitting}
          data-testid="google-signin-button"
          className="w-full py-2.5 px-4 rounded-xl bg-[#131314] hover:bg-[#1f2023] border border-white/15 hover:border-cyan-400/50 text-slate-100 font-mono text-xs font-semibold flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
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
