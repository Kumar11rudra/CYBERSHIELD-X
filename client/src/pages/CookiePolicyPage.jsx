import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

function renderBoldSegments(text) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

const sections = [
  {
    id: 'what-are-cookies',
    title: '1. What Are Cookies',
    icon: '🍪',
    content: [
      'Cookies are small text files stored on your browser when you visit websites to preserve authenticated sessions, preferences, and security protections.',
      'We use strictly necessary session and refresh cookies alongside explicit preference consent stored locally in your browser.',
    ],
  },
  {
    id: 'how-we-use-them',
    title: '2. How We Use Cookies',
    icon: '⚙️',
    content: [
      '**Essential / Operational**: Authentication JWT cookies (`httpOnly`, `Secure`) manage your signed-in operator session, refresh lifecycle, and rate-limit security checks.',
      '**Preferences**: Local storage saves your selected language, theme mode, and cookie consent choice without tracking across external sites.',
      '**Analytics**: We do NOT deploy third-party advertising trackers or cross-site ad profiling pixels.',
    ],
  },
  {
    id: 'managing-cookies',
    title: '3. Managing Your Choices',
    icon: '🛠️',
    content: [
      'You can clear or block cookies through your browser settings at any time; however, disabling essential authentication cookies prevents signing into protected security tools.',
      '**Questions**: Contact our privacy and security team at **official.cybershieldx@gmail.com** for assistance.',
    ],
  },
];

export default function CookiePolicyPage() {
  const [expandedSection, setExpandedSection] = useState(null);

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 font-mono text-[#e0e6ff] relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 border border-[#00bfff]/20 bg-[#070f21]/80 rounded-2xl p-6 shadow-[0_0_24px_rgba(0,191,255,0.06)]"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyber-accent/10 border border-cyber-accent/20 mb-4">
          <span className="w-2 h-2 rounded-full bg-cyber-accent animate-pulse" />
          <span className="text-[10px] text-cyber-accent uppercase tracking-widest font-bold">Policy Module</span>
        </div>
        <h1 className="text-4xl font-display font-black text-white tracking-tight mb-3">COOKIE POLICY</h1>
        <p className="text-cyber-muted text-xs uppercase tracking-[.3em] mb-4">
          Effective: December 2026 · Version 2.0 · Transparency Report
        </p>
        <p className="text-sm text-cyber-text/70 leading-relaxed">
          This Cookie Policy explains how CyberShield X uses essential authentication cookies and local browser preferences safely.
        </p>
        <div className="mt-4 flex gap-3 flex-wrap">
          <Link to="/privacy" className="text-xs text-cyber-accent hover:underline">→ Privacy Policy</Link>
          <span className="text-cyber-muted text-xs">|</span>
          <Link to="/terms" className="text-xs text-cyber-accent hover:underline">→ Terms of Service</Link>
        </div>
      </motion.div>

      <div className="space-y-4">
        {sections.map((sec) => (
          <div key={sec.id} className="border border-[#224466]/40 bg-[#070f21]/70 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setExpandedSection(expandedSection === sec.id ? null : sec.id)}
              className="w-full p-5 flex items-center justify-between cursor-pointer hover:bg-white/[0.01] transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{sec.icon}</span>
                <span className="text-sm font-bold text-white uppercase tracking-wider">{sec.title}</span>
              </div>
              <span className="text-cyber-muted text-xs">{expandedSection === sec.id ? '▲' : '▼'}</span>
            </button>

            <AnimatePresence>
              {expandedSection === sec.id && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-5 bg-black/30 border-t border-[#224466]/20 space-y-4 text-xs leading-relaxed text-gray-300">
                    {sec.content.map((p, idx) => (
                      <p key={idx}>{renderBoldSegments(p)}</p>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
