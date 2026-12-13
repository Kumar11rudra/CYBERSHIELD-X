import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const CHARACTER_LOOKS = {
  'anil-kumar': {
    skinHi: '#ffd9bd',
    skinMid: '#eab38f',
    skinShadow: '#c78862',
    hair: '#171c28',
    hairStyle: 'pompadour',
    jacketHi: '#1e3a5f',
    jacketLo: '#0c1b33',
    shirt: '#0f172a',
    glasses: true,
  },
  suryansh: {
    skinHi: '#ffe0c6',
    skinMid: '#e8b08a',
    skinShadow: '#c4835e',
    hair: '#1f2430',
    hairStyle: 'parted',
    jacketHi: '#064e3b',
    jacketLo: '#022c22',
    shirt: '#0f172a',
    glasses: false,
  },
  'aryan-patel': {
    skinHi: '#f8d0b0',
    skinMid: '#d99e75',
    skinShadow: '#b3744d',
    hair: '#141821',
    hairStyle: 'spiky',
    jacketHi: '#431407',
    jacketLo: '#1c0a04',
    shirt: '#111827',
    glasses: false,
  },
  pranav: {
    skinHi: '#ffdec4',
    skinMid: '#e2a984',
    skinShadow: '#bd7c57',
    hair: '#1e1b2e',
    hairStyle: 'curly',
    jacketHi: '#3b0764',
    jacketLo: '#1e0538',
    shirt: '#0f172a',
    glasses: true,
  },
  ankita: {
    skinHi: '#ffe3cc',
    skinMid: '#ebbaa0',
    skinShadow: '#c98e72',
    hair: '#1c1926',
    hairStyle: 'long',
    jacketHi: '#4c0519',
    jacketLo: '#22030c',
    shirt: '#0f172a',
    glasses: false,
    female: true,
  },
  sushant: {
    skinHi: '#f5ccb0',
    skinMid: '#d59972',
    skinShadow: '#af714c',
    hair: '#161b24',
    hairStyle: 'fade',
    jacketHi: '#065f46',
    jacketLo: '#022c22',
    shirt: '#0f172a',
    glasses: false,
  },
};

/**
 * CyberOperative3D
 * Stylish, 3D-shaded full-body HUMAN animated characters for the Core Team showcase.
 * Zero robotic helmets or sci-fi visors — expressive human faces, modern hairstyles,
 * sleek smart-casual/tech attire, glowing 3D base, and natural resting-on-card / standing poses.
 */
