import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const ARCHETYPE_MAP = {
  'cyber scout': 'Cyber Scout',
  'cyberscout': 'Cyber Scout',
  'cyber_scout': 'Cyber Scout',
  'net warden': 'Net Warden',
  'netwarden': 'Net Warden',
  'net_warden': 'Net Warden',
  'web shield': 'Web Shield',
  'webshield': 'Web Shield',
  'web_shield': 'Web Shield',
  'code breaker': 'Code Breaker',
  'codebreaker': 'Code Breaker',
  'code_breaker': 'Code Breaker',
  'bio-scanner': 'Bio-Scanner',
  'bioscanner': 'Bio-Scanner',
  'bio_scanner': 'Bio-Scanner',
  'ai sentinel': 'AI Sentinel',
  'aisentinel': 'AI Sentinel',
  'ai_sentinel': 'AI Sentinel',
  'forensics investigator': 'Forensics Investigator',
  'forensicsinvestigator': 'Forensics Investigator',
  'forensics_investigator': 'Forensics Investigator',
  'compliance auditor': 'Compliance Auditor',
  'complianceauditor': 'Compliance Auditor',
  'compliance_auditor': 'Compliance Auditor',
};

function normalizeArchetype(name) {
  if (!name || typeof name !== 'string') return 'Cyber Scout';
  const key = name.trim().toLowerCase();
  return ARCHETYPE_MAP[key] || 'Cyber Scout';
}

/** Shared crisp animated face eye & eyebrow helpers */
function StandardEye({ cx, cy, iris = '#1e293b' }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="3.4" fill="#ffffff" />
      <circle cx={cx} cy={cy} r="2.2" fill={iris} />
      <circle cx={cx + 0.8} cy={cy - 0.8} r="0.85" fill="#ffffff" />
    </g>
  );
}

function WinkEye({ cx, cy, color = '#1e293b' }) {
  return (
    <path
      d={`M${cx - 3.2} ${cy + 0.6} Q${cx} ${cy - 2.4} ${cx + 3.2} ${cy + 0.6}`}
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
  );
}

function CleanSmile({ cx = 32, y = 41.5, width = 10, open = false, lipColor = '#7c2d12' }) {
  const half = width / 2;
  if (open) {
    return (
      <g>
        <path
          d={`M${cx - half} ${y - 0.8} Q${cx} ${y + 6.5} ${cx + half} ${y - 0.8} Z`}
          fill="#881337"
          stroke={lipColor}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Clean upper teeth highlight */}
        <path
          d={`M${cx - half + 1.4} ${y - 0.5} L${cx + half - 1.4} ${y - 0.5} Q${cx} ${y + 1.6} ${cx - half + 1.4} ${y - 0.5} Z`}
          fill="#ffffff"
        />
      </g>
    );
  }
  return (
    <path
      d={`M${cx - half} ${y} Q${cx} ${y + 4.4} ${cx + half} ${y}`}
      stroke={lipColor}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
  );
}

/** 1. Cyber Scout — Emerald Beanie, Stylish Glasses, Cheerful Grin */
function RenderCyberScout({ idPrefix }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${idPrefix}-skin1`} cx="45%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#ffedd5" />
          <stop offset="72%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#f97316" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-beanie1`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>
      <circle cx="16.5" cy="35" r="4" fill="#fdba74" />
      <circle cx="47.5" cy="35" r="4" fill="#fdba74" />
      <circle cx="32" cy="35" r="15.5" fill={`url(#${idPrefix}-skin1)`} />
      {/* Beanie */}
      <path d="M16.5 27 C16.5 13, 47.5 13, 47.5 27 Z" fill={`url(#${idPrefix}-beanie1)`} />
      <rect x="15" y="23" width="34" height="5.5" rx="2.75" fill="#16a34a" />
      <circle cx="32" cy="13.5" r="2.8" fill="#4ade80" />
      {/* Eyebrows cleanly above frame */}
      <path d="M21 29.5 Q24.5 28 28 29.5" stroke="#451a03" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d="M36 29.5 Q39.5 28 43 29.5" stroke="#451a03" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      {/* Eyes */}
      <WinkEye cx={24.5} cy={34.5} color="#1c1917" />
      <StandardEye cx={39.5} cy={34.5} iris="#1c1917" />
      {/* Sleek Glasses Frames */}
      <rect x="19.5" y="30.8" width="10" height="7.5" rx="2.5" fill="none" stroke="#ec4899" strokeWidth="1.5" />
      <rect x="34.5" y="30.8" width="10" height="7.5" rx="2.5" fill="none" stroke="#ec4899" strokeWidth="1.5" />
      <line x1="29.5" y1="34.2" x2="34.5" y2="34.2" stroke="#ec4899" strokeWidth="1.5" />
      {/* Nose & Rosy Cheeks */}
      <ellipse cx="21" cy="39.5" rx="2.8" ry="1.6" fill="#f43f5e" opacity="0.28" />
      <ellipse cx="43" cy="39.5" rx="2.8" ry="1.6" fill="#f43f5e" opacity="0.28" />
      <path d="M31 36.2 Q32 37.6 33 36.2" stroke="#c2410c" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      {/* Balanced Open Smile */}
      <CleanSmile cx={32} y={42.2} width={10} open lipColor="#7c2d12" />
    </g>
  );
}

