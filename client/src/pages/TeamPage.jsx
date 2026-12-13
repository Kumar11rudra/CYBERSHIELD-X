import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Key } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import Tilt3DCard from '../components/common/Tilt3DCard';
import CyberOperative3D from '../components/team/CyberOperative3D';

const TEAM = [
  {
    id: 'anil-kumar',
    name: 'Anil Kumar',
    role: 'Founder & Cybersecurity Analyst',
    color: '00bfff',
    isFounder: true,
    initials: 'AK',
    clearance: 'FOUNDER & LEAD',
    status: 'ONLINE',
    focus: 'THREAT INTELLIGENCE & CORE ARCHITECTURE'
  },
  {
    id: 'suryansh',
    name: 'Suryansh',
    role: 'Data Analyst',
    color: '00ff88',
    initials: 'SY',
    clearance: 'CORE SPECIALIST',
    status: 'ONLINE',
    focus: 'DATA INTELLIGENCE & THREAT ANALYSIS'
  },
  {
    id: 'aryan-patel',
    name: 'Aryan Patel',
    role: 'AI & Machine Learning',
    color: 'ff8c00',
    initials: 'AP',
    clearance: 'CORE SPECIALIST',
    status: 'ONLINE',
    focus: 'AI SECURITY MODELS & THREAT DETECTION'
  },
  {
    id: 'pranav',
    name: 'Pranav',
    role: 'Data Analyst',
    color: 'b400ff',
    initials: 'PR',
    clearance: 'CORE SPECIALIST',
    status: 'ONLINE',
    focus: 'DATA ANALYTICS & SECURITY TELEMETRY'
  },
  {
    id: 'ankita',
    name: 'Ankita',
    role: 'Network Analyst',
    color: 'ff2244',
    initials: 'AN',
    clearance: 'CORE SPECIALIST',
    status: 'ONLINE',
    focus: 'NETWORK SECURITY & DIGITAL FORENSICS'
  },
  {
    id: 'sushant',
    name: 'Sushant',
    role: 'Data Analyst',
    color: '00ff88',
    initials: 'SU',
    clearance: 'CORE SPECIALIST',
    status: 'ONLINE',
    focus: 'DATA ANALYTICS & THREAT CORRELATION'
  }
];

const COLOR_MAP = {
  '00bfff': {
    hex: '#00bfff',
    glare: 'rgba(0, 191, 255, 0.28)',
    border: 'border-[#00bfff]/40',
    hoverBorder: 'hover:border-[#00bfff]',
    glow: 'shadow-[0_14px_34px_rgba(0,191,255,0.2)]',
    hoverGlow: 'hover:shadow-[0_18px_40px_rgba(0,191,255,0.38)]',
    text: 'text-[#00bfff]',
    bg: 'bg-[#00bfff]/10',
    badge: 'bg-[#00bfff]/15 text-[#00bfff] border-[#00bfff]/30'
  },
  '00ff88': {
    hex: '#00ff88',
    glare: 'rgba(0, 255, 136, 0.26)',
    border: 'border-[#00ff88]/40',
    hoverBorder: 'hover:border-[#00ff88]',
    glow: 'shadow-[0_14px_34px_rgba(0,255,136,0.18)]',
    hoverGlow: 'hover:shadow-[0_18px_40px_rgba(0,255,136,0.34)]',
    text: 'text-[#00ff88]',
    bg: 'bg-[#00ff88]/10',
    badge: 'bg-[#00ff88]/15 text-[#00ff88] border-[#00ff88]/30'
  },
  'ff8c00': {
    hex: '#ff8c00',
    glare: 'rgba(255, 140, 0, 0.26)',
    border: 'border-[#ff8c00]/40',
    hoverBorder: 'hover:border-[#ff8c00]',
    glow: 'shadow-[0_14px_34px_rgba(255,140,0,0.18)]',
    hoverGlow: 'hover:shadow-[0_18px_40px_rgba(255,140,0,0.34)]',
    text: 'text-[#ff8c00]',
    bg: 'bg-[#ff8c00]/10',
    badge: 'bg-[#ff8c00]/15 text-[#ff8c00] border-[#ff8c00]/30'
  },
  'b400ff': {
    hex: '#b400ff',
    glare: 'rgba(180, 0, 255, 0.26)',
    border: 'border-[#b400ff]/40',
    hoverBorder: 'hover:border-[#b400ff]',
    glow: 'shadow-[0_14px_34px_rgba(180,0,255,0.18)]',
    hoverGlow: 'hover:shadow-[0_18px_40px_rgba(180,0,255,0.34)]',
    text: 'text-[#b400ff]',
    bg: 'bg-[#b400ff]/10',
    badge: 'bg-[#b400ff]/15 text-[#b400ff] border-[#b400ff]/30'
  },
  'ff2244': {
    hex: '#ff2244',
    glare: 'rgba(255, 34, 68, 0.26)',
    border: 'border-[#ff2244]/40',
    hoverBorder: 'hover:border-[#ff2244]',
    glow: 'shadow-[0_14px_34px_rgba(255,34,68,0.18)]',
    hoverGlow: 'hover:shadow-[0_18px_40px_rgba(255,34,68,0.34)]',
    text: 'text-[#ff2244]',
    bg: 'bg-[#ff2244]/10',
    badge: 'bg-[#ff2244]/15 text-[#ff2244] border-[#ff2244]/30'
  }
};

