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
    id: 'permitted-activities',
    title: '1. Permitted Scanning Scope',
    icon: '✓',
    content: [
      '**Defensive Reconnaissance**: Querying public domain records (WHOIS, DNS, SSL/TLS certificates) and inspecting your own authorized infrastructure is permitted.',
      '**Authorized Systems Only**: Only analyze URLs, domains, IPs, and assets that you own, represent, or hold explicit written permission to test.',
      '**Security Education**: Using CyberShield X telemetry for academic research, blue-team training, or lawful incident response is encouraged.',
    ],
  },
  {
    id: 'prohibited-activities',
    title: '2. Strictly Prohibited Exploits',
    icon: '✗',
    content: [
      '**Unauthorized Intrusive Scans**: Do NOT scan, fuzz, or probe third-party infrastructure without explicit written authorization.',
      '**Malicious Automation**: Do NOT automate bulk requests to scrape threat databases or bypass authentication or rate limits.',
      '**Phishing / Impersonation**: Do NOT repurpose findings to impersonate brands or craft deceptive social-engineering templates.',
      '**Denial of Service**: Do NOT deliberately overload platform endpoints, SSRF boundaries, or connected upstream APIs.',
    ],
  },
  {
    id: 'enforcement',
    title: '3. Detection & Enforcement',
    icon: '🛡️',
    content: [
      '**Session Revocation**: Accounts attempting SSRF loops, private/loopback network probing, or abuse are automatically logged, rate-limited, and suspended.',
      '**Legal Reporting**: Severe violations are reported to competent law enforcement or national CERT teams. Questions: **official.cybershieldx@gmail.com**.',
    ],
  },
];

export default function AcceptableUsePolicyPage() {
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
          <span className="text-[10px] text-cyber-accent uppercase tracking-widest font-bold">Scope Module</span>
        </div>
        <h1 className="text-4xl font-display font-black text-white tracking-tight mb-3">ACCEPTABLE USE POLICY</h1>
        <p className="text-cyber-muted text-xs uppercase tracking-[.3em] mb-4">
          Effective: December 2026 · Version 2.0 · Ethics Charter
        </p>
        <p className="text-sm text-cyber-text/70 leading-relaxed">
          This Acceptable Use Policy defines the authorized boundaries for ethical and defensive security analysis on CyberShield X.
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
