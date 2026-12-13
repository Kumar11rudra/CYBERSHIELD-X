import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, useReducedMotion } from 'framer-motion';
import Tilt3DCard from '../common/Tilt3DCard';
import { CATEGORIES, getAllTools } from '../toolkit/toolConfig';
import { getCategoryTheme, CATEGORY_ARCHETYPE_MAP } from '../toolkit/cards/toolThemes';
import AnimatedToolAvatar from '../toolkit/cards/AnimatedToolAvatar';
import {
  ChevronRight,
  Globe,
  Radio,
  ShieldAlert,
  Bug,
  Radar,
  Search,
  Cloud,
  KeyRound,
  Lock,
  Smartphone,
  Box,
  Package,
  Biohazard,
  HardDrive,
  Cpu,
  Wifi,
  Mail,
  Fish,
  Bot,
  EyeOff,
  Siren,
  Activity,
  ClipboardCheck,
  Binary,
  Wrench,
  Flame,
} from 'lucide-react';

const CATEGORY_ICON_COMPONENTS = {
  [CATEGORIES.RECON]: Globe,
  [CATEGORIES.DNS_NET]: Radio,
  [CATEGORIES.WEB]: ShieldAlert,
  [CATEGORIES.VULN]: Bug,
  [CATEGORIES.INTEL]: Radar,
  [CATEGORIES.OSINT]: Search,
  [CATEGORIES.CLOUD]: Cloud,
  [CATEGORIES.API]: KeyRound,
  [CATEGORIES.AUTH_IDENTITY]: Lock,
  [CATEGORIES.MOBILE]: Smartphone,
  [CATEGORIES.CONTAINER]: Box,
  [CATEGORIES.DEVSECOPS]: Package,
  [CATEGORIES.MALWARE]: Biohazard,
  [CATEGORIES.FORENSICS]: HardDrive,
  [CATEGORIES.REVERSE]: Cpu,
  [CATEGORIES.WIRELESS]: Wifi,
  [CATEGORIES.EMAIL]: Mail,
  [CATEGORIES.SOCIAL_PHISHING]: Fish,
  [CATEGORIES.AI]: Bot,
  [CATEGORIES.AI_CYBER_TOOLS]: Flame,
  [CATEGORIES.PRIVACY]: EyeOff,
  [CATEGORIES.INCIDENT]: Siren,
  [CATEGORIES.MONITORING]: Activity,
  [CATEGORIES.COMPLIANCE]: ClipboardCheck,
  [CATEGORIES.UTILITIES]: Binary,
};

