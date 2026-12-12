import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import SettingsPage from '../pages/SettingsPage';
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
  toast: Object.assign(jest.fn(), {
    success: jest.fn(),
    error: jest.fn(),
  }),
}));

jest.mock('../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(() => Promise.resolve({ data: { sessions: [], passkeys: [] } })),
    post: jest.fn(() => Promise.resolve({ data: {} })),
    delete: jest.fn(() => Promise.resolve({ data: { passkeys: [] } })),
  },
}));

jest.mock('../components/auth/CyberPassScanner', () => ({
  __esModule: true,
  default: () => <div data-testid="mock-cyberpass-scanner">CyberPass Scanner</div>,
}));

jest.mock('../components/auth/GoogleSignInButton', () => ({
  __esModule: true,
  default: ({ label }) => <button type="button">{label || 'Continue with Google'}</button>,
}));

jest.mock('react-phone-input-2', () => ({
  __esModule: true,
  default: () => <input data-testid="mock-phone-input" />,
}));

function makeAuthValue(overrides = {}) {
  return {
    user: null,
    login: jest.fn(),
    adminLogin: jest.fn(),
    cyberPassLogin: jest.fn(),
    acceptGoogleSession: jest.fn(),
    acceptPasskeySession: jest.fn(),
    founderSetup: jest.fn(),
    signup: jest.fn(),
    logout: jest.fn(),
    logoutAll: jest.fn(),
    updateUser: jest.fn(),
    ...overrides,
  };
}

describe('Real WebAuthn Biometric Passkeys & Easy Sign-In/Sign-Out UX', () => {
  let container;
  let root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  test('LoginPage renders user Biometric Passkey button alongside Continue with Google', () => {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/login']}>
          <AuthContext.Provider value={makeAuthValue()}>
            <LoginPage />
          </AuthContext.Provider>
        </MemoryRouter>
      );
    });

    const userPasskeyBtn = container.querySelector('[data-testid="user-passkey-btn"]');
    expect(userPasskeyBtn).not.toBeNull();
    expect(userPasskeyBtn.textContent).toContain('Fingerprint / Passkey');
    expect(container.textContent).toContain('Continue with Google');
  });

  test('LoginPage Admin Panel tab renders Admin Hardware Biometric Passkey sign-in option', () => {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/login?tab=admin']}>
          <AuthContext.Provider value={makeAuthValue()}>
            <LoginPage />
          </AuthContext.Provider>
        </MemoryRouter>
      );
    });

    const adminPasskeyBtn = container.querySelector('[data-testid="admin-passkey-btn"]');
    expect(adminPasskeyBtn).not.toBeNull();
    expect(adminPasskeyBtn.textContent).toContain('Admin Fingerprint / Touch ID');
  });

  test('SettingsPage renders real FIDO2 Passkey attachment controls and Sign Out All Devices button', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/settings']}>
          <AuthContext.Provider
            value={makeAuthValue({
              user: { id: 'u1', username: 'anil-kumar', email: 'admin@cybershieldx.in', role: 'admin' },
            })}
          >
            <SettingsPage />
          </AuthContext.Provider>
        </MemoryRouter>
      );
    });

    expect(container.textContent).toContain('ADMIN ZERO-TRUST');
    expect(container.textContent).toContain('Attach Passkey');
    expect(container.textContent).toContain('Sign Out All Devices');
  });
});
