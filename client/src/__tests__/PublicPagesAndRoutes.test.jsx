import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

global.IS_REACT_ACT_ENVIRONMENT = true;

let mockUser = { id: 'u1', username: 'anil2000', role: 'user' };

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    loading: false,
    authState: mockUser ? 'AUTHENTICATED' : 'UNAUTHENTICATED',
    AUTH_STATE: {
      UNKNOWN: 'UNKNOWN',
      AUTHENTICATED: 'AUTHENTICATED',
      UNAUTHENTICATED: 'UNAUTHENTICATED',
      SESSION_EXPIRED: 'SESSION_EXPIRED',
      AUTHENTICATING: 'AUTHENTICATING',
      REFRESHING: 'REFRESHING',
    },
    logout: jest.fn(),
  }),
}));

jest.mock('../context/ThemeContext', () => ({
  useTheme: () => ({ isDark: true, toggleTheme: jest.fn() }),
}));

jest.mock('../context/OrganizationContext', () => ({
  useOrganization: () => ({ organizations: [], activeOrg: null, isOrgMode: false }),
}));

jest.mock('../context/LanguageContext', () => ({
  LanguageProvider: ({ children }) => <>{children}</>,
  useLanguage: () => ({ language: 'en', setLanguage: jest.fn() }),
}));

jest.mock('../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn().mockResolvedValue({ data: {} }),
    post: jest.fn().mockResolvedValue({ data: {} }),
  },
}));

describe('Phase 100 — Standalone Public, Legal, Contact & Toolkit Routes', () => {
  let container;
  let root;

  beforeEach(() => {
    mockUser = { id: 'u1', username: 'anil2000', role: 'user' };
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      if (root) root.unmount();
    });
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
  });

  async function renderRoute(path) {
    act(() => {
      if (root) root.unmount();
    });
    root = createRoot(container);
    await act(async () => {
      root.render(
        <React.Suspense fallback={<div data-testid="suspense-loading" />}>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
          </MemoryRouter>
        </React.Suspense>
      );
      await new Promise((r) => setTimeout(r, 150));
    });
  }

  test('renders /terms without legacy Layout sidebar even when signed in, with directly visible readable text', async () => {
    await renderRoute('/terms');
    const text = container.textContent || '';

    expect(container.querySelector('[data-testid="public-page-shell"]')).not.toBeNull();
    expect(text).toContain('Terms of Service');
    expect(text).toContain('1. Acceptance of Terms');
    expect(text).toContain('10. Governing Law & Contact');
    // Body content is directly visible (no collapsed accordion click needed)
    expect(text).toContain('By creating an account or accessing CyberShield X');
    // Legacy Layout sidebar/footer must NOT mount
    expect(text).not.toContain('SOC INTELLIGENCE');
    expect(text).not.toContain('100+ TOOLS REGISTERED');
    expect(text).not.toContain('CYBERSOC WORKSTATION');
  });

  test('renders /privacy without legacy Layout sidebar and exposes GDPR/DPDP sections directly', async () => {
    await renderRoute('/privacy');
    const text = container.textContent || '';

    expect(container.querySelector('[data-testid="public-page-shell"]')).not.toBeNull();
    expect(text).toContain('Privacy Policy');
    expect(text).toContain('1. Overview & Scope');
    expect(text).toContain('10. Contact & Grievance Officer');
    expect(text).toContain('Digital Personal Data Protection');
    expect(text).not.toContain('SOC INTELLIGENCE');
    expect(text).not.toContain('100+ TOOLS REGISTERED');
  });

  test('renders /contact without legacy Layout sidebar and uses simple normal-website Contact Us heading', async () => {
    await renderRoute('/contact');
    const text = container.textContent || '';

    expect(container.querySelector('[data-testid="public-page-shell"]')).not.toBeNull();
    expect(text).toContain('Contact Us');
    expect(text).toContain('official.cybershieldx@gmail.com');
    expect(text).not.toContain('CONTACT SUPPORT');
    expect(text).not.toContain('CONTACT TERMINAL');
    expect(text).not.toContain('SOC INTELLIGENCE');
    expect(text).not.toContain('100+ TOOLS REGISTERED');
  });

  test('renders /cookie-policy, /acceptable-use, /security-info, and /security without legacy Layout sidebar', async () => {
    for (const [route, expectedHeading] of [
      ['/cookie-policy', 'Cookie Policy'],
      ['/acceptable-use', 'Acceptable Use Policy'],
      ['/security-info', 'Security Information'],
      ['/security', 'CyberShield X Security Architecture'],
    ]) {
      await renderRoute(route);
      const text = container.textContent || '';
      expect(container.querySelector('[data-testid="public-page-shell"]')).not.toBeNull();
      expect(text).toContain(expectedHeading);
      expect(text).not.toContain('SOC INTELLIGENCE');
      expect(text).not.toContain('100+ TOOLS REGISTERED');
    }
  });

  test('renders /toolkit/dns standalone via ToolPageLayout without legacy Layout sidebar', async () => {
    await renderRoute('/toolkit/dns');
    const text = container.textContent || '';

    expect(text).not.toContain('SOC INTELLIGENCE');
    expect(text).not.toContain('100+ TOOLS REGISTERED');
    expect(container.querySelector('a[href="/dashboard"]')).not.toBeNull();
  });

  test('PublicPageShell adapts header CTA cleanly when signed out', async () => {
    mockUser = null;
    await renderRoute('/terms');
    const text = container.textContent || '';
    expect(text).toContain('Sign In');
    expect(text).toContain('Create Account');
    expect(text).not.toContain('Open Dashboard');
  });
});