export default function CyberOperative3D({
  id = 'anil-kumar',
  accent = '#00bfff',
  pose = 'standing',
  size = 150,
  className = '',
}) {
  const rawId = useId().replace(/:/g, '');
  const uid = `hum3d-${rawId}`;
  const shouldReduceMotion = useReducedMotion();
  const isRestingOnCard = pose === 'resting-on-card';
  const look = CHARACTER_LOOKS[id] || CHARACTER_LOOKS['anil-kumar'];

  const floatAnim = shouldReduceMotion ? {} : { y: [0, -2.5, 0] };

  const renderHairBack = () => {
    if (look.hairStyle === 'long') {
      return (
        <path
          d="M44 26 C42 40, 40 54, 44 64 L82 64 C86 54, 84 40, 82 26 Z"
          fill={look.hair}
        />
      );
    }
    return null;
  };

  const renderHairFront = () => {
    if (look.hairStyle === 'pompadour') {
      return (
        <path
          d="M47 26 C46 13, 62 9, 75 15 C81 18, 81 25, 79 28 C74 20, 56 19, 49 27 Z"
          fill={look.hair}
        />
      );
    }
    if (look.hairStyle === 'spiky') {
      return (
        <path
          d="M47 26 L51 14 L57 18 L63 11 L69 17 L76 13 L80 26 C73 20, 55 20, 47 26 Z"
          fill={look.hair}
        />
      );
    }
    if (look.hairStyle === 'curly') {
      return (
        <g fill={look.hair}>
          <circle cx="51" cy="20" r="6" />
          <circle cx="59" cy="17" r="6.5" />
          <circle cx="67" cy="17" r="6.5" />
          <circle cx="75" cy="21" r="5.5" />
        </g>
      );
    }
    if (look.hairStyle === 'long') {
      return (
        <path
          d="M46 28 C46 14, 80 14, 80 28 C73 20, 62 19, 46 28 Z"
          fill={look.hair}
        />
      );
    }
    if (look.hairStyle === 'fade') {
      return (
        <path
          d="M48 25 C49 14, 77 14, 78 25 C73 19, 53 19, 48 25 Z"
          fill={look.hair}
        />
      );
    }
    // parted
    return (
      <path
        d="M47 26 C47 14, 79 14, 79 27 C70 20, 58 21, 47 26 Z"
        fill={look.hair}
      />
    );
  };

  const renderAccessoryProp = () => {
    if (isRestingOnCard) return null;

    if (id === 'aryan-patel') {
      return (
        <g aria-hidden="true">
          <circle cx="97" cy="79" r="9.5" fill={`url(#${uid}-orb)`} opacity="0.95" />
          <ellipse cx="97" cy="79" rx="14" ry="4.5" fill="none" stroke="#ffffff" strokeWidth="1.1" opacity="0.7" transform="rotate(-22 97 79)" />
          <circle cx="97" cy="79" r="2.8" fill="#ffffff" />
        </g>
      );
    }

    if (id === 'ankita') {
      return (
        <g aria-hidden="true">
          <path
            d="M96 69 L106 74 V85 C106 91 96 96 96 96 C96 96 86 91 86 85 V74 Z"
            fill={`${accent}33`}
            stroke={accent}
            strokeWidth="1.7"
          />
          <polyline
            points="92,82 95,85 101,78"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    // Laptop / Analytics Tablet held neatly on right side
    return (
      <g aria-hidden="true">
        <rect x="85" y="74" width="21" height="15" rx="2.5" fill="#091526" stroke={accent} strokeWidth="1.5" />
        <line x1="89" y1="84" x2="89" y2="80" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="94" y1="84" x2="94" y2="77" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="99" y1="84" x2="99" y2="79" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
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
      {/* Subtle Studio Rim Glow */}
      <div
        aria-hidden="true"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[74%] h-[68%] rounded-full blur-2xl opacity-30 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${accent} 0%, transparent 72%)` }}
      />

      <motion.svg
        viewBox={isRestingOnCard ? '0 0 156 156' : '0 0 128 156'}
        className="w-full h-full overflow-visible relative z-10 drop-shadow-[0_14px_20px_rgba(0,0,0,0.55)]"
        animate={floatAnim}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <radialGradient id={`${uid}-skin`} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor={look.skinHi} />
            <stop offset="65%" stopColor={look.skinMid} />
            <stop offset="100%" stopColor={look.skinShadow} />
          </radialGradient>
          <linearGradient id={`${uid}-jacket`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={look.jacketHi} />
            <stop offset="100%" stopColor={look.jacketLo} />
          </linearGradient>
          <linearGradient id={`${uid}-pants`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090f1a" />
          </linearGradient>
          <radialGradient id={`${uid}-pedestal`} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.48" />
            <stop offset="72%" stopColor={accent} stopOpacity="0.14" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-orb`} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor={accent} />
            <stop offset="100%" stopColor="#1c0a04" />
          </radialGradient>
        </defs>

        {/* Clean 3D Floor Showcase Platform */}
        <g transform={isRestingOnCard ? 'translate(8, 0)' : 'translate(0, 0)'}>
          <ellipse cx="64" cy="144" rx="40" ry="8" fill={`url(#${uid}-pedestal)`} />
          <ellipse cx="64" cy="141" rx="32" ry="5.5" fill="#071222" stroke={accent} strokeWidth="1.3" strokeOpacity="0.7" />
        </g>

        <g transform={isRestingOnCard ? 'translate(4, 0)' : 'translate(0, 0)'}>
          {/* Ground Shadow */}
          <ellipse cx="63" cy="139" rx="18" ry="3.2" fill="#000000" opacity="0.6" />

          {/* Back Hair for Long Style */}
          {renderHairBack()}

          {/* Trousers / Jeans + Modern Sneakers */}
          <path d="M51 94 L46 131 L55 132 L60 98 Z" fill={`url(#${uid}-pants)`} />
          <path d="M74 94 L79 131 L70 132 L65 98 Z" fill={`url(#${uid}-pants)`} />
          {/* Stylish Sneakers */}
          <rect x="42" y="130" width="15" height="6.5" rx="3" fill="#0f172a" stroke={accent} strokeWidth="1.2" />
          <line x1="44" y1="135" x2="55" y2="135" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.75" />
          <rect x="69" y="130" width="15" height="6.5" rx="3" fill="#0f172a" stroke={accent} strokeWidth="1.2" />
          <line x1="71" y1="135" x2="82" y2="135" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.75" />

          {/* Left Arm (Relaxed Standing Stance) */}
          <path
            d="M44 56 C37 64, 34 78, 36 92 L43 92 C42 80, 44 69, 48 63 Z"
            fill={`url(#${uid}-jacket)`}
            stroke={accent}
            strokeOpacity="0.4"
            strokeWidth="1"
          />
          <circle cx="39.5" cy="94" r="4" fill={`url(#${uid}-skin)`} />

          {/* Torso — Tailored Modern Tech Jacket / Hoodie */}
          <path
            d={look.female
              ? 'M45 55 Q63 51 81 55 L83 66 L76 96 L50 96 L43 66 Z'
              : 'M43 54 Q63 50 83 54 L85 67 L77 96 L49 96 L41 67 Z'}
            fill={`url(#${uid}-jacket)`}
            stroke={accent}
            strokeOpacity="0.65"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Inner Shirt V-Neck Collar & Accent Trim */}
          <polygon points="56,54 70,54 63,72" fill={look.shirt} />
          <line x1="63" y1="72" x2="63" y2="95" stroke={accent} strokeWidth="1.4" strokeOpacity="0.7" />
          <rect x="49" y="54" width="3" height="16" rx="1.5" fill={accent} opacity="0.65" />
          <rect x="74" y="54" width="3" height="16" rx="1.5" fill={accent} opacity="0.65" />

          {/* Right Arm — Either Resting Naturally on Dossier Card OR Holding Specialty Item */}
          {isRestingOnCard ? (
            <g aria-label="Founder right arm resting cleanly on Founder card">
              <path
                d="M82 56 C98 63, 118 67, 138 68 L138 75 C115 74, 96 71, 80 64 Z"
                fill={`url(#${uid}-jacket)`}
                stroke={accent}
                strokeOpacity="0.6"
                strokeWidth="1.2"
              />
              {/* Natural Warm Human Hand resting cleanly over card edge */}
              <path
                d="M135 67 C142 66, 149 69, 148 73 C147 76, 140 77, 134 75 Z"
                fill={`url(#${uid}-skin)`}
              />
              <line x1="140" y1="70" x2="146" y2="70.5" stroke={look.skinShadow} strokeWidth="0.9" strokeLinecap="round" />
              <line x1="140" y1="73" x2="146" y2="73" stroke={look.skinShadow} strokeWidth="0.9" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <path
                d="M82 56 C89 65, 93 76, 90 90 L83 89 C85 78, 82 69, 78 63 Z"
                fill={`url(#${uid}-jacket)`}
                stroke={accent}
                strokeOpacity="0.4"
                strokeWidth="1"
              />
              <circle cx="86.5" cy="91.5" r="3.9" fill={`url(#${uid}-skin)`} />
              {renderAccessoryProp()}
            </g>
          )}

          {/* Neck */}
          <rect x="57.5" y="44" width="11" height="11" rx="4" fill={look.skinShadow} />

          {/* Sculpted 3D Human Head */}
          <ellipse cx="47.5" cy="34" rx="2.8" ry="4" fill={look.skinMid} />
          <ellipse cx="78.5" cy="34" rx="2.8" ry="4" fill={look.skinMid} />
          <rect x="48" y="18" width="30" height="31" rx="14" fill={`url(#${uid}-skin)`} />

          {/* Expressive Human Eyes, Eyebrows & Smile */}
          <path d="M53.5 29.5 Q56.5 27.8 59.5 29.3" stroke={look.hair} strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <path d="M66.5 29.3 Q69.5 27.8 72.5 29.5" stroke={look.hair} strokeWidth="1.4" strokeLinecap="round" fill="none" />

          <circle cx="56.5" cy="33" r="2.2" fill="#1e293b" />
          <circle cx="57.2" cy="32.3" r="0.8" fill="#ffffff" />
          <circle cx="69.5" cy="33" r="2.2" fill="#1e293b" />
          <circle cx="70.2" cy="32.3" r="0.8" fill="#ffffff" />

          {/* Subtle Nose Shadow & Confident Human Smile */}
          <path d="M63 34 L63 37.5" stroke={look.skinShadow} strokeWidth="1.1" strokeLinecap="round" />
          <path
            d="M58.5 41.2 Q63 44.5 67.5 41.2"
            stroke="#9f4a37"
            strokeWidth="1.7"
            strokeLinecap="round"
            fill="none"
          />

          {/* Smart Minimalist Eyeglasses (for Anil & Pranav) */}
          {look.glasses && (
            <g stroke={accent} strokeWidth="1.25" fill="rgba(255,255,255,0.08)">
              <rect x="51.5" y="29.8" width="9.5" height="6.8" rx="2.2" />
              <rect x="65" y="29.8" width="9.5" height="6.8" rx="2.2" />
              <line x1="61" y1="33" x2="65" y2="33" />
            </g>
          )}

          {/* Stylish Human Hair Overlay */}
          {renderHairFront()}
        </g>
      </motion.svg>
    </div>
  );
}
