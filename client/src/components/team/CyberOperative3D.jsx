import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * CyberOperative3D
 * Articulated 3D-lit full-body animated Cyber Operative showpiece for TeamPage.
 * Supports:
 * - pose="resting-on-card" (Founder standing left beside dossier card, right hand resting on edge)
 * - pose="standing" (Core specialist standing cleanly on a holographic 3D showcase pedestal)
 */
export default function CyberOperative3D({
  id = 'anil-kumar',
  accent = '#00bfff',
  initials = 'AK',
  pose = 'standing',
  size = 150,
  className = '',
}) {
  const rawId = useId().replace(/:/g, '');
  const uid = `op3d-${rawId}`;
  const shouldReduceMotion = useReducedMotion();

  const isRestingOnCard = pose === 'resting-on-card';

  const bodyFloatAnimation = shouldReduceMotion
    ? {}
    : {
        y: [0, -3.5, 0],
      };

  const renderSpecialtyProp = () => {
    if (isRestingOnCard) return null;

    if (id === 'aryan-patel') {
      return (
        <g aria-hidden="true">
          {/* Orbiting AI Neural Core */}
          <circle cx="98" cy="76" r="11" fill={`url(#${uid}-propGlow)`} opacity="0.92" />
          <ellipse cx="98" cy="76" rx="16" ry="5.5" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.7" transform="rotate(-24 98 76)" />
          <ellipse cx="98" cy="76" rx="16" ry="5.5" fill="none" stroke={accent} strokeWidth="1.3" opacity="0.85" transform="rotate(28 98 76)" />
          <circle cx="98" cy="76" r="3.4" fill="#ffffff" />
        </g>
      );
    }

    if (id === 'ankita') {
      return (
        <g aria-hidden="true">
          {/* 3D Hex Defense Shield on left forearm */}
          <polygon
            points="96,68 109,75 109,91 96,99 83,91 83,75"
            fill={`${accent}33`}
            stroke={accent}
            strokeWidth="2"
          />
          <polygon
            points="96,74 103,78 103,88 96,92 89,88 89,78"
            fill="#ffffff"
            fillOpacity="0.2"
          />
          <circle cx="96" cy="83" r="3" fill="#ffffff" />
        </g>
      );
    }

    if (id === 'pranav') {
      return (
        <g aria-hidden="true">
          {/* Floating Telemetry Wave Slate */}
          <rect x="85" y="70" width="24" height="17" rx="3" fill="#071526" stroke={accent} strokeWidth="1.6" />
          <polyline
            points="88,81 92,76 96,80 100,74 105,79"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    // Data Analysts (suryansh, sushant) — Holographic Data Pad
    return (
      <g aria-hidden="true">
        <rect x="85" y="71" width="22" height="16" rx="3" fill="#071526" stroke={accent} strokeWidth="1.6" />
        <rect x="89" y="79" width="3" height="5" fill={accent} rx="1" />
        <rect x="94" y="76" width="3" height="8" fill="#ffffff" rx="1" opacity="0.9" />
        <rect x="99" y="74" width="3" height="10" fill={accent} rx="1" />
      </g>
    );
  };

  return (
    <div
      data-testid={`cyber-operative-3d-${id}`}
      data-pose={pose}
      className={`relative inline-flex flex-col items-center justify-end select-none ${className}`}
      style={{
        width: isRestingOnCard ? size * 1.18 : size,
        height: size * 1.24,
      }}
    >
      {/* Ambient 3D Volumetric Backlight */}
      <div
        aria-hidden="true"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[78%] h-[72%] rounded-full blur-2xl opacity-35 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${accent} 0%, transparent 72%)` }}
      />

      <motion.svg
        viewBox={isRestingOnCard ? '0 0 154 156' : '0 0 128 156'}
        className="w-full h-full overflow-visible relative z-10 drop-shadow-[0_14px_22px_rgba(0,0,0,0.65)]"
        animate={bodyFloatAnimation}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <linearGradient id={`${uid}-armor`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e3a5f" />
            <stop offset="48%" stopColor="#0b172a" />
            <stop offset="100%" stopColor="#040914" />
          </linearGradient>
          <linearGradient id={`${uid}-armorHi`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.25" />
          </linearGradient>
          <radialGradient id={`${uid}-helmet`} cx="36%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="55%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
          <linearGradient id={`${uid}-visor`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accent} />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="100%" stopColor={accent} />
          </linearGradient>
          <radialGradient id={`${uid}-pedestal`} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.55" />
            <stop offset="70%" stopColor={accent} stopOpacity="0.18" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-propGlow`} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor={accent} />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
        </defs>

        {/* ── 3D Showcase Pedestal Base ── */}
        <g transform={isRestingOnCard ? 'translate(8, 0)' : 'translate(0, 0)'}>
          <ellipse cx="64" cy="144" rx="44" ry="9" fill={`url(#${uid}-pedestal)`} />
          <ellipse cx="64" cy="141" rx="36" ry="7" fill="#061224" stroke={accent} strokeWidth="1.6" />
          <ellipse cx="64" cy="138" rx="28" ry="4.5" fill="none" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1" />
          <path d="M28 141 L28 146 C28 151 100 151 100 146 L100 141" fill="#040b18" stroke={accent} strokeWidth="1.2" opacity="0.85" />
        </g>

        {/* ── Articulated Cyber Character Body ── */}
        <g transform={isRestingOnCard ? 'translate(4, 0)' : 'translate(0, 0)'}>
          {/* Ground Contact Shadow */}
          <ellipse cx="64" cy="138" rx="20" ry="3.5" fill="#000000" opacity="0.65" />

          {/* Legs & Tactical Boots (Stylish Wide Stance) */}
          <path
            d="M52 94 L46 132 L54 134 L60 98 Z"
            fill={`url(#${uid}-armor)`}
            stroke={accent}
            strokeWidth="1.3"
          />
          <path
            d="M72 94 L80 132 L71 134 L66 98 Z"
            fill={`url(#${uid}-armor)`}
            stroke={accent}
            strokeWidth="1.3"
          />
          {/* Boot Highlights */}
          <rect x="42" y="130" width="14" height="6" rx="2.5" fill="#0f172a" stroke={accent} strokeWidth="1.4" />
          <rect x="70" y="130" width="14" height="6" rx="2.5" fill="#0f172a" stroke={accent} strokeWidth="1.4" />

          {/* Knee Cyber Trim */}
          <line x1="48" y1="113" x2="56" y2="113" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="70" y1="113" x2="78" y2="113" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />

          {/* Left Arm (Balanced Stance) */}
          <path
            d="M42 57 L31 80 L36 96 L43 94 L41 80 L47 64 Z"
            fill={`url(#${uid}-armor)`}
            stroke={accent}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="39" cy="96" r="4" fill="#0b172a" stroke={accent} strokeWidth="1.3" />

          {/* Sculpted 3D Torso Armor & Tactical Jacket */}
          <path
            d="M42 54 L84 54 L88 67 L78 96 L48 96 L38 67 Z"
            fill={`url(#${uid}-armor)`}
            stroke={accent}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Shoulder Pauldrons */}
          <path d="M36 56 Q44 48 53 54 L46 64 L35 61 Z" fill="#0f233f" stroke={accent} strokeWidth="1.4" />
          <path d="M90 56 Q82 48 73 54 L80 64 L91 61 Z" fill="#0f233f" stroke={accent} strokeWidth="1.4" />

          {/* Chest Arc Reactor / Shield Crest */}
          <polygon
            points="63,62 71,67 69,77 63,81 57,77 55,67"
            fill={`${accent}28`}
            stroke={accent}
            strokeWidth="1.5"
          />
          <circle cx="63" cy="71" r="3.2" fill="#ffffff" />

          {/* Waist Tech Belt */}
          <rect x="48" y="90" width="30" height="5" rx="2" fill="#061224" stroke={accent} strokeWidth="1.2" />
          <rect x="59" y="89.5" width="8" height="6" rx="1.5" fill={accent} />

          {/* Right Arm — Either Resting Stylishly on Adjacent Card OR Holding Specialty Prop */}
          {isRestingOnCard ? (
            <g aria-label="Right arm resting cleanly on Founder Dossier card">
              {/* Extended arm reaching right onto adjacent card ledge */}
              <path
                d="M84 56 L108 66 L138 68 L138 75 L105 74 L81 66 Z"
                fill={`url(#${uid}-armor)`}
                stroke={accent}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Forearm Neon Trim */}
              <line x1="108" y1="70" x2="130" y2="71" stroke="#ffffff" strokeWidth="1.3" strokeOpacity="0.8" strokeLinecap="round" />
              {/* Stylized Cyber-Gloved Hand resting over card border */}
              <rect
                x="133"
                y="66"
                width="16"
                height="11"
                rx="4"
                fill="#0b1d36"
                stroke={accent}
                strokeWidth="1.8"
              />
              <line x1="138" y1="69" x2="145" y2="69" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="138" y1="73" x2="145" y2="73" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <path
                d="M84 57 L96 76 L92 92 L85 90 L88 77 L79 64 Z"
                fill={`url(#${uid}-armor)`}
                stroke={accent}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <circle cx="88" cy="92" r="3.8" fill="#0b172a" stroke={accent} strokeWidth="1.3" />
              {renderSpecialtyProp()}
            </g>
          )}

          {/* Neck Collar */}
          <rect x="57" y="45" width="12" height="9" rx="3" fill="#091528" stroke={accent} strokeWidth="1.1" />

          {/* 3D Volumetric Cyber Helmet / Head */}
          <g>
            <path
              d="M46 27 C46 15, 80 15, 80 27 L78 41 C75 48, 51 48, 48 41 Z"
              fill={`url(#${uid}-helmet)`}
              stroke={accent}
              strokeWidth="1.8"
            />
            {/* Founder Command Crest Fin */}
            {id === 'anil-kumar' && (
              <polygon points="63,8 68,18 58,18" fill={accent} stroke="#ffffff" strokeWidth="0.9" />
            )}
            {/* Glowing Cyber Visor */}
            <path
              d="M50 28 C55 24, 71 24, 76 28 C75 34, 69 36, 63 36 C57 36, 51 34, 50 28 Z"
              fill={`url(#${uid}-visor)`}
              opacity="0.95"
            />
            {/* Specular Visor Reflection */}
            <path d="M53 27.5 Q63 25.5 72 27.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" fill="none" />
            {/* Side Ear Comms */}
            <rect x="43" y="26" width="4" height="10" rx="2" fill={accent} />
            <rect x="79" y="26" width="4" height="10" rx="2" fill={accent} />
          </g>

          {/* Compact Initials Plate on Chest */}
          <text
            x="63"
            y="88"
            textAnchor="middle"
            fontSize="6"
            fontFamily="monospace"
            fontWeight="900"
            fill="#ffffff"
            opacity="0.85"
          >
            {initials}
          </text>
        </g>
      </motion.svg>
    </div>
  );
}