/** 2. Net Warden — Blue Cap, Round Frames, Confident Smile & Thumbs-Up */
function RenderNetWarden({ idPrefix }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${idPrefix}-skin2`} cx="45%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#ffedd5" />
          <stop offset="72%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-cap2`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <circle cx="15.5" cy="34.5" r="4" fill="#fdba74" />
      <circle cx="46.5" cy="34.5" r="4" fill="#fdba74" />
      <circle cx="31" cy="34.5" r="15.5" fill={`url(#${idPrefix}-skin2)`} />
      {/* Blue Cap */}
      <path d="M16 26.5 C16 13.5, 46 13.5, 46 26.5 Z" fill={`url(#${idPrefix}-cap2)`} />
      <path d="M12.5 25.5 Q31 22.5 48.5 26.2 Q31 28.5 12.5 25.5" fill="#1e40af" />
      {/* Eyes + Glasses */}
      <StandardEye cx={24} cy={34} iris="#0f172a" />
      <StandardEye cx={38} cy={34} iris="#0f172a" />
      <circle cx="24" cy="34" r="5" fill="none" stroke="#334155" strokeWidth="1.4" />
      <circle cx="38" cy="34" r="5" fill="none" stroke="#334155" strokeWidth="1.4" />
      <line x1="29" y1="34" x2="33" y2="34" stroke="#334155" strokeWidth="1.4" />
      {/* Smile */}
      <path d="M30 36.2 Q31 37.5 32 36.2" stroke="#c2410c" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <CleanSmile cx={31} y={41.5} width={10} lipColor="#7c2d12" />
      {/* Clean Thumbs-Up Prop */}
      <g transform="translate(46, 31) scale(0.82)">
        <ellipse cx="6" cy="11" rx="4.2" ry="5" fill="#fed7aa" stroke="#c2410c" strokeWidth="0.9" />
        <path d="M4.2 9 C4.2 2.8, 8.8 2.8, 8.8 9 Z" fill="#fed7aa" stroke="#c2410c" strokeWidth="0.9" />
      </g>
    </g>
  );
}

/** 3. Web Shield — Warm Auburn Hair, Happy Wink & Bright Smile */
function RenderWebShield({ idPrefix }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${idPrefix}-skin3`} cx="45%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#fff7ed" />
          <stop offset="72%" stopColor="#fed7aa" />
          <stop offset="100%" stopColor="#fb923c" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-hair3`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="29.5" r="18.2" fill={`url(#${idPrefix}-hair3)`} />
      <circle cx="16.5" cy="35" r="3.8" fill="#fed7aa" />
      <circle cx="47.5" cy="35" r="3.8" fill="#fed7aa" />
      <circle cx="32" cy="35" r="15.2" fill={`url(#${idPrefix}-skin3)`} />
      <path d="M17 27.5 Q32 17.5 47 27.5 Q38.5 22 32 24 Q25.5 22 17 27.5 Z" fill={`url(#${idPrefix}-hair3)`} />
      {/* Eyes */}
      <WinkEye cx={25} cy={34.5} color="#451a03" />
      <StandardEye cx={39} cy={34.5} iris="#451a03" />
      {/* Cheeks & Smile */}
      <ellipse cx="21.5" cy="39" rx="2.8" ry="1.6" fill="#f43f5e" opacity="0.3" />
      <ellipse cx="42.5" cy="39" rx="2.8" ry="1.6" fill="#f43f5e" opacity="0.3" />
      <path d="M31 36.2 Q32 37.5 33 36.2" stroke="#c2410c" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <CleanSmile cx={32} y={41.8} width={10.5} open lipColor="#881337" />
    </g>
  );
}

