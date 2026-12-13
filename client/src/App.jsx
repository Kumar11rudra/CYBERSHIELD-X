import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { OrganizationProvider } from './context/OrganizationContext';
import './i18n/config';
import { I18nProvider } from './i18n/provider';

// Static imports
import Layout from './components/common/Layout';
import DefenseOverlay from './components/common/DefenseOverlay';
import LoadingScreen from './components/common/LoadingScreen';
import ErrorBoundary from './components/common/ErrorBoundary';

import CookieConsentBanner from './components/common/CookieConsentBanner';
import SecurityCopilot from './components/chatbot/SecurityCopilot';

import NotificationService from './services/NotificationService';
import api from './services/api';

// Lazy-loaded Pages
const HomePage         = lazy(() => import('./pages/HomePage'));
const LoginPage        = lazy(() => import('./pages/LoginPage'));
const SignupPage       = lazy(() => import('./pages/SignupPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage  = lazy(() => import('./pages/ResetPasswordPage'));
const DashboardPage    = lazy(() => import('./pages/DashboardPage'));
const HistoryPage      = lazy(() => import('./pages/HistoryPage'));
const ScanDetailPage   = lazy(() => import('./pages/ScanDetailPage'));
const AdminPage        = lazy(() => import('./pages/AdminPage'));
const ScanPage         = lazy(() => import('./pages/ScanPage'));
const BreachCheckerPage    = lazy(() => import('./pages/BreachCheckerPage'));
const SettingsPage         = lazy(() => import('./pages/SettingsPage'));
const NotFoundPage         = lazy(() => import('./pages/NotFoundPage'));
const QRScannerPage        = lazy(() => import('./pages/QRScannerPage'));
const BulkScannerPage      = lazy(() => import('./pages/BulkScannerPage'));
const SharedScanPage       = lazy(() => import('./pages/SharedScanPage'));
const SecurityPosturePage  = lazy(() => import('./pages/SecurityPosturePage'));
const ApiLimitsPage        = lazy(() => import('./pages/ApiLimitsPage'));
const UpiVerifierPage      = lazy(() => import('./pages/UpiVerifierPage'));
const VaultPage            = lazy(() => import('./pages/VaultPage'));
const MembershipPage       = lazy(() => import('./pages/MembershipPage'));
const MessageAnalyzerPage  = lazy(() => import('./pages/MessageAnalyzerPage'));
const WebForensicsPage     = lazy(() => import('./pages/WebForensicsPage'));
const ThreatIntelligencePage = lazy(() => import('./pages/ThreatIntelligencePage'));
// ─── Legacy deep link components ──────────────────────────────────────────────
const IPReputationHistoryPage = lazy(() => import('./pages/IPReputationHistoryPage'));
const ToolkitPage              = lazy(() => import('./pages/ToolkitPage'));
const ToolDetailPage           = lazy(() => import('./pages/ToolDetailPage'));
const VerifyEmailPage          = lazy(() => import('./pages/VerifyEmailPage'));
const PrivacyPolicyPage        = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsOfServicePage       = lazy(() => import('./pages/TermsOfServicePage'));
const AssetsPage               = lazy(() => import('./pages/AssetsPage'));
const SOCPage                  = lazy(() => import('./pages/SOCPage'));
const VulnerabilityPage        = lazy(() => import('./pages/VulnerabilityPage'));
const IntegrationsPage         = lazy(() => import('./pages/IntegrationsPage'));
const RemediationPage          = lazy(() => import('./pages/RemediationPage'));
const SystemHealthPage         = lazy(() => import('./pages/SystemHealthPage'));
const CookiePolicyPage         = lazy(() => import('./pages/CookiePolicyPage'));
const AcceptableUsePolicyPage  = lazy(() => import('./pages/AcceptableUsePolicyPage'));
const SecurityInformationPage  = lazy(() => import('./pages/SecurityInformationPage'));
const ContactPage              = lazy(() => import('./pages/ContactPage'));
const TeamPage                 = lazy(() => import('./pages/TeamPage'));
const CaseWorkspacePage        = lazy(() => import('./pages/CaseWorkspacePage'));
const AlertsPage               = lazy(() => import('./pages/AlertsPage'));
const DetectionRulesPage       = lazy(() => import('./pages/DetectionRulesPage'));
const IncidentCenterPage       = lazy(() => import('./pages/IncidentCenterPage'));
const ApprovalCenterPage       = lazy(() => import('./pages/ApprovalCenterPage'));
const ThreatHuntingPage        = lazy(() => import('./pages/ThreatHuntingPage'));
const ThreatIntelPage          = lazy(() => import('./pages/ThreatIntelPage'));
const ReportingCenterPage      = lazy(() => import('./pages/ReportingCenterPage'));
const ComplianceCenterPage     = lazy(() => import('./pages/ComplianceCenterPage'));
const GovernanceCenterPage     = lazy(() => import('./pages/GovernanceCenterPage'));
const ReliabilityCenterPage    = lazy(() => import('./pages/ReliabilityCenterPage'));
const AutomationCenterPage     = lazy(() => import('./pages/AutomationCenterPage'));
const InvestigationGraphPage   = lazy(() => import('./pages/InvestigationGraphPage'));
const DecisionIntelligencePage = lazy(() => import('./pages/DecisionIntelligencePage'));
const TerminalPage             = lazy(() => import('./pages/TerminalPage'));



// Helper Components
const PrivateRoute = ({ children }) => {
  const { user, loading, authState, AUTH_STATE } = useAuth();
  const location = useLocation();

  if (loading || authState === AUTH_STATE?.UNKNOWN || authState === AUTH_STATE?.AUTHENTICATING || authState === AUTH_STATE?.REFRESHING) {
    return <LoadingScreen />;
  }

  if (authState === AUTH_STATE?.SESSION_EXPIRED) {
    return <Navigate to={`/login?expired=1&returnTo=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }

  return user ? children : <Navigate to={`/login?returnTo=${encodeURIComponent(location.pathname + location.search)}`} replace />;
};

const AdminRoute = ({ children }) => {
  const { user, loading, authState, AUTH_STATE } = useAuth();
  if (loading || authState === AUTH_STATE?.UNKNOWN || authState === AUTH_STATE?.AUTHENTICATING || authState === AUTH_STATE?.REFRESHING) {
    return <LoadingScreen />;
  }
  return user && user.role === 'admin' ? children : <Navigate to="/login?tab=admin" replace />;
};

const CyberSuspense = ({ children }) => (
  <Suspense fallback={<LoadingScreen />}>
    {children}
  </Suspense>
);

const AppRoutes = () => (
  <Routes>
    {/* Public Static Pages */}
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/signup" element={<SignupPage />} />
    <Route path="/verify-email" element={<VerifyEmailPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />

    {/* Standalone Clean Dashboard (Step 209: Disconnected from legacy sidebar) */}
    <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />

    {/* Standalone Clean Terminal (FIX #1: Dedicated clean terminal outside legacy sidebar) */}
    <Route path="/terminal" element={<PrivateRoute><TerminalPage /></PrivateRoute>} />

    {/* Standalone Clean Core Team Page (Disconnected from legacy sidebar) */}
    <Route path="/team" element={<TeamPage />} />

    {/* Protected App Shell */}
    <Route path="/" element={<Layout />}>
      <Route path="scan" element={<PrivateRoute><ScanPage /></PrivateRoute>} />
      <Route path="bulk-scan" element={<PrivateRoute><BulkScannerPage /></PrivateRoute>} />
      {/* ─── Combined Tools ─────────────────────────────────────────────── */}
      <Route path="message-analyzer" element={<PrivateRoute><MessageAnalyzerPage /></PrivateRoute>} />
      <Route path="web-forensics" element={<PrivateRoute><WebForensicsPage /></PrivateRoute>} />
      {/* ─── Standalone Tools ──────────────────────────────────────────── */}
      <Route path="upi-verifier" element={<PrivateRoute><UpiVerifierPage /></PrivateRoute>} />
      <Route path="qr-scanner" element={<PrivateRoute><QRScannerPage /></PrivateRoute>} />
      <Route path="vault" element={<PrivateRoute><VaultPage /></PrivateRoute>} />
      <Route path="breach-checker" element={<PrivateRoute><BreachCheckerPage /></PrivateRoute>} />
      <Route path="api-limits" element={<PrivateRoute><ApiLimitsPage /></PrivateRoute>} />
      <Route path="history" element={<PrivateRoute><HistoryPage /></PrivateRoute>} />
      <Route path="history/:id" element={<PrivateRoute><ScanDetailPage /></PrivateRoute>} />
      <Route path="shared-scan/:id" element={<SharedScanPage />} />
      <Route path="settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
      <Route path="membership" element={<PrivateRoute><MembershipPage /></PrivateRoute>} />
      <Route path="assets" element={<PrivateRoute><AssetsPage /></PrivateRoute>} />
      <Route path="soc" element={<PrivateRoute><SOCPage /></PrivateRoute>} />
      <Route path="cases" element={<PrivateRoute><CaseWorkspacePage /></PrivateRoute>} />
      <Route path="alerts" element={<PrivateRoute><AlertsPage /></PrivateRoute>} />
      <Route path="detections" element={<PrivateRoute><DetectionRulesPage /></PrivateRoute>} />
      <Route path="incidents" element={<PrivateRoute><IncidentCenterPage /></PrivateRoute>} />
      <Route path="approvals" element={<PrivateRoute><ApprovalCenterPage /></PrivateRoute>} />
      <Route path="hunts" element={<PrivateRoute><ThreatHuntingPage /></PrivateRoute>} />
      <Route path="intel" element={<PrivateRoute><ThreatIntelPage /></PrivateRoute>} />
      <Route path="reports" element={<PrivateRoute><ReportingCenterPage /></PrivateRoute>} />
      <Route path="compliance" element={<PrivateRoute><ComplianceCenterPage /></PrivateRoute>} />
      <Route path="governance" element={<PrivateRoute><GovernanceCenterPage /></PrivateRoute>} />
      <Route path="reliability" element={<PrivateRoute><ReliabilityCenterPage /></PrivateRoute>} />
      <Route path="automation" element={<PrivateRoute><AutomationCenterPage /></PrivateRoute>} />
      <Route path="investigation" element={<PrivateRoute><InvestigationGraphPage /></PrivateRoute>} />
      <Route path="intelligence" element={<PrivateRoute><DecisionIntelligencePage /></PrivateRoute>} />


      <Route path="vulnerabilities" element={<PrivateRoute><VulnerabilityPage /></PrivateRoute>} />
      <Route path="integrations" element={<PrivateRoute><IntegrationsPage /></PrivateRoute>} />
      <Route path="remediation" element={<PrivateRoute><RemediationPage /></PrivateRoute>} />
      <Route path="system-health" element={<PrivateRoute><SystemHealthPage /></PrivateRoute>} />
      <Route path="toolkit" element={<Navigate replace to="/dashboard" />} />
      <Route path="threat-intel" element={<PrivateRoute><ThreatIntelligencePage /></PrivateRoute>} />
      <Route path="privacy" element={<PrivacyPolicyPage />} />
      <Route path="terms" element={<TermsOfServicePage />} />
      <Route path="cookie-policy" element={<CookiePolicyPage />} />
      <Route path="cookies" element={<Navigate replace to="/cookie-policy" />} />
      <Route path="acceptable-use" element={<AcceptableUsePolicyPage />} />
      <Route path="security-info" element={<SecurityInformationPage />} />
      <Route path="contact" element={<ContactPage />} />


      {/* ─── Toolkit — all tool pages share the same Layout shell ─────── */}
      <Route path="toolkit/:toolId" element={<PrivateRoute><ToolDetailPage /></PrivateRoute>} />

      {/* ─── Legacy deep-link support (redirect old bookmarks) ────────── */}
      <Route path="email-intel" element={<Navigate replace to="/message-analyzer" />} />
      <Route path="sms-analyzer" element={<Navigate replace to="/message-analyzer" />} />
      <Route path="ssl-checker" element={<Navigate replace to="/web-forensics" />} />
      <Route path="phishing-detector" element={<Navigate replace to="/web-forensics" />} />
      <Route path="hash-reputation" element={<Navigate replace to="/scan" />} />
      <Route path="ip-history" element={<PrivateRoute><IPReputationHistoryPage /></PrivateRoute>} />
    </Route>
    <Route path="/nexus-admin" element={<Navigate replace to="/login?tab=admin" />} />
    <Route path="/nexus-admin/dashboard" element={<AdminRoute><AdminPage /></AdminRoute>} />
    <Route path="/security" element={<SecurityPosturePage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

const ROUTE_TITLES = {
  '/': 'CyberShield X | Cyber Shield — Threat Intelligence & Scanner',
  '/reset-password': 'Reset Password — CyberShield X',
  '/dashboard': 'Dashboard — CyberShield X',
  '/scan': 'Live Scanner — CyberShield X',
  '/terminal': 'Native Terminal — CyberShield X',
  '/bulk-scan': 'Bulk Scanner — CyberShield X',
  '/toolkit': 'Security Tools & Models — CyberShield X',
  '/message-analyzer': 'Message Analyzer — CyberShield X',
  '/web-forensics': 'Web Forensics — CyberShield X',
  '/upi-verifier': 'UPI & Fraud Verifier — CyberShield X',
  '/qr-scanner': 'QR Scanner — CyberShield X',
  '/history': 'Scan History — CyberShield X',
  '/vault': 'Quantum Vault — CyberShield X',
  '/breach-checker': 'Dark Web Monitor — CyberShield X',
  '/api-limits': 'API Limits — CyberShield X',
  '/membership': 'Membership — CyberShield X',
  '/assets': 'Managed Assets — CyberShield X',
  '/soc': 'SOC SIEM Console — CyberShield X',
  '/cases': 'Case Workspace — CyberShield X',
  '/alerts': 'SOC Alert Center — CyberShield X',
  '/detections': 'Detection Rules — CyberShield X',
  '/incidents': 'Incident Center — CyberShield X',
  '/approvals': 'Approval Center — CyberShield X',
  '/hunts': 'Threat Hunting Workbench — CyberShield X',
  '/intel': 'Threat Intelligence Fusion — CyberShield X',
  '/reports': 'Enterprise SOC Reporting — CyberShield X',
  '/compliance': 'Compliance & Audit Evidence — CyberShield X',
  '/vulnerabilities': 'Vulnerability Management — CyberShield X',
  '/integrations': 'Security Automations — CyberShield X',
  '/remediation': 'AI Remediation — CyberShield X',
  '/system-health': 'System Health — CyberShield X',
  '/threat-intel': 'Threat Intelligence — CyberShield X',
  '/team': 'Core Team — CyberShield X',
  '/contact': 'Contact Us — CyberShield X',
  '/settings': 'Settings — CyberShield X',
  '/security': 'Security Posture — CyberShield X',
  '/login': 'Sign In — CyberShield X',
  '/signup': 'Create Account — CyberShield X',
  '/privacy': 'Privacy Policy — CyberShield X',
  '/terms': 'Terms of Service — CyberShield X',
  '/cookie-policy': 'Cookie Policy — CyberShield X',
  '/cookies': 'Cookie Policy — CyberShield X',
  '/acceptable-use': 'Acceptable Use Policy — CyberShield X',
  '/security-info': 'Security Information — CyberShield X',
  '/nexus-admin': 'Nexus Command — CyberShield X',
  '/nexus-admin/dashboard': 'Nexus Command — CyberShield X',
};

function PageTitleController() {
  const location = useLocation();
  useEffect(() => {
    let title = ROUTE_TITLES[location.pathname];
    if (!title) {
      if (location.pathname.startsWith('/toolkit/')) {
        title = 'Tool Details — CyberShield X';
      } else if (location.pathname.startsWith('/history/')) {
        title = 'Scan Report — CyberShield X';
      } else if (location.pathname.startsWith('/shared-scan/')) {
        title = 'Shared Audit Report — CyberShield X';
      } else {
        title = 'CyberShield X | Cyber Shield — Threat Intelligence & Scanner';
      }
    }
    document.title = title;
  }, [location.pathname]);
  return null;
}

export default function App() {
  useEffect(() => {
    try {
      NotificationService.init(); // Initialize Enterprise SOC Alerts
    } catch (err) {
      console.warn('[INIT] Notification service init error:', err);
    }

    // ── Keep-Alive Heartbeat: Prevent Render backend from sleeping during user sessions
    const keepAlive = () => {
      api.get('/health', { timeout: 5000 }).catch(() => {});
    };
    keepAlive();
    const interval = setInterval(keepAlive, 9 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <PageTitleController />
        <I18nProvider>
          <LanguageProvider>
            <ThemeProvider>
              <AuthProvider>
                <OrganizationProvider>
                  <div className="relative min-h-screen bg-cyber-bg text-cyber-text selection:bg-cyber-accent/30 selection:text-white">
                    <DefenseOverlay />
                    <CyberSuspense>
                      <AppRoutes />
                    </CyberSuspense>
                    <CookieConsentBanner />
                    <SecurityCopilot />
                    <Toaster position="top-right" toastOptions={{
                      style: { background: '#020814', color: '#fff', border: '1px solid rgba(0, 212, 255, 0.2)', fontSize: '12px' },
                    }} />
                  </div>
                </OrganizationProvider>
              </AuthProvider>
            </ThemeProvider>
          </LanguageProvider>
        </I18nProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

