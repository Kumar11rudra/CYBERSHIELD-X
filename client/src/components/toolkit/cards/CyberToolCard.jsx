import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link2, ShieldCheck, AlertCircle, ArrowUpRight, Flame, Zap, ArrowRight, GitBranch, Lock } from 'lucide-react';
import { getCategoryTheme, CATEGORY_ARCHETYPE_MAP } from './toolThemes';
import AnimatedToolAvatar from './AnimatedToolAvatar';
import {
  getAlternativesForTool,
  isToolOnline,
  getOfficialRepository,
  getToolAccessTier,
  getConnectedSourceLabel,
} from './externalAlternatives';

/**
 * 🛡️ CyberToolCard
 * High-fidelity, pastel card presentation matching design img..png authoritative reference.
 *
 * Visual Reference Spec:
 * - 4-column responsive desktop card
 * - Colorful pastel background and border
 * - Top-left category pill with high-contrast category badge
 * - Top-right expressive 3D character/avatar face with props & gestures
 * - Bold left-aligned tool title & concise clamped description
 * - Metadata row: link icon + external tools count, shield/alert + login requirement
 * - Horizontal colored progress / accent bar
 * - Dual Action row: "Open Tool ↗" primary solid pill button + "View Alternatives →" link
 *
 * Architectural Boundary:
 * - Preserves Step 4A/4B test contracts (data-testid="external-badge", card click, alternatives)
 * - Safe external verification routing without sensitive data leakage
 */