/** 4. Code Breaker — Gold Beanie, Alert Eyes & Cheerful Smile */
function RenderCodeBreaker({ idPrefix }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${idPrefix}-skin4`} cx="45%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#ffedd5" />
          <stop offset="72%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-beanie4`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>
      <circle cx="16.5" cy="35.5" r="3.8" fill="#fdba74" />
      <circle cx="47.5" cy="35.5" r="3.8" fill="#fdba74" />
      <circle cx="32" cy="35.5" r="15.2" fill={`url(#${idPrefix}-skin4)`} />
      <path d="M16.8 27.5 C16.8 14, 47.2 14, 47.2 27.5 Z" fill={`url(#${idPrefix}-beanie4)`} />
      <rect x="15" y="23.5" width="34" height="5.5" rx="2.75" fill="#eab308" />
      {/* Brows & Eyes */}
      <path d="M21.5 29.8 Q25 28.4 28.5 29.8" stroke="#78350f" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d="M35.5 29.8 Q39 28.4 42.5 29.8" stroke="#78350f" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <StandardEye cx={25} cy={34.5} iris="#451a03" />
      <StandardEye cx={39} cy={34.5} iris="#451a03" />
      <path d="M31 36.8 Q32 38 33 36.8" stroke="#c2410c" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <CleanSmile cx={32} y={42} width={10} open lipColor="#7c2d12" />
    </g>
  );
}

/** 5. Bio-Scanner — Violet Beanie, Curious Eyes & Gentle Smile */
function RenderBioScanner({ idPrefix }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${idPrefix}-skin5`} cx="45%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#ffedd5" />
          <stop offset="72%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-beanie5`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#6b21a8" />
        </linearGradient>
      </defs>
      <circle cx="16.5" cy="35" r="3.8" fill="#fdba74" />
      <circle cx="47.5" cy="35" r="3.8" fill="#fdba74" />
      <circle cx="32" cy="35" r="15.2" fill={`url(#${idPrefix}-skin5)`} />
      <path d="M16.8 27 C16.8 13.5, 47.2 13.5, 47.2 27 Z" fill={`url(#${idPrefix}-beanie5)`} />
      <rect x="15" y="23" width="34" height="5.5" rx="2.75" fill="#9333ea" />
      {/* Brows & Eyes */}
      <path d="M21.5 29.8 Q25 28.5 28.5 29.8" stroke="#4c1d95" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d="M35.5 29.8 Q39 28.5 42.5 29.8" stroke="#4c1d95" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <StandardEye cx={25} cy={34.5} iris="#1e1b4b" />
      <StandardEye cx={39} cy={34.5} iris="#1e1b4b" />
      <ellipse cx="21.5" cy="39" rx="2.6" ry="1.5" fill="#ec4899" opacity="0.24" />
      <ellipse cx="42.5" cy="39" rx="2.6" ry="1.5" fill="#ec4899" opacity="0.24" />
      <CleanSmile cx={32} y={41.5} width={9.5} lipColor="#7c2d12" />
    </g>
  );
}

/** 6. AI Sentinel — Rose Hair, Friendly Expressive Smile & Floating Heart Accent */
function RenderAISentinel({ idPrefix }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${idPrefix}-skin6`} cx="45%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#fdf2f8" />
          <stop offset="72%" stopColor="#fbcfe8" />
          <stop offset="100%" stopColor="#f472b6" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-hair6`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#831843" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="29" r="18.2" fill={`url(#${idPrefix}-hair6)`} />
      <circle cx="16.5" cy="35" r="3.6" fill="#fbcfe8" />
      <circle cx="47.5" cy="35" r="3.6" fill="#fbcfe8" />
      <circle cx="32" cy="35" r="15.2" fill={`url(#${idPrefix}-skin6)`} />
      <path d="M16.5 26.5 Q32 16.5 47.5 25 Q39 20.5 32 22.5 Q24.5 20.5 16.5 26.5 Z" fill={`url(#${idPrefix}-hair6)`} />
      {/* Symmetric Clean Eyes */}
      <WinkEye cx={25} cy={34.5} color="#831843" />
      <StandardEye cx={39} cy={34.5} iris="#831843" />
      <ellipse cx="21.5" cy="39" rx="2.6" ry="1.5" fill="#f43f5e" opacity="0.3" />
      <ellipse cx="42.5" cy="39" rx="2.6" ry="1.5" fill="#f43f5e" opacity="0.3" />
      {/* Balanced Natural Rose Lips Smile */}
      <CleanSmile cx={32} y={41.5} width={9.5} lipColor="#be123c" />
      {/* Crisp Floating Heart Badge */}
      <g transform="translate(46, 36) scale(0.95)">
        <path
          d="M6 3.5 C6 1.5, 3 1.5, 3 3.5 C3 5.5, 6 7.5, 6 7.5 C6 7.5, 9 5.5, 9 3.5 C9 1.5, 6 1.5, 6 3.5 Z"
          fill="#ef4444"
          stroke="#991b1b"
          strokeWidth="0.6"
        />
      </g>
    </g>
  );
}

