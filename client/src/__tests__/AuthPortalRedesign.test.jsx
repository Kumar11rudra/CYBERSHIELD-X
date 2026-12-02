import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import SignupPage from '../pages/SignupPage';
import BrandLogo from '../components/common/BrandLogo';
import { AuthContext } from '../context/AuthContext';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('framer-motion', () => {
  const ReactLib = require('react');
  const stripMotionProps = ({
    initial,
    animate,
    exit,
    transition,
    whileHover,
    whileTap,
    whileInView,
    viewport,
    layoutId,
    ...rest
  }) => rest;

  return {
    motion: new Proxy(
      {},
      {
        get: (_, tag) =>
          ReactLib.forwardRef(({ children, ...props }, ref) =>
            ReactLib.createElement(tag, { ref, ...stripMotionProps(props) }, children)
          ),
      }
    ),
    AnimatePresence: ({ children }) => <>{children}</>,
    useReducedMotion: () => true,
  };
});

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: Object.assign(jest.fn(), {
    success: jest.fn(),
    error: jest.fn(),
  }),
}));

jest.mock('../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(() => Promise.resolve({ data: {} })),
    post: jest.fn(() => Promise.resolve({ data: { available: true, suggestions: [] } })),
  },
}));

jest.mock('../components/auth/CyberPassScanner', () => ({
  __esModule: true,
  default: () => <div data-testid="mock-cyberpass-scanner">CyberPass Scanner Mock</div>,
}));

const makeAuthValue = () => ({
  user: null,
  token: null,
  loading: false,
  authState: 'UNAUTHENTICATED',
  AUTH_STATE: { UNAUTHENTICATED: 'UNAUTHENTICATED', AUTHENTICATED: 'AUTHENTICATED' },
  login: jest.fn(),
  adminLogin: jest.fn(),
  cyberPassLogin: jest.fn(),
  acceptGoogleSession: jest.fn(),
  founderSetup: jest.fn(),
  signup: jest.fn(),
});

describe('Unified Sign-In, Admin Tab, Signup, Google OAuth & BrandLogo', () => {
  let container;
  let root;

  beforeEach(() => {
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

  test('BrandLogo uses generous viewBox margin and overflow-visible so glow never clips into a square', () => {
    act(() => {
      root.render(
        <div>
          <BrandLogo size={100} />
          <BrandLogo size={40} />
        </div>
      );
    });
    const svgs = container.querySelectorAll('svg');
    expect(svgs.length).toBe(2);
    expect(svgs[0].getAttribute('viewBox')).toBe('-14 -14 128 128');
    expect(svgs[0].getAttribute('overflow')).toBe('visible');
    const gradIds = Array.from(container.querySelectorAll('linearGradient')).map((g) => g.id);
    expect(new Set(gradIds).size).toBe(2);
  });

  test('LoginPage renders Sign In, CyberPass, and Admin Panel tabs plus Continue with Google', () => {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/login']}>
          <AuthContext.Provider value={makeAuthValue()}>
            <LoginPage />
          </AuthContext.Provider>
        </MemoryRouter>
      );
    });

    const signInTab = container.querySelector('[data-testid="auth-tab-signin"]');
    const cyberPassTab = container.querySelector('[data-testid="auth-tab-cyberpass"]');
    const adminTab = container.querySelector('[data-testid="auth-tab-admin"]');
    const googleBtn = container.querySelector('[data-testid="google-signin-button"]');

    expect(signInTab).not.toBeNull();
    expect(cyberPassTab).not.toBeNull();
    expect(adminTab).not.toBeNull();
    expect(googleBtn).not.toBeNull();
    expect(googleBtn.textContent).toMatch(/Continue with Google/i);

    act(() => {
      container.querySelector('[data-testid="auth-tab-admin"]').click();
    });
    expect(container.querySelector('[data-testid="admin-portal-panel"]')).not.toBeNull();
    expect(container.textContent).toMatch(/Admin Command Portal/i);

    act(() => {
      container.querySelector('[data-testid="auth-tab-cyberpass"]').click();
    });
    expect(container.querySelector('[data-testid="mock-cyberpass-scanner"]')).not.toBeNull();
  });

  test('LoginPage opens directly on Admin Portal when ?tab=admin is provided', () => {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/login?tab=admin']}>
          <AuthContext.Provider value={makeAuthValue()}>
            <LoginPage />
          </AuthContext.Provider>
        </MemoryRouter>
      );
    });

    expect(container.querySelector('[data-testid="admin-portal-panel"]')).not.toBeNull();
  });

  test('SignupPage renders Continue with Google and legal policy links', () => {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/signup']}>
          <AuthContext.Provider value={makeAuthValue()}>
            <SignupPage />
          </AuthContext.Provider>
        </MemoryRouter>
      );
    });

    const googleBtn = container.querySelector('[data-testid="google-signin-button"]');
    expect(googleBtn).not.toBeNull();
    expect(googleBtn.textContent).toMatch(/Continue with Google/i);
    expect(container.querySelector('a[href="/terms"]')).not.toBeNull();
    expect(container.querySelector('a[href="/privacy"]')).not.toBeNull();
  });
});