// Cyber Bracket HUD Element
const HudBrackets = ({ colorStyle }) => (
  <>
    <div className={`absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 ${colorStyle.border} pointer-events-none rounded-tl-xs z-20`} />
    <div className={`absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 ${colorStyle.border} pointer-events-none rounded-tr-xs z-20`} />
    <div className={`absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 ${colorStyle.border} pointer-events-none rounded-bl-xs z-20`} />
    <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 ${colorStyle.border} pointer-events-none rounded-br-xs z-20`} />
  </>
);

// 3D Standing Operative Showcase Card (Figure Standing Above + Details Placard Below)
const CoreTeamCard = ({ member, onClick }) => {
  const style = COLOR_MAP[member.color] || COLOR_MAP['00bfff'];
  const memberId = member.name.split(' ')[0].toUpperCase();

  return (
    <Tilt3DCard
      as="article"
      role="button"
      tabIndex={0}
      maxTilt={8}
      glareColor={style.glare}
      onClick={() => onClick(member)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(member);
        }
      }}
      data-testid={`team-card-${member.id}`}
      className={`
        group cursor-pointer bg-gradient-to-b from-[#0b1930]/95 via-[#061022]/98 to-[#020814]
        border rounded-2xl p-4 flex flex-col justify-between transition-colors duration-200 overflow-hidden
        min-h-[372px] w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400
        ${style.border} ${style.hoverBorder} ${style.glow} ${style.hoverGlow}
      `}
    >
      <HudBrackets colorStyle={style} />

      {/* Subtle Scanline Texture */}
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.6)_51%)] [background-size:100%_4px]" />

      {/* TOP METADATA: ID & ONLINE STATUS */}
      <div className="flex items-center justify-between text-[9px] font-mono tracking-widest border-b border-white/10 pb-1.5 relative z-10">
        <span className="text-white/85 font-bold uppercase">ID: {memberId}</span>
        <span className="inline-flex items-center gap-1.5 text-[#00ff88] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
          ● ONLINE
        </span>
      </div>

      {/* 3D STANDING FIGURE STAGE */}
      <div className="relative flex flex-col items-center justify-end pt-2 pb-1 z-10 [transform:translateZ(18px)]">
        <CyberOperative3D
          id={member.id}
          accent={style.hex}
          initials={member.initials}
          pose="standing"
          size={128}
        />
      </div>

      {/* DETAILS PLACARD BELOW STANDING FIGURE */}
      <div className="flex flex-col items-center text-center space-y-1.5 relative z-10 bg-[#030b1a]/80 border border-white/10 rounded-xl p-2.5">
        <h3 className="font-display text-sm sm:text-base font-black text-white uppercase tracking-wider group-hover:text-[#00bfff] transition-colors w-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          {member.name}
        </h3>

        <span className={`inline-block text-[9px] font-mono uppercase font-bold tracking-widest px-2 py-0.5 rounded border shadow-sm ${style.badge}`}>
          [ {member.role.toUpperCase()} ]
        </span>

        <p className="text-[9px] sm:text-[10px] text-cyber-muted font-mono uppercase tracking-wider leading-tight line-clamp-2 min-h-[26px]">
          {member.focus}
        </p>

        <div className="w-full pt-1.5 border-t border-white/10 flex items-center justify-between text-[9px] font-mono text-cyber-muted">
          <span className="uppercase tracking-wider">
            <strong className="text-white font-bold">{member.clearance}</strong>
          </span>
          <span className={`${style.text} inline-flex items-center gap-1 font-bold uppercase tracking-wider`}>
            VIEW PROFILE →
          </span>
        </div>
      </div>
    </Tilt3DCard>
  );
};

export default function TeamPage() {
  const [selectedMember, setSelectedMember] = useState(null);
  const navigate = useNavigate();

  const founder = TEAM.find(t => t.isFounder);
  const coreMembers = TEAM.filter(t => !t.isFounder);

  return (
    <div className="w-full min-h-screen bg-[#020814] text-cyber-text font-mono relative overflow-x-hidden flex flex-col justify-between selection:bg-cyan-500/30">
      {/* Standalone Clean Header */}
      <header className="w-full bg-[#020814]/95 border-b border-cyan-500/20 sticky top-0 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-lg p-1"
            title="CyberShield X Homepage"
          >
            <BrandLogo size={28} />
            <div className="flex flex-col">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-white group-hover:text-cyan-400 transition-colors font-mono">
                CYBERSHIELD <span className="text-emerald-400">X</span>
              </span>
              <span className="text-[8px] sm:text-[9px] font-mono tracking-widest text-cyan-500/70 uppercase -mt-0.5 hidden xs:block">
                CYBER DEFENSE
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent hover:border-slate-700 transition-colors"
            >
              Home
            </Link>
          </div>
        </div>
      </header>

      {/* Static Lightweight Cyber Grid (Zero Blur Repaints on Scroll) */}
      <div
        className="fixed inset-0 pointer-events-none opacity-20 z-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 191, 255, 0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 191, 255, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full relative z-10 flex flex-col my-auto space-y-5 px-3 sm:px-6 py-6 sm:py-8">
        {/* HEADER SECTION */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-[#00bfff]/10 border border-[#00bfff]/30 text-[#00bfff] text-[10px] uppercase tracking-[0.3em]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00bfff] animate-pulse" />
            3D OPERATIVE SHOWCASE
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-black tracking-tight text-white uppercase">
            OUR <span className="text-[#00bfff] drop-shadow-[0_0_12px_rgba(0,191,255,0.4)]">CORE TEAM</span>
          </h1>
          <p className="text-xs text-cyber-muted max-w-xl mx-auto uppercase tracking-wider leading-relaxed">
            The analysts, engineers, and visionaries securing the CyberShield X platform.
          </p>
        </div>

        {/* FOUNDER HERO SHOWCASE: 3D Standing Operative Left + Stylish Hand Resting on 3D Card Right */}
        {founder && (() => {
          const style = COLOR_MAP[founder.color];
          return (
            <div className="flex flex-col items-center">
              <div
                data-testid="founder-3d-showcase"
                className="relative flex flex-col md:flex-row items-center justify-center w-full max-w-3xl mx-auto"
              >
                {/* Left 3D Full-Body Operative Character with Right Hand Reaching Over Card Edge */}
                <div className="relative z-30 md:-mr-8 mb-[-12px] md:mb-0 pointer-events-none shrink-0 flex items-end justify-center">
                  <CyberOperative3D
                    id={founder.id}
                    accent={style.hex}
                    initials={founder.initials}
                    pose="resting-on-card"
                    size={168}
                  />
                </div>

                {/* Right 3D Tilted Dossier Card */}
                <Tilt3DCard
                  as="div"
                  role="button"
                  tabIndex={0}
                  maxTilt={6}
                  glareColor={style.glare}
                  onClick={() => setSelectedMember(founder)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedMember(founder);
                    }
                  }}
                  className={`
                    relative group cursor-pointer w-full md:flex-1 bg-gradient-to-br from-[#0b1b35]/95 via-[#061124]/98 to-[#020814]
                    border rounded-2xl p-5 md:pl-10 transition-colors duration-200 text-left shadow-2xl overflow-hidden
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400
                    ${style.border} ${style.hoverBorder} ${style.glow} ${style.hoverGlow}
                  `}
                >
                  <HudBrackets colorStyle={style} />

                  {/* Header Status Bar */}
                  <div className="flex items-center justify-between text-[9px] text-cyber-muted uppercase tracking-widest mb-3 border-b border-white/10 pb-2">
                    <span className="text-[#00bfff] font-bold">★ FOUNDER & LEAD ARCHITECT ★</span>
                    <span className="inline-flex items-center gap-1.5 text-[#00ff88] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
                      ● ONLINE
                    </span>
                  </div>

                  {/* Founder Identity & Specs */}
                  <div className="space-y-2 relative z-10">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h2 className="text-xl sm:text-2xl font-display font-black text-white uppercase tracking-wide group-hover:text-[#00bfff] transition-colors">
                        {founder.name}
                      </h2>
                      <span className="text-[9px] font-mono px-2.5 py-0.5 rounded-full border border-[#00bfff]/40 bg-[#00bfff]/15 text-[#00bfff] uppercase font-bold tracking-wider">
                        FOUNDER & LEAD
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm font-bold text-[#00bfff] uppercase tracking-wider">
                      {founder.role}
                    </p>

                    <p className="text-[11px] text-slate-300 uppercase tracking-wider leading-relaxed bg-black/35 border border-white/10 rounded-lg px-3 py-2">
                      SPECIALIZATION: <strong className="text-white">{founder.focus}</strong>
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] text-cyber-muted font-mono relative z-10">
                    <span>CLEARANCE: <strong className="text-white">{founder.clearance}</strong></span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate('/nexus-admin');
                        }}
                        className="p-1.5 rounded border border-white/10 bg-white/5 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-500/30 transition-all duration-200 inline-flex items-center justify-center shadow-xs"
                        title="Access Passkey"
                        aria-label="Admin Access"
                      >
                        <Key className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[#00bfff] font-bold uppercase inline-flex items-center gap-1">
                        VIEW PROFILE →
                      </span>
                    </div>
                  </div>
                </Tilt3DCard>
              </div>

              {/* Hierarchy Tree Visual Line */}
              <div className="w-[2px] h-5 bg-gradient-to-b from-[#00bfff]/60 via-[#00bfff]/20 to-transparent mt-2" />
            </div>
          );
        })()}

        {/* SECTION BANNER: CORE TEAM */}
        <div className="relative flex items-center justify-center my-1">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10" />
          </div>
          <div className="relative bg-[#020814] px-4 flex items-center gap-2">
            <span className="text-[#00bfff] text-xs">★</span>
            <h2 className="font-display text-xs sm:text-sm font-black tracking-[0.25em] text-white uppercase">
              CORE TEAM <span className="text-cyber-muted font-normal">| THE PEOPLE SECURING CYBERSHIELD X</span>
            </h2>
            <span className="text-[#00bfff] text-xs">★</span>
          </div>
        </div>

        {/* 5 CORE TEAM 3D SHOWPIECES GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 w-full">
          {coreMembers.map((member) => (
            <CoreTeamCard
              key={member.id}
              member={member}
              onClick={setSelectedMember}
            />
          ))}
        </div>
      </main>

      {/* FOOTER METADATA BAR */}
      <footer className="relative z-10 max-w-7xl mx-auto w-full px-4 py-4 mt-2 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[9px] text-cyber-muted font-mono uppercase tracking-widest">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
          CYBERSHIELD X · CORE SECURITY TEAM
        </div>
        <div>
          CYBERSHIELD X LEADERSHIP & ENGINEERING
        </div>
      </footer>

      {/* 3D DOSSIER DIALOG MODAL */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMember(null)}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.94, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 10 }}
              onClick={e => e.stopPropagation()}
              className="bg-[#070f21] border border-[#00bfff]/40 p-6 rounded-2xl max-w-md w-full relative shadow-[0_0_40px_rgba(0,191,255,0.2)] font-mono"
            >
              <button
                onClick={() => setSelectedMember(null)}
                aria-label="Close Team Member Dossier"
                className="absolute top-4 right-4 text-cyber-muted hover:text-white text-lg font-bold w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
              >
                ✕
              </button>

              {/* Dossier Header with Standing 3D Figure */}
              <div className="flex flex-col sm:flex-row items-center gap-4 mb-5 border-b border-white/10 pb-4 text-center sm:text-left">
                <CyberOperative3D
                  id={selectedMember.id}
                  accent={COLOR_MAP[selectedMember.color]?.hex || '#00bfff'}
                  initials={selectedMember.initials}
                  pose="standing"
                  size={102}
                />
                <div>
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <h3 className="font-display text-xl font-black text-white uppercase">{selectedMember.name}</h3>
                    {selectedMember.isFounder && (
                      <span className="text-[8px] bg-[#00bfff]/20 text-[#00bfff] border border-[#00bfff]/40 px-1.5 py-0.5 rounded font-bold uppercase">
                        FOUNDER
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider mt-0.5" style={{ color: COLOR_MAP[selectedMember.color]?.hex || '#00bfff' }}>
                    {selectedMember.role}
                  </p>
                  <p className="text-[10px] text-cyber-muted uppercase mt-1">
                    {selectedMember.focus}
                  </p>
                </div>
              </div>

              {/* Dossier Security Metadata */}
              <div className="space-y-3 font-mono text-xs text-cyber-muted bg-black/40 p-4 rounded-xl border border-white/5">
                <div className="flex justify-between items-center">
                  <span className="uppercase text-[10px] tracking-wider">Role:</span>
                  <span className="text-white uppercase font-bold">{selectedMember.clearance}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="uppercase text-[10px] tracking-wider">Status:</span>
                  <span className="text-[#00ff88] uppercase font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
                    {selectedMember.status}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-white/5 gap-3">
                  <span className="uppercase text-[10px] tracking-wider shrink-0">Specialization:</span>
                  <span className="text-[#00bfff] uppercase font-bold text-[10px] text-right">{selectedMember.focus}</span>
                </div>
              </div>

              <div className="mt-5 text-center text-[10px] text-cyber-muted uppercase tracking-widest">
                CYBERSHIELD X CORE TEAM · VERIFIED
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