/** 7. Forensics Investigator — Crisp Curls, Gold Rim Glasses, Warm Smile */
function RenderForensicsInvestigator({ idPrefix }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${idPrefix}-skin7`} cx="45%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="72%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </radialGradient>
      </defs>
      <circle cx="21" cy="23" r="8.5" fill="#1c1917" />
      <circle cx="32" cy="19.5" r="9.5" fill="#1c1917" />
      <circle cx="43" cy="23" r="8.5" fill="#1c1917" />
      <circle cx="16" cy="30.5" r="6.2" fill="#1c1917" />
      <circle cx="48" cy="30.5" r="6.2" fill="#1c1917" />
      <circle cx="32" cy="35" r="15.2" fill={`url(#${idPrefix}-skin7)`} />
      {/* Clean Eyes & Amber Glasses */}
      <StandardEye cx={25} cy={34} iris="#1c1917" />
      <StandardEye cx={39} cy={34} iris="#1c1917" />
      <circle cx="25" cy="34" r="4.8" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
      <circle cx="39" cy="34" r="4.8" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
      <line x1="29.8" y1="34" x2="34.2" y2="34" stroke="#fbbf24" strokeWidth="1.5" />
      {/* Crisp Bright Smile */}
      <CleanSmile cx={32} y={41.8} width={10} open lipColor="#451a03" />
    </g>
  );
}

/** 8. Compliance Auditor — Elegant Pink Hijab, Calm Proportionate Smile */
function RenderComplianceAuditor({ idPrefix }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${idPrefix}-skin8`} cx="45%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#fff7ed" />
          <stop offset="72%" stopColor="#fed7aa" />
          <stop offset="100%" stopColor="#fb923c" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-hijab8`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#db2777" />
        </linearGradient>
      </defs>
      <path d="M14 26 C12 12, 52 12, 50 26 C50 44, 46 54, 32 54 C18 54, 14 44, 14 26 Z" fill={`url(#${idPrefix}-hijab8)`} />
      <ellipse cx="32" cy="34.5" rx="12.5" ry="13.5" fill={`url(#${idPrefix}-skin8)`} />
      <path d="M19.5 27 Q32 21 44.5 27" stroke="#be185d" strokeWidth="1.4" fill="none" />
      <WinkEye cx={26} cy={33.8} color="#451a03" />
      <StandardEye cx={38} cy={33.8} iris="#451a03" />
      <ellipse cx="23.5" cy="38.2" rx="2.2" ry="1.4" fill="#f43f5e" opacity="0.28" />
      <ellipse cx="40.5" cy="38.2" rx="2.2" ry="1.4" fill="#f43f5e" opacity="0.28" />
      <CleanSmile cx={32} y={41} width={8.5} lipColor="#7c2d12" />
    </g>
  );
}

const RENDERERS = {
  'Cyber Scout': RenderCyberScout,
  'Net Warden': RenderNetWarden,
  'Web Shield': RenderWebShield,
  'Code Breaker': RenderCodeBreaker,
  'Bio-Scanner': RenderBioScanner,
  'AI Sentinel': RenderAISentinel,
  'Forensics Investigator': RenderForensicsInvestigator,
  'Compliance Auditor': RenderComplianceAuditor,
};

export default function AnimatedToolAvatar({
  archetype = 'Cyber Scout',
  accent = '#00d4ff',
  size = 56,
  className = '',
  alt,
  ...rest
}) {
  const shouldReduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const normalized = normalizeArchetype(archetype);
  const Renderer = RENDERERS[normalized] || RenderCyberScout;
  const idPrefix = `avatar-${normalized.replace(/\s+/g, '-').toLowerCase()}-${uid}`;

  const isDecorative = alt === '';
  const accessibilityProps = isDecorative
    ? { role: 'presentation', 'aria-hidden': 'true' }
    : { role: 'img', 'aria-label': alt || `${normalized} Avatar` };

  return (
    <motion.div
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={shouldReduceMotion ? {} : { scale: 1.08, y: -2 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      {...rest}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...accessibilityProps}
      >
        <Renderer accent={accent} idPrefix={idPrefix} />
      </svg>
    </motion.div>
  );
}

export { AnimatedToolAvatar };