const CATEGORY_DESCS = {
  [CATEGORIES.RECON]: 'Map network boundaries, scan ports, discover hostnames, and lookup registry records.',
  [CATEGORIES.DNS_NET]: 'Resolve DNS structures, identify name server topology, and trace routing hops.',
  [CATEGORIES.WEB]: 'Audit HTTP configurations, inspect active TLS certificates, and identify web server risk factors.',
  [CATEGORIES.VULN]: 'Analyze daemon versions, scan configuration blueprints, and plan CVE remediation.',
  [CATEGORIES.INTEL]: 'Cross-examine target nodes against known security abuse feeds and IP reputation lists.',
  [CATEGORIES.OSINT]: 'Query public internet indexes, leak databases, and exposed metadata registries.',
  [CATEGORIES.CLOUD]: 'Audit AWS, GCP, and Azure public configuration buckets and IAM permission exposures.',
  [CATEGORIES.API]: 'Analyze REST endpoint patterns, map parameters, and detect broken access controls.',
  [CATEGORIES.AUTH_IDENTITY]: 'Verify credential leak records, audit password strengths, and decode authentication tokens.',
  [CATEGORIES.MOBILE]: 'Decompile mobile packages (APK/IPA) and analyze embedded API keys and parameters.',
  [CATEGORIES.CONTAINER]: 'Scan container layers and verify Kubernetes namespace isolation boundaries.',
  [CATEGORIES.DEVSECOPS]: 'Audit package dependency graphs and check lock files for software vulnerabilities.',
  [CATEGORIES.MALWARE]: 'Inspect execution headers, extract strings, and check files against virus feeds.',
  [CATEGORIES.FORENSICS]: 'Recover deleted sectors, carve raw disk images, and audit volatile memory frames.',
  [CATEGORIES.REVERSE]: 'Decompile binary instructions, trace registers, and inspect raw assembly paths.',
  [CATEGORIES.WIRELESS]: 'Analyze wireless beacon frames, check handshake strengths, and map local signals.',
  [CATEGORIES.EMAIL]: 'Audit SPF, DKIM, and DMARC configurations to check for spoofing vectors.',
  [CATEGORIES.SOCIAL_PHISHING]: 'Identify suspect domain markers, brand hijacking parameters, and credential harvest templates.',
  [CATEGORIES.AI]: 'Audit model prompts, detect prompt injections, and verify output guardrails.',
  [CATEGORIES.AI_CYBER_TOOLS]: 'Launch dedicated AI-operated security websites, LLM red-team arenas, and AI web/ML vulnerability scanners.',
  [CATEGORIES.PRIVACY]: 'Verify encryption settings, audit cookies, and identify metadata leakage.',
  [CATEGORIES.INCIDENT]: 'Coordinate playbooks, trace attack paths, and assemble remediation check-lists.',
  [CATEGORIES.MONITORING]: 'Audit system logs, detect suspicious traffic patterns, and trace anomalous processes.',
  [CATEGORIES.COMPLIANCE]: 'Assess configuration controls against SOC2, ISO27001, and NIST frameworks.',
  [CATEGORIES.UTILITIES]: 'Client-side JWT decoding, Base64 conversion, and text heuristics toolkits.',
};

const HIGH_DEMAND_CATEGORIES = new Set([
  CATEGORIES.RECON,
  CATEGORIES.VULN,
  CATEGORIES.INTEL,
  CATEGORIES.MALWARE,
  CATEGORIES.FORENSICS,
  CATEGORIES.DEVSECOPS,
  CATEGORIES.AI,
  CATEGORIES.AI_CYBER_TOOLS,
  CATEGORIES.WEB,
]);

