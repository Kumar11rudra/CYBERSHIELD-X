import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

// Animated 3D Standing Character Card (Figure Above + Details Placard Below)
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

      <div className="flex items-center justify-between text-[9px] font-mono tracking-widest border-b border-white/10 pb-1.5 relative z-10">
        <span className="text-white/85 font-bold uppercase">ID: {memberId}</span>
        <span className="inline-flex items-center gap-1.5 text-[#00ff88] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
          ● ONLINE
        </span>
      </div>

      <div className="relative flex flex-col items-center justify-end pt-2 pb-1 z-10">
        <CyberOperative3D
          id={member.id}
          accent={style.hex}
          pose="standing"
          size={132}
        />
      </div>

      <div className="flex flex-col items-center text-center space-y-1.5 relative z-10 bg-[#030b1a]/80 border border-white/10 rounded-xl p-2.5">
        <h3 className="font-display text-sm sm:text-base font-black text-white uppercase tracking-wider group-hover:text-[#00bfff] transition-colors w-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          {member.name}
        </h3>

        <span className={`inline-block text-[9px] font-mono uppercase font-bold tracking-widest px-2 py-0.5 rounded border shadow-sm ${style.badge}`}>
          {member.role}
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

  const founder = TEAM.find(t => t.isFounder);
  const coreMembers = TEAM.filter(t => !t.isFounder);

  return (
    <div className="w-full min-h-screen bg-[#020814] text-cyber-text font-mono relative overflow-x-hidden flex flex-col justify-between selection:bg-cyan-500/30">
      {/* Lightweight Static Grid Backdrop */}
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
      <main className="max-w-7xl mx-auto w-full relative z-10 flex flex-col my-auto space-y-6 px-3 sm:px-6 py-8 sm:py-10">
        {/* Clean Header Section (No top header bar, no redundant 3D Operative pill) */}
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-black tracking-tight text-white uppercase">
            OUR <span className="text-[#00bfff] drop-shadow-[0_0_12px_rgba(0,191,255,0.4)]">CORE TEAM</span>
          </h1>
          <p className="text-xs text-cyber-muted max-w-xl mx-auto uppercase tracking-wider leading-relaxed">
            The analysts, engineers, and visionaries securing the CyberShield X platform.
          </p>
        </div>

        {/* CENTERED FOUNDER SHOWCASE: Animated Human Character Left + Centered Card Right (Zero Admin Link, Single Founder Label) */}
        {founder && (() => {
          const style = COLOR_MAP[founder.color];
          return (
            <div className="flex flex-col items-center justify-center w-full">
              <div
                data-testid="founder-3d-showcase"
                className="relative flex flex-col md:flex-row items-center justify-center mx-auto w-full max-w-2xl"
              >
                <div className="relative z-30 md:-mr-8 mb-[-14px] md:mb-0 pointer-events-none shrink-0 flex items-end justify-center">
                  <CyberOperative3D
                    id={founder.id}
                    accent={style.hex}
                    pose="resting-on-card"
                    size={166}
                  />
                </div>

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
                    border rounded-2xl p-6 md:pl-10 transition-colors duration-200 text-center shadow-2xl overflow-hidden
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400
                    ${style.border} ${style.hoverBorder} ${style.glow} ${style.hoverGlow}
                  `}
                >
                  <HudBrackets colorStyle={style} />

                  <div className="flex items-center justify-end text-[9px] text-cyber-muted uppercase tracking-widest mb-2">
                    <span className="inline-flex items-center gap-1.5 text-[#00ff88] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
                      ● ONLINE
                    </span>
                  </div>

                  <div className="space-y-2.5 relative z-10 flex flex-col items-center text-center">
                    <h2 className="text-2xl sm:text-3xl font-display font-black text-white uppercase tracking-wide group-hover:text-[#00bfff] transition-colors">
                      {founder.name}
                    </h2>

                    <span className="text-[10px] font-mono px-3 py-1 rounded-full border border-[#00bfff]/40 bg-[#00bfff]/15 text-[#00bfff] uppercase font-bold tracking-widest">
                      {founder.clearance}
                    </span>

                    <p className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
                      Cybersecurity Analyst
                    </p>

                    <p className="text-[11px] text-slate-300 uppercase tracking-wider leading-relaxed bg-black/35 border border-white/10 rounded-lg px-4 py-2 w-full">
                      {founder.focus}
                    </p>
                  </div>

                  <div className="mt-4 pt-2.5 border-t border-white/10 flex items-center justify-center text-[10px] font-mono relative z-10">
                    <span className="text-[#00bfff] font-bold uppercase inline-flex items-center gap-1">
                      VIEW PROFILE →
                    </span>
                  </div>
                </Tilt3DCard>
              </div>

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

        {/* 5 CORE TEAM ANIMATED CHARACTER SHOWPIECES */}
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

      {/* DOSSIER DIALOG MODAL */}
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

              <div className="flex flex-col sm:flex-row items-center gap-4 mb-5 border-b border-white/10 pb-4 text-center sm:text-left">
                <CyberOperative3D
                  id={selectedMember.id}
                  accent={COLOR_MAP[selectedMember.color]?.hex || '#00bfff'}
                  pose="standing"
                  size={102}
                />
                <div>
                  <h3 className="font-display text-xl font-black text-white uppercase">{selectedMember.name}</h3>
                  <p className="text-xs font-bold uppercase tracking-wider mt-0.5" style={{ color: COLOR_MAP[selectedMember.color]?.hex || '#00bfff' }}>
                    {selectedMember.role}
                  </p>
                  <p className="text-[10px] text-cyber-muted uppercase mt-1">
                    {selectedMember.focus}
                  </p>
                </div>
              </div>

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
