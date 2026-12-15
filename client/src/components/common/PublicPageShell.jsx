import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from './BrandLogo';

const FOOTER_LINKS = [
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms of Service', to: '/terms' },
  { label: 'Cookie Policy', to: '/cookie-policy' },
  { label: 'Acceptable Use', to: '/acceptable-use' },
  { label: 'Security Info', to: '/security-info' },
  { label: 'Contact Us', to: '/contact' },
];

/**
 * Clean, standalone shell for public, legal, info, and shared report pages.
 * Deliberately decoupled from the legacy Layout sidebar/topbar/status footer.
 */
export default function PublicPageShell({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Security', to: '/security' },
    { label: 'Team', to: '/team' },
    { label: 'Contact', to: '/contact' },
  ];

  return (
    <div
      data-testid="public-page-shell"
      className="min-h-[100dvh] flex flex-col bg-[#030712] text-slate-200 font-sans selection:bg-cyan-500/25 selection:text-white"
    >
      {/* Clean top bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#030712]/90 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity shrink-0"
          >
            <BrandLogo size={28} />
            <span className="text-base font-semibold tracking-normal">CyberShield X</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            {navLinks.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`transition-colors ${
                    active ? 'text-cyan-400 font-medium' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 text-sm shrink-0">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 hover:bg-cyan-500/25 transition-colors font-medium text-xs sm:text-sm"
                >
                  Open Dashboard
                </Link>
                <Link
                  to="/terminal"
                  className="hidden sm:inline-flex px-3 py-1.5 rounded-lg border border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-500 transition-colors text-xs sm:text-sm"
                >
                  Terminal
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white transition-colors text-xs sm:text-sm"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 hover:bg-cyan-500/25 transition-colors font-medium text-xs sm:text-sm"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main readable content area */}
      <main className="flex-1 w-full">
        {children}
      </main>

      {/* Minimal standard website footer */}
      <footer className="border-t border-slate-800/80 bg-[#020612] pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p className="text-slate-400">
            © {new Date().getFullYear()} CyberShield X Technologies. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`transition-colors ${
                  pathname === item.to ? 'text-cyan-400 font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