export default function NexusCategoryGrid({ onAlternatives, onSelectCategory, onExploreAll }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const tools = getAllTools();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {Object.values(CATEGORIES).map((catName) => {
        const catTools = tools.filter((t) => t.category === catName);
        const CategoryIcon = CATEGORY_ICON_COMPONENTS[catName] || Wrench;
        const desc = CATEGORY_DESCS[catName] || 'Security diagnostic tools and automated analysis.';
        const theme = getCategoryTheme(catName);
        const archetype = CATEGORY_ARCHETYPE_MAP[catName] || 'Cyber Scout';
        const isHighDemand = HIGH_DEMAND_CATEGORIES.has(catName);

        const handleCategoryClick = () => {
          if (!user) {
            navigate('/login?returnTo=%2Fdashboard');
            return;
          }
          if (onAlternatives) {
            onAlternatives(catTools[0] || { id: catName.toLowerCase(), name: catName, category: catName });
          }
          if (onSelectCategory) {
            onSelectCategory(catName);
          } else if (!onAlternatives) {
            navigate('/dashboard');
          }
        };

        return (
          <Tilt3DCard
            as="article"
            key={catName}
            maxTilt={7}
            glareColor={isHighDemand ? 'rgba(251, 191, 36, 0.28)' : 'rgba(0, 212, 255, 0.28)'}
            role="button"
            tabIndex={0}
            onClick={handleCategoryClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCategoryClick();
              }
            }}
            style={{
              borderColor: isHighDemand ? 'rgba(251, 191, 36, 0.35)' : 'rgba(0, 191, 255, 0.22)',
            }}
            className="cursor-pointer p-5 sm:p-6 rounded-2xl border bg-[#0a1428]/95 hover:bg-[#0d1a34] transition-colors duration-200 group flex flex-col justify-between shadow-[0_12px_28px_rgba(0,0,0,0.45)] hover:shadow-[0_16px_36px_rgba(0,191,255,0.2)] focus:outline-none focus:ring-2 focus:ring-cyan-400"
          >
            <div>
              {/* Category Card Header with 3D Animated Face */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <span
                    className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 group-hover:scale-105 transition-transform inline-flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <CategoryIcon size={20} strokeWidth={1.8} style={{ color: theme.accent }} />
                  </span>
                  <div className="flex flex-col gap-1 items-start">
                    <span
                      style={{
                        background: theme.badgeBg,
                        borderColor: theme.badgeBorder,
                        color: theme.badgeText,
                      }}
                      className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 uppercase tracking-wider"
                    >
                      <span
                        style={{ background: theme.accent }}
                        className="w-1.5 h-1.5 rounded-full"
                      />
                      <span>
                        {catTools.length} {catTools.length === 1 ? 'MODEL' : 'MODELS'}
                      </span>
                    </span>
                    {isHighDemand && (
                      <span className="text-[8px] font-mono font-extrabold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/35 uppercase tracking-wider flex items-center gap-1">
                        <Flame size={9} strokeWidth={2.2} className="shrink-0" />
                        <span>HIGH DEMAND</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Approved Expressive 3D Character Avatar with Floating Animation */}
                <motion.div
                  className="shrink-0 drop-shadow-[0_4px_12px_rgba(0,0,0,0.3)]"
                  whileHover={shouldReduceMotion ? {} : { scale: 1.15, rotate: [0, -3, 3, 0] }}
                  transition={{ duration: 0.3 }}
                >
                  <AnimatedToolAvatar archetype={archetype} accent={theme.accent} size={48} />
                </motion.div>
              </div>

              {/* Title & Description */}
              <h3 className="text-sm font-bold text-white tracking-tight mb-2 group-hover:text-cyan-400 transition-colors uppercase font-mono">
                {catName}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                {desc}
              </p>
            </div>

            {/* Action link */}
            <div
              style={{ color: theme.accent }}
              className="text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 pt-2 border-t border-slate-800/80 group-hover:translate-x-1 transition-transform"
            >
              <span>Explore Capability</span>
              <ChevronRight size={13} />
            </div>
          </Tilt3DCard>
        );
      })}

      {/* 3D Workstation Action Tile filling trailing empty row columns beside Utilities */}
      <Tilt3DCard
        as="div"
        maxTilt={4}
        glareColor="rgba(0, 212, 255, 0.28)"
        onClick={() => {
          if (onExploreAll) {
            onExploreAll();
          } else {
            navigate(user ? '/dashboard' : '/login?returnTo=%2Fdashboard');
          }
        }}
        className="md:col-span-1 lg:col-span-2 xl:col-span-3 cursor-pointer p-6 sm:p-8 rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-[#0c1d3d]/95 via-[#071329]/95 to-[#030917] hover:border-cyan-400/70 transition-colors duration-200 flex flex-col justify-between gap-5 shadow-[0_14px_34px_rgba(0,191,255,0.14)] hover:shadow-[0_18px_40px_rgba(0,191,255,0.24)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            100+ Security Tools • 25 Domains • 97 Free & Working
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-300 font-bold">
            Zero-Trust Protected Workstation
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-lg sm:text-xl font-black text-white font-mono uppercase tracking-wide">
              Launch Complete Security Command Center
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Open interactive Web Scanners, External AI Security Scanners, Built-in AI Analyzers, and Open-Source CLI Repositories organized cleanly by operational tier.
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onExploreAll) {
                onExploreAll();
              } else {
                navigate(user ? '/dashboard' : '/login?returnTo=%2Fdashboard');
              }
            }}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 text-slate-950 font-mono font-black text-xs uppercase tracking-widest shadow-[0_0_24px_rgba(0,212,255,0.35)] hover:opacity-95 transition-opacity cursor-pointer"
          >
            <span>Explore All Security Tools →</span>
          </button>
        </div>
      </Tilt3DCard>
    </div>
  );
}
