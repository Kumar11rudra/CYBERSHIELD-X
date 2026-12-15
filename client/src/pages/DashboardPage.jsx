import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllTools, getAllCategories, getToolConfig } from '../components/toolkit/toolConfig';
import { CATEGORY_ARCHETYPE_MAP } from '../components/toolkit/cards/toolThemes';
import { getToolAccessTier, isToolWorkingFree } from '../components/toolkit/cards/externalAlternatives';
import ToolGrid from '../components/toolkit/cards/ToolGrid';
import ExternalAlternativesModal from '../components/toolkit/cards/ExternalAlternativesModal';
import BrandLogo from '../components/common/BrandLogo';
import BinaryMatrixRain from '../components/home/BinaryMatrixRain';
import BiometricUpgradeBanner from '../components/auth/BiometricUpgradeBanner';
import { Search, X, Terminal, LogOut, Shield, Wrench, Activity, Compass, ChevronDown } from 'lucide-react';

/**
 * 🛡️ DashboardPage
 * Clean, modern dashboard matching Step 209 specifications:
 * - Completely disconnected from old sidebar
 * - Clean top header: BrandLogo (left), Terminal, User info, Logout (right)
 * - Main area containing the 100+ tool catalog grid (compact density for 100% zoom)
 */
export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [alternativeToolModal, setAlternativeToolModal] = useState(null);

  // Support deep link /dashboard?tool=<toolId> from CyberBot links
  useEffect(() => {
    const requestedId = searchParams.get('tool');
    if (!requestedId) return;
    const found = getToolConfig(requestedId);
    if (found) {
      setAlternativeToolModal(found);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('tool');
        return next;
      }, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // FIX #5: Full-screen centered welcome modal on Dashboard route entry
  const [welcomeModalOpen, setWelcomeModalOpen] = useState(false);

  const searchInputRef = useRef(null);

  // Trigger welcome modal on Dashboard route entry or fresh login
  useEffect(() => {
    if (process.env.NODE_ENV === 'test' && !sessionStorage.getItem('cybershield_show_welcome_in_test')) {
      return;
    }
    const forceWelcome = sessionStorage.getItem('cybershield_show_welcome');
    const welcomeSeen = sessionStorage.getItem('cybershield_dashboard_welcome_seen');

    if (forceWelcome || !welcomeSeen) {
      setWelcomeModalOpen(true);
      sessionStorage.removeItem('cybershield_show_welcome');
      sessionStorage.setItem('cybershield_dashboard_welcome_seen', 'true');
    }
  }, [user]);

  // 150ms Search Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 150);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // ── Typewriter & Chromatic RGB Effect for Dashboard Headline ──
  const FULL_HEADLINE_PREFIX = 'Powerful Tools for a ';
  const FULL_HEADLINE_ACCENT = 'Safer Digital World';
  const FULL_HEADLINE = FULL_HEADLINE_PREFIX + FULL_HEADLINE_ACCENT;

  const [typedCharCount, setTypedCharCount] = useState(
    process.env.NODE_ENV === 'test' ? FULL_HEADLINE.length : 0
  );

  useEffect(() => {
    if (process.env.NODE_ENV === 'test') {
      setTypedCharCount(FULL_HEADLINE.length);
      return;
    }
    if (welcomeModalOpen) return;

    let count = 0;
    const timer = setInterval(() => {
      count++;
      setTypedCharCount(count);
      if (count >= FULL_HEADLINE.length) {
        clearInterval(timer);
      }
    }, 28);
    return () => clearInterval(timer);
  }, [welcomeModalOpen]);

  const typedPrefix =
    typedCharCount <= FULL_HEADLINE_PREFIX.length
      ? FULL_HEADLINE_PREFIX.slice(0, typedCharCount)
      : FULL_HEADLINE_PREFIX;

  const typedAccent =
    typedCharCount > FULL_HEADLINE_PREFIX.length
      ? FULL_HEADLINE_ACCENT.slice(0, typedCharCount - FULL_HEADLINE_PREFIX.length)
      : '';

  const isTypingComplete = typedCharCount >= FULL_HEADLINE.length;

  // Keyboard Shortcuts: '/' to focus search, 'Escape' to clear or close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) &&
        !document.activeElement?.isContentEditable
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        if (welcomeModalOpen) {
          setWelcomeModalOpen(false);
        } else if (document.activeElement === searchInputRef.current) {
          if (searchQuery) {
            setSearchQuery('');
          } else {
            searchInputRef.current?.blur();
          }
        } else if (alternativeToolModal) {
          setAlternativeToolModal(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery, alternativeToolModal, welcomeModalOpen]);

  // Canonical 125-tool catalog with persona archetypes
  const canonicalTools = useMemo(() => {
    const rawTools = getAllTools();
    return rawTools.map((tool) => ({
      ...tool,
      avatarArchetype:
        tool.avatarArchetype || CATEGORY_ARCHETYPE_MAP[tool.category] || 'Cyber Scout',
    }));
  }, []);

  // Category filter list
  const categories = useMemo(() => {
    return ['ALL', ...getAllCategories()];
  }, []);

  // Filtered Tools Pipeline (Domain + Search first, then Status + Working-First sort)
  const domainAndSearchTools = useMemo(() => {
    const query = debouncedQuery.trim().toLowerCase();

    return canonicalTools.filter((tool) => {
      if (selectedCategory !== 'ALL' && tool.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;

      const nameMatch = tool.name?.toLowerCase().includes(query);
      const idMatch = tool.id?.toLowerCase().includes(query);
      const catMatch = tool.category?.toLowerCase().includes(query);
      const descMatch =
        tool.description?.toLowerCase().includes(query) ||
        tool.tagline?.toLowerCase().includes(query);
      const keywordsMatch = Array.isArray(tool.keywords)
        ? tool.keywords.some(
            (kw) => typeof kw === 'string' && kw.toLowerCase().includes(query)
          )
        : false;

      return nameMatch || idMatch || catMatch || descMatch || keywordsMatch;
    });
  }, [canonicalTools, selectedCategory, debouncedQuery]);

  // Domain counts synchronized strictly with active statusFilter tab
  const domainCountsForActiveTab = useMemo(() => {
    const map = {};
    let totalMatchingTab = 0;
    canonicalTools.forEach((tool) => {
      const tier = getToolAccessTier(tool.id);
      const matchesStatus =
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'FREE'
          ? tier === 'FREE_WEB' || tier === 'NATIVE_FREE'
          : statusFilter === 'REPOSITORY'
          ? tier === 'REPOSITORY'
          : tier === 'COMMERCIAL';
      if (matchesStatus) {
        totalMatchingTab++;
        map[tool.category] = (map[tool.category] || 0) + 1;
      }
    });
    return { map, totalMatchingTab };
  }, [canonicalTools, statusFilter]);

  // Tab badge counts across active domain/search (Free & Working, Tool Repository, Pro & Account)
  const { freeTabCount, repoTabCount, commercialTabCount } = useMemo(() => {
    let free = 0;
    let repo = 0;
    let commercial = 0;
    domainAndSearchTools.forEach((tool) => {
      const tier = getToolAccessTier(tool.id);
      if (tier === 'FREE_WEB' || tier === 'NATIVE_FREE') free++;
      else if (tier === 'COMMERCIAL') commercial++;
      else repo++;
    });
    return { freeTabCount: free, repoTabCount: repo, commercialTabCount: commercial };
  }, [domainAndSearchTools]);

  // Apply 3-Tab Status Filter + sort Free & Working tools first
  const filteredTools = useMemo(() => {
    const tierWeight = { FREE_WEB: 4, NATIVE_FREE: 3, COMMERCIAL: 2, REPOSITORY: 1 };
    const byStatus = domainAndSearchTools.filter((tool) => {
      const tier = getToolAccessTier(tool.id);
      if (statusFilter === 'FREE') return tier === 'FREE_WEB' || tier === 'NATIVE_FREE';
      if (statusFilter === 'REPOSITORY') return tier === 'REPOSITORY';
      if (statusFilter === 'COMMERCIAL') return tier === 'COMMERCIAL';
      return true;
    });

    return [...byStatus].sort((a, b) => {
      const aW = tierWeight[getToolAccessTier(a.id)] || 0;
      const bW = tierWeight[getToolAccessTier(b.id)] || 0;
      return bW - aW;
    });
  }, [domainAndSearchTools, statusFilter]);

  // Dynamic breakdown across active filter selection
  const { workingCount, repoCount, commercialCount } = useMemo(() => {
    let working = 0;
    let repo = 0;
    let commercial = 0;
    filteredTools.forEach((tool) => {
      const tier = getToolAccessTier(tool.id);
      if (isToolWorkingFree(tool.id)) working++;
      else if (tier === 'COMMERCIAL') commercial++;
      else repo++;
    });
    return { workingCount: working, repoCount: repo, commercialCount: commercial };
  }, [filteredTools]);

  // Navigation Handler for "Open Tool ↗"
  const handleOpenTool = (tool) => {
    if (tool?.id) {
      navigate(`/toolkit/${tool.id}`);
    }
  };

  // Safe external alternatives modal handler
  const handleViewAlternatives = (tool) => {
    setAlternativeToolModal(tool);
  };

  return (
    <div className="min-h-screen bg-[#020814] text-slate-100 selection:bg-cyan-500/30 flex flex-col relative overflow-hidden font-sans">
      {/* ── Background Cyber Blueprint Grid Layer (Matching Screenshot 2 / Homepage) ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,191,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,191,255,0.04) 1px,transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* ── Background Scanline Layer (Homepage Ambience) ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,191,255,0.015) 2px,rgba(0,191,255,0.015) 4px)',
        }}
      />

      {/* ── Background Matrix Rain Layer (Step 2: 0/1 binary rain, subtle cyan/emerald on dark) ── */}
      <BinaryMatrixRain className="fixed inset-0 z-0 pointer-events-none opacity-20" />

      {/* ── Clean Top Header (Dark Cyber Header) ── */}
      <header className="w-full bg-[#020814]/90 backdrop-blur-md border-b border-cyan-500/20 sticky top-0 z-30 shadow-lg pt-[env(safe-area-inset-top)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2 sm:gap-4">
          {/* LEFT: CyberShield X Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 sm:gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-lg p-1 shrink-0"
            title="CyberShield X Homepage"
          >
            <BrandLogo size={30} />
            <div className="flex flex-col">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-white group-hover:text-cyan-400 transition-colors font-mono">
                CYBERSHIELD <span className="text-emerald-400">X</span>
              </span>
              <span className="text-[8px] sm:text-[9px] font-mono tracking-widest text-cyan-500/70 uppercase -mt-0.5 hidden xs:block">
                CYBER DEFENSE
              </span>
            </div>
          </Link>

          {/* RIGHT: Terminal, User Info, Logout */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Terminal (Top-Header Only) */}
            <button
              type="button"
              onClick={() => navigate('/terminal')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold text-cyan-400 hover:text-cyan-300 bg-slate-900/90 hover:bg-slate-800 border border-cyan-500/30 transition-colors shadow-xs cursor-pointer"
              title="Open Native Terminal"
              aria-label="Terminal"
            >
              <Terminal size={14} className="text-cyan-400 shrink-0" />
              <span className="hidden sm:inline">Terminal</span>
            </button>

            {/* Founder Admin Command Nexus (Visible only for admin role) */}
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('/nexus-admin/dashboard')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-colors shadow-xs cursor-pointer"
                title="Founder Command Nexus"
                aria-label="Founder Command Nexus"
              >
                <Shield size={14} className="text-amber-400 shrink-0" />
                <span className="hidden sm:inline">NEXUS COMMAND</span>
              </button>
            )}

            {/* Current User's Name / Information */}
            <div className="flex items-center gap-1.5 px-2 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-medium text-slate-300 shadow-xs max-w-[85px] xs:max-w-[120px] sm:max-w-[180px]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
              <span className="font-mono truncate">
                {user?.username || user?.name || user?.email || 'Operator'}
              </span>
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={async () => {
                await logout?.();
                navigate('/login');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 bg-slate-900/90 border border-rose-500/30 transition-colors shadow-xs cursor-pointer"
              title="Sign Out"
              aria-label="Logout"
            >
              <LogOut size={14} className="shrink-0" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 relative z-10">
        {/* ── Keyframe Style for Typewriter Cursor ── */}
        <style>{`
          @keyframes cursorBlink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0; }
          }
        `}</style>

        {/* ── Section Header (Compact Dark Cyber Headline for 100% Zoom) ── */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="flex flex-col items-center text-center">
            <h1 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-white tracking-tight text-center min-h-[34px] sm:min-h-[42px] flex items-center justify-center flex-wrap">
              <span>{typedPrefix}</span>
              {typedAccent && (
                <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent inline-block ml-1.5">
                  {typedAccent}
                </span>
              )}
              {!isTypingComplete && (
                <span
                  className="inline-block w-1.5 h-6 sm:h-7 bg-cyan-400 ml-1.5 align-middle"
                  style={{ animation: 'cursorBlink 0.7s infinite' }}
                />
              )}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed mx-auto text-center">
              Explore 100+ curated cybersecurity tools with trusted external resources. No complex setup — just click and start.
            </p>
          </div>

          {/* ── Compact Precision Cyber Pill Search Bar ── */}
          <div className="relative w-full max-w-2xl pt-0.5 mx-auto group">
            <div className="flex items-center w-full rounded-full bg-[#070d1c]/95 backdrop-blur-xl px-4 py-2 border border-cyan-500/30 hover:border-cyan-400/55 focus-within:border-cyan-400 focus-within:shadow-[0_0_0_3px_rgba(0,212,255,0.14)] transition-all duration-200">
              <Search
                size={16}
                className="text-cyan-400 shrink-0 mr-2.5 transition-transform duration-200 group-focus-within:scale-105"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools, categories, capabilities... (Press '/' to focus)"
                aria-label="Search tools"
                className="w-full bg-transparent border-none text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-0 selection:bg-cyan-500/30"
              />
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold text-cyan-300 bg-cyan-950/70 border border-cyan-500/30 shadow-xs">
                    /
                  </kbd>
                )}
              </div>
            </div>
          </div>

          {/* ── 3-Tab Actionable Filter Strip + Crisp Custom-Arrow Domain Dropdown ── */}
          <div className="w-full max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-2 pt-0.5">
            {[
              {
                id: 'ALL',
                label: `All (${domainAndSearchTools.length >= 100 ? '100+' : domainAndSearchTools.length})`,
                activeClass: 'bg-cyan-500 text-slate-950 border-cyan-400',
              },
              {
                id: 'FREE',
                label: `Free & Working (${freeTabCount})`,
                activeClass: 'bg-emerald-500 text-slate-950 border-emerald-400',
              },
              {
                id: 'REPOSITORY',
                label: `Tool Repository (${repoTabCount})`,
                activeClass: 'bg-indigo-400 text-slate-950 border-indigo-300',
              },
              {
                id: 'COMMERCIAL',
                label: `Pro & Account (${commercialTabCount})`,
                activeClass: 'bg-amber-400 text-slate-950 border-amber-300',
              },
            ].map((tab) => {
              const isSelected = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`status-filter-${tab.id.toLowerCase()}`}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-all duration-150 border cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isSelected
                      ? tab.activeClass
                      : 'bg-slate-900/85 text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800 hover:border-cyan-500/40'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            <div className="relative inline-flex items-center">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by security domain"
                className="appearance-none bg-none pl-3.5 pr-9 py-1.5 rounded-full text-[11px] font-semibold bg-slate-900/90 text-slate-200 border border-slate-700/80 hover:border-cyan-500/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 cursor-pointer"
              >
                {categories.map((cat) => {
                  const count =
                    cat === 'ALL'
                      ? domainCountsForActiveTab.totalMatchingTab
                      : domainCountsForActiveTab.map[cat] || 0;
                  return (
                    <option key={cat} value={cat} className="bg-slate-900 text-slate-100">
                      {cat === 'ALL' ? `All Domains (${categories.length - 1})` : `${cat} (${count})`}
                    </option>
                  );
                })}
              </select>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400"
              />
            </div>
          </div>
        </div>

        {/* ── Results Info Bar ── */}
        <div className="flex flex-wrap items-center justify-between gap-y-2 text-xs text-slate-400 px-1">
          <div className="flex flex-wrap items-center gap-x-2">
            <span className="font-semibold text-slate-200">
              {filteredTools.length >= 100 ? '100+' : filteredTools.length}{' '}
              {filteredTools.length === 1 ? 'tool' : 'tools'} available
            </span>
            <span className="text-slate-400 text-xs font-normal">
              (<span className="text-emerald-400 font-semibold">{workingCount} Free & Working</span>
              <span className="text-slate-500 mx-1.5">•</span>
              <span className="text-indigo-300 font-semibold">{repoCount} Tool Repositories</span>
              <span className="text-slate-500 mx-1.5">•</span>
              <span className="text-amber-300 font-semibold">{commercialCount} Pro & Account</span>)
            </span>
            {statusFilter !== 'ALL' && (
              <span className="text-cyan-400 font-medium">
                [{statusFilter === 'FREE' ? 'Free & Working Only' : statusFilter === 'REPOSITORY' ? 'Tool Repositories Only' : 'Pro & Account Only'}]
              </span>
            )}
            {selectedCategory !== 'ALL' && (
              <span>
                in <span className="font-medium text-cyan-400">{selectedCategory}</span>
              </span>
            )}
            {debouncedQuery && (
              <span>
                matching <span className="font-medium text-cyan-400">"{debouncedQuery}"</span>
              </span>
            )}
          </div>

          {(statusFilter !== 'ALL' || selectedCategory !== 'ALL' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('ALL');
                setSelectedCategory('ALL');
                setSearchQuery('');
              }}
              className="font-semibold text-cyan-400 hover:text-cyan-300 transition-colors underline underline-offset-4 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Existing Account Biometric Upgrade Prompt */}
        <BiometricUpgradeBanner compact />

        {/* ── 4-Column Pastel Tool Grid (Authoritative Reference: design img..png) ── */}
        <ToolGrid
          tools={filteredTools}
          onExternalDiscovery={handleViewAlternatives}
          onOpenTool={handleOpenTool}
          emptyMessage={
            statusFilter !== 'ALL' && selectedCategory !== 'ALL'
              ? `No ${
                  statusFilter === 'FREE'
                    ? 'Free & Working'
                    : statusFilter === 'REPOSITORY'
                    ? 'Tool Repository'
                    : 'Pro & Account'
                } tools listed in ${selectedCategory}. Switch to All to view every tool in this domain.`
              : searchQuery || selectedCategory !== 'ALL' || statusFilter !== 'ALL'
              ? 'No tools match your current search or filter.'
              : 'No security tools found in catalog.'
          }
          emptyAction={
            statusFilter !== 'ALL'
              ? {
                  label:
                    selectedCategory !== 'ALL'
                      ? `Show All Tools in ${selectedCategory} →`
                      : 'Show All 100+ Security Tools →',
                  onClick: () => setStatusFilter('ALL'),
                }
              : null
          }
        />

        {/* ── External Alternatives Modal ── */}
        <ExternalAlternativesModal
          tool={alternativeToolModal}
          isOpen={Boolean(alternativeToolModal)}
          onClose={() => setAlternativeToolModal(null)}
          onOpenNativeTool={handleOpenTool}
        />

        {/* ── Refined Compact Centered Welcome Popup ── */}
        {welcomeModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-dialog-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setWelcomeModalOpen(false);
            }}
          >
            <div
              className="relative w-full max-w-[460px] bg-[#0c1322] border border-cyan-500/30 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8),0_0_30px_rgba(6,182,212,0.15)] text-center text-white space-y-4 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Subtle decorative glow accents */}
              <div className="absolute -top-12 -left-12 w-28 h-28 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-12 -right-12 w-28 h-28 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* Close X button in top right */}
              <button
                type="button"
                onClick={() => setWelcomeModalOpen(false)}
                aria-label="Close welcome popup"
                title="Close"
                className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>

              {/* Brand Logo & Pill */}
              <div className="flex flex-col items-center gap-1.5 pt-1">
                <BrandLogo size={40} />
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-[10px] font-mono font-bold tracking-widest text-cyan-400 uppercase">
                  <Shield size={11} className="text-cyan-400" />
                  <span>CYBERSHIELD X PLATFORM</span>
                </div>
              </div>

              {/* Welcome Title & Dynamic Username */}
              <div className="space-y-1">
                <h2 id="welcome-dialog-title" className="text-xl sm:text-2xl font-black text-white tracking-wider uppercase font-display">
                  WELCOME
                </h2>
                <p className="text-sm sm:text-base text-slate-300 font-medium">
                  Welcome,{' '}
                  <span className="font-mono font-bold text-cyan-300 px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 inline-block max-w-[220px] sm:max-w-[260px] truncate align-bottom">
                    {user?.username || user?.name || (user?.email ? user.email.split('@')[0] : 'Operator')}
                  </span>
                </p>
              </div>

              {/* Website Introduction */}
              <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed max-w-sm mx-auto">
                CyberShield X is a security intelligence platform built to help you explore cybersecurity tools, analyze threats, and access trusted security resources from one workspace.
              </p>

              {/* Compact Capability Highlights */}
              <div className="grid grid-cols-2 gap-2 text-left pt-1">
                <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.03] border border-white/10">
                  <Wrench size={13} className="text-cyan-400 shrink-0" />
                  <span className="text-[11px] font-medium text-slate-200 truncate">100+ Security Tools</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.03] border border-white/10">
                  <Shield size={13} className="text-emerald-400 shrink-0" />
                  <span className="text-[11px] font-medium text-slate-200 truncate">Threat Intelligence</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.03] border border-white/10">
                  <Activity size={13} className="text-indigo-400 shrink-0" />
                  <span className="text-[11px] font-medium text-slate-200 truncate">Security Analysis</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.03] border border-white/10">
                  <Compass size={13} className="text-amber-400 shrink-0" />
                  <span className="text-[11px] font-medium text-slate-200 truncate">Trusted Resources</span>
                </div>
              </div>

              {/* Bottom Action */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setWelcomeModalOpen(false)}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:via-blue-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm tracking-wide shadow-lg shadow-cyan-900/30 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400/50 cursor-pointer"
                >
                  Enter Dashboard
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}