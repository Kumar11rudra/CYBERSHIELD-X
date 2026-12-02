import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import BrandLogo from '../common/BrandLogo';

const FALLING_SHIELDS = [
  { left: '12%', delay: 0, duration: 9, size: 18 },
  { left: '28%', delay: 2.2, duration: 11, size: 14 },
  { left: '52%', delay: 4.5, duration: 10, size: 16 },
  { left: '72%', delay: 1.4, duration: 12, size: 20 },
  { left: '86%', delay: 3.6, duration: 9.5, size: 15 },
];

export default function AuthShowcasePanel({
  variant = 'emerald',
  badgeText = 'CYBERSHIELD X v63.5.4',
  headingPrimary = 'SECURE',
  headingAccent = 'ACCESS',
  subtitle = 'Authenticate to enter the zero-trust cybersecurity operations workstation.',
  footerLeftTitle = 'NETWORK: SECURE',
  footerLeftSub = 'Encrypted zero-trust session',
  stats = null,
}) {
  const isCrimson = variant === 'crimson';
  const strokeColor = isCrimson ? '#ef4444' : '#00ff88';

  return (
    <motion.div
      initial={{ opacity: 0, x: -32 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      className={`hidden lg:flex w-1/2 relative bg-[#020814] flex-col items-center justify-center p-12 border-r overflow-hidden ${
        isCrimson ? 'border-red-500/20' : 'border-cyber-green/15'
      }`}
    >
      {/* Subtle falling pure-shield silhouettes (zero square frames or borders) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {FALLING_SHIELDS.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: ['0vh', '105vh'], opacity: [0, 0.22, 0.22, 0] }}
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: item.left }}
            className="absolute -top-8"
          >
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2L20 5V11C20 16.5 12 21.5 12 21.5C12 21.5 4 16.5 4 11V5L12 2Z"
                stroke={strokeColor}
                strokeWidth="1.5"
                fill="none"
              />
            </svg>
          </motion.div>
        ))}
      </div>

      {/* Circular radial aura behind the main BrandLogo (no square corner clipping) */}
      <div className="relative z-10 flex flex-col items-center">
        <div
          className={`absolute w-56 h-56 rounded-full blur-3xl pointer-events-none ${
            isCrimson ? 'bg-red-500/20' : 'bg-emerald-400/20'
          }`}
          aria-hidden="true"
        />
        <motion.div
          animate={{ y: [-8, 8, -8] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 overflow-visible"
        >
          <Link to="/" className="hover:scale-105 transition-transform block">
            <BrandLogo size={156} />
          </Link>
        </motion.div>
      </div>

      <div className="z-10 mt-10 text-center max-w-md">
        <div className="inline-flex items-center gap-2 mb-4">
          <span
            className={`font-mono text-xs font-bold px-3 py-1 rounded-full border tracking-wider ${
              isCrimson
                ? 'bg-red-500/10 text-red-400 border-red-500/30'
                : 'bg-cyber-green/10 text-cyber-green border-cyber-green/30'
            }`}
          >
            {badgeText}
          </span>
        </div>
        <h2 className="font-display text-4xl font-black text-white tracking-widest mb-4 uppercase">
          {headingPrimary} <br />
          <span className={isCrimson ? 'text-red-400' : 'text-cyber-green'}>{headingAccent}</span>
        </h2>
        <p className="font-mono text-xs sm:text-sm text-cyber-muted leading-relaxed">{subtitle}</p>

        {Array.isArray(stats) && stats.length > 0 && (
          <div className="grid grid-cols-2 gap-3 w-full max-w-sm mx-auto mt-7">
            {stats.map((s) => (
              <div key={s.label} className="bg-white/[0.02] border border-white/10 p-3.5 rounded-xl">
                <div className="font-mono text-cyber-green text-sm font-bold">{s.value}</div>
                <div className="font-mono text-[9px] text-cyber-muted uppercase mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        className={`hidden xl:block absolute bottom-7 left-8 border-l pl-4 ${
          isCrimson ? 'border-red-500/40' : 'border-cyber-green/40'
        }`}
      >
        <p className={`font-mono text-[10px] tracking-[0.28em] mb-0.5 ${isCrimson ? 'text-red-400' : 'text-cyber-green'}`}>
          {footerLeftTitle}
        </p>
        <p className="font-mono text-[10px] text-cyber-muted tracking-[0.22em] uppercase">{footerLeftSub}</p>
      </div>
    </motion.div>
  );
}