function CyberToolCard({
  tool = {},
  onOpen,
  onAlternatives,
  className = '',
}) {
  const shouldReduceMotion = useReducedMotion();

  // Safe read of metadata fields with robust defaults
  const safeTool = tool && typeof tool === 'object' ? tool : {};
  const toolName = safeTool.name || 'Unnamed Tool';
  const toolDesc = safeTool.description || safeTool.tagline || 'Security tool';
  const toolCategory = safeTool.category || 'General Security';
  const avatarArchetype =
    safeTool.avatarArchetype || CATEGORY_ARCHETYPE_MAP[toolCategory] || 'Cyber Scout';

  // Resolve centralized theme tokens (pastel & dark tokens)
  const theme = getCategoryTheme(toolCategory);

  // Dynamic external & built-in source classification
  const accessTier = getToolAccessTier(safeTool.id);
  const connectedSource = getConnectedSourceLabel(safeTool.id);
  const isOnline = isToolOnline(safeTool.id);
  const repoUrl = getOfficialRepository(safeTool.id);
  const alternatives = getAlternativesForTool(safeTool.id);
  const extCount = isOnline || accessTier === 'COMMERCIAL' ? 1 : (repoUrl ? 1 : 0);

  // Access / login indicator aligned with tier
  const requiresLogin = Boolean(
    accessTier === 'COMMERCIAL' || safeTool.requiresAuth || safeTool.authRequired || safeTool.requiresApiKey
  );

  // Authoritative external discovery invocation: routes to alternatives modal
  const triggerAlternatives = () => {
    (onAlternatives || onOpen)?.(safeTool);
  };

  // Handler for card container click
  const handleCardClick = () => {
    triggerAlternatives();
  };

  // Keyboard accessibility: Enter or Space activates external discovery
  const handleKeyDown = (e) => {
    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      triggerAlternatives();
    }
  };

  // Handler for primary external action button ("External Website ↗")
  const handleActionClick = (e) => {
    e.stopPropagation();
    triggerAlternatives();
  };

  return (
    <motion.article
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="article"
      aria-label={`${toolName} - External Tool Discovery Card`}
      className={`group relative flex flex-col justify-between rounded-2xl p-4 w-full h-full min-h-[225px] select-none cursor-pointer transition-all duration-200 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 ${className}`}
      style={{
        backgroundColor: theme.pastelBg || '#eff6ff',
        borderColor: theme.pastelBorder || '#bfdbfe',
        borderWidth: '1.5px',
        borderStyle: 'solid',
        boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
      }}
      whileHover={
        shouldReduceMotion
          ? {}
          : {
              y: -4,
              boxShadow: '0 12px 30px -4px rgba(0, 0, 0, 0.12)',
            }
      }
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {/* ── Top Row: Category Pill & High Demand / Trending Badge (Left) & Expressive Avatar (Right) ── */}
      <div className="flex items-start justify-between gap-2 mb-2 w-full">
        <div className="flex flex-wrap items-center gap-1 max-w-[calc(100%-48px)] shrink">
          <span
            className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold tracking-wider uppercase truncate shadow-xs shrink"
            style={{
              backgroundColor: theme.pastelPillBg || '#dbeafe',
              color: theme.pastelPillText || '#1d4ed8',
            }}
            title={toolCategory}
          >
            {toolCategory}
          </span>
          {(safeTool.isHighDemand || safeTool.badge === 'HIGH DEMAND') && (
            <span
              data-testid="high-demand-badge"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8.5px] font-black tracking-wider uppercase text-amber-950 bg-amber-300/90 border border-amber-500/40"
              title="High Demand Security Tool"
            >
              <Flame size={9} strokeWidth={2.3} className="shrink-0" />
              <span>High Demand</span>
            </span>
          )}
          {(safeTool.isTrending || safeTool.badge === 'TRENDING') && (
            <span
              data-testid="trending-badge"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8.5px] font-black tracking-wider uppercase text-cyan-950 bg-cyan-300/90 border border-cyan-500/40"
              title="Trending Security Tool"
            >
              <Zap size={9} strokeWidth={2.3} className="shrink-0" />
              <span>Trending</span>
            </span>
          )}
        </div>

        {/* Top-Right Avatar matching compact dashboard grid */}
        <div className="shrink-0 -mt-1 -mr-1">
          <AnimatedToolAvatar
            archetype={avatarArchetype}
            accent={theme.accent}
            size={42}
          />
        </div>
      </div>

      {/* ── Tool Identity, Description & Connected External Source Name ── */}
      <div className="flex-1 flex flex-col justify-start text-left mb-2 overflow-hidden">
        <h3
          className="text-sm sm:text-[15px] font-extrabold text-slate-900 tracking-tight leading-snug line-clamp-1 break-words mb-1"
          title={toolName}
        >
          {toolName}
        </h3>
        <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug font-normal break-words">
          {toolDesc}
        </p>
        <p
          data-testid="connected-source-label"
          className="mt-1.5 text-[10px] font-semibold text-slate-800 bg-white/60 border border-slate-900/10 rounded-md px-2 py-0.5 truncate"
          title={connectedSource}
        >
          {connectedSource}
        </p>
      </div>

      {/* ── Metadata Row: External Source Type & Login Indicator ── */}
      <div className="flex items-center justify-between gap-2 text-[10px] font-medium text-slate-700 mb-2 pt-1.5 border-t border-slate-900/5">
        <span
          data-testid="external-badge"
          className="inline-flex items-center gap-1 shrink-0 truncate"
        >
          {accessTier === 'REPOSITORY' ? (
            <GitBranch size={11} className="text-slate-600 shrink-0" />
          ) : accessTier === 'COMMERCIAL' ? (
            <Lock size={11} className="text-violet-600 shrink-0" />
          ) : (
            <Link2 size={11} className="text-slate-600 shrink-0" />
          )}
          <span>
            {accessTier === 'FREE_WEB'
              ? 'External Service'
              : accessTier === 'NATIVE_FREE'
              ? 'Built-in Free'
              : accessTier === 'COMMERCIAL'
              ? 'Pro / Vendor'
              : 'Tool Repository'}
          </span>
        </span>

        <span className="inline-flex items-center gap-1 shrink-0 text-slate-600 truncate">
          {requiresLogin ? (
            <>
              <AlertCircle size={11} className="text-amber-600 shrink-0" />
              <span>{accessTier === 'COMMERCIAL' ? 'Sign-In / Paid' : 'Requires login'}</span>
            </>
          ) : accessTier === 'REPOSITORY' ? (
            <>
              <ShieldCheck size={11} className="text-indigo-600 shrink-0" />
              <span>Open Source</span>
            </>
          ) : (
            <>
              <ShieldCheck size={11} className="text-emerald-600 shrink-0" />
              <span>No login</span>
            </>
          )}
        </span>
      </div>

      {/* ── Horizontal Progress / Accent Bar ── */}
      <div className="w-full h-1 rounded-full bg-slate-900/10 overflow-hidden mb-2.5">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${theme.progress || 70}%`,
            backgroundColor: theme.btnColor || theme.accent,
          }}
        />
      </div>

      {/* ── Action Row: Truthful Actionable CTA ── */}
      <div className="pt-0.5 w-full mt-auto">
        <button
          type="button"
          onClick={handleActionClick}
          aria-label={`View alternatives for ${toolName}`}
          className="w-full py-2 px-3 rounded-xl text-[11px] font-bold text-white shadow-xs transition-all duration-150 hover:opacity-95 active:scale-[0.98] flex items-center justify-center gap-1.5 group/btn cursor-pointer"
          style={{
            backgroundColor:
              accessTier === 'FREE_WEB'
                ? theme.btnColor || theme.accent
                : accessTier === 'NATIVE_FREE'
                ? '#059669'
                : accessTier === 'COMMERCIAL'
                ? '#6d28d9'
                : '#475569',
          }}
        >
          {accessTier === 'FREE_WEB' ? (
            <>
              <span>External Website</span>
              <span className="sr-only"> — View Alternatives</span>
              <ArrowUpRight
                size={14}
                strokeWidth={2.5}
                className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform shrink-0"
              />
            </>
          ) : accessTier === 'NATIVE_FREE' ? (
            <>
              <span>Built-in Free Tool</span>
              <span className="sr-only"> — Launch Tool</span>
              <ArrowRight size={14} strokeWidth={2.5} className="shrink-0" />
            </>
          ) : accessTier === 'COMMERCIAL' ? (
            <>
              <span>Vendor Site (Pro)</span>
              <span className="sr-only"> — View Alternatives</span>
              <ArrowUpRight size={14} strokeWidth={2.5} className="shrink-0" />
            </>
          ) : (
            <>
              <span>Open Repository</span>
              <span className="sr-only"> — View Alternatives</span>
              <ArrowUpRight size={14} strokeWidth={2.5} className="shrink-0" />
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
}

export default React.memo(CyberToolCard);
export { CyberToolCard };
