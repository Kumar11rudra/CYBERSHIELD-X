import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PublicPageShell from '../components/common/PublicPageShell';

const SECURITY_LAYERS = [
  {
    title: 'Zero-Log Scan Privacy',
    desc: 'Diagnostic requests focus strictly on the target indicator you submit without storing private credentials.',
    tag: 'Privacy',
    details: ['Ephemeral Runs', 'Minimal Retention', 'No Ad Tracking', 'Clean Session Hygiene'],
  },
  {
    title: 'Encryption in Transit & at Rest',
    desc: 'Sensitive account records and vault data are encrypted with AES-256 at rest and TLS in transit.',
    tag: 'Encryption',
    details: ['AES-256 Vault', 'Bcrypt Hashing', 'HTTPS / TLS', 'HttpOnly Cookies'],
  },
  {
    title: 'Firewall & Rate Protections',
    desc: 'Automated SSRF boundaries, IP perimeter blocking, origin validation, and API rate limiting protect every node.',
    tag: 'Perimeter',
    details: ['SSRF Guard', 'Origin CSRF Shield', 'IP Firewall', 'Rate Limiting'],
  },
  {
    title: 'Multi-Layer Authentication',
    desc: 'Supports FIDO2 WebAuthn biometric passkeys, Google Authenticator TOTP 2FA, and signed session revocation.',
    tag: 'Access Control',
    details: ['WebAuthn Passkeys', 'TOTP 2FA', 'Session Revocation', 'Role Checks'],
  },
  {
    title: 'Sandboxed Execution',
    desc: 'Workstation CLI utilities and public API lookups run inside controlled subprocess boundaries without shell injection.',
    tag: 'Isolation',
    details: ['shell: false', 'Strict Allowlists', 'Timeout Caps', 'Safe Parsing'],
  },
  {
    title: 'Global Privacy Alignment',
    desc: 'Aligned with GDPR, India\'s IT Act 2000 / DPDP Act 2023, and RFC 9116 vulnerability disclosure standards.',
    tag: 'Compliance',
    details: ['GDPR Aligned', 'DPDP 2023 Ready', 'RFC 9116 security.txt', 'Transparent Policies'],
  },
];

export default function SecurityPosturePage() {
  const { user } = useAuth();

  return (
    <PublicPageShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12 font-sans text-slate-300">
        <header className="pb-6 mb-10 border-b border-slate-800/80">
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-normal mb-2">
            CyberShield X Security Architecture
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-400 max-w-2xl leading-relaxed">
            A plain-language overview of how CyberShield X safeguards your account, queries, and infrastructure.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {SECURITY_LAYERS.map((layer) => (
            <div
              key={layer.title}
              className="p-6 rounded-xl bg-slate-900/50 border border-slate-800/80 hover:border-cyan-500/40 transition-colors"
            >
              <span className="inline-block text-xs font-medium text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 rounded-full mb-3">
                {layer.tag}
              </span>
              <h2 className="text-lg font-medium text-white mb-2">{layer.title}</h2>
              <p className="text-sm text-slate-400 leading-6 mb-4">{layer.desc}</p>
              <div className="flex flex-wrap gap-1.5">
                {layer.details.map((d) => (
                  <span
                    key={d}
                    className="text-xs bg-slate-950/80 border border-slate-800 px-2 py-0.5 rounded text-slate-300"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <section className="rounded-xl bg-slate-900/60 border border-slate-800/80 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-lg font-medium text-white mb-1">
              Ready to explore the platform?
            </h2>
            <p className="text-sm text-slate-400 leading-6">
              Access 100+ security tools inside an authenticated zero-trust workspace, or review our disclosure policy.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {user ? (
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium text-sm transition-colors"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium text-sm transition-colors"
                >
                  Create Account
                </Link>
                <Link
                  to="/login"
                  className="px-5 py-2.5 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 text-sm transition-colors"
                >
                  Sign In
                </Link>
              </>
            )}
            <Link
              to="/security-info"
              className="px-4 py-2.5 rounded-lg border border-slate-800 hover:border-slate-600 text-slate-300 text-sm transition-colors"
            >
              Disclosure Policy
            </Link>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
