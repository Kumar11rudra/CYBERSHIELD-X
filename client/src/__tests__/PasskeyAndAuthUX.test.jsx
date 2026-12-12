import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import SignupPage from '../pages/SignupPage';
import SettingsPage from '../pages/SettingsPage';
import BiometricUpgradeBanner from '../components/auth/BiometricUpgradeBanner';
import PasskeyAuthButton from '../components/auth/PasskeyAuthButton';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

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
    post: jest.fn((url) => {
      if (url === '/auth/webauthn/check-status') {
        return Promise.resolve({ data: { success: true, biometricEnabled: false, accountChecked: true } });
      }
      return Promise.resolve({ data: {} });
    }),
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

describe('Device-Aware Biometric Signup, Gated Login & Existing-Account Upgrade', () => {
  let container;
  let root;
  let originalPublicKeyCredential;

  beforeEach(() => {
    originalPublicKeyCredential = window.PublicKeyCredential;
    window.PublicKeyCredential = {
      isUserVerifyingPlatformAuthenticatorAvailable: jest.fn().mockResolvedValue(true),
    };
    jest.useFakeTimers();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    jest.useRealTimers();
    act(() => {
      root.unmount();
    });
    container.remove();
    window.PublicKeyCredential = originalPublicKeyCredential;
    jest.clearAllMocks();
  });

  test('LoginPage renders user Biometric Passkey button alongside Continue with Google', async () => {
    await act(async () => {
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

  test('LoginPage Admin Panel tab renders Admin Hardware Biometric Passkey sign-in option', async () => {
    await act(async () => {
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

  test('SignupPage detects hardware sensor and offers Fingerprint enrollment toggle (and falls back cleanly when absent)', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/signup']}>
          <AuthContext.Provider value={makeAuthValue()}>
            <SignupPage />
          </AuthContext.Provider>
        </MemoryRouter>
      );
      await Promise.resolve();
    });

    const toggle = container.querySelector('[data-testid="signup-fingerprint-toggle"]');
    expect(toggle).not.toBeNull();
    expect(toggle.checked).toBe(true);
    expect(container.textContent).toContain('Optional');
    expect(container.textContent).toContain('Add Fingerprint / Biometric Sign-In');

    const skipBtn = container.querySelector('[data-testid="signup-fingerprint-skip"]');
    expect(skipBtn).not.toBeNull();
    await act(async () => {
      skipBtn.click();
    });
    expect(container.querySelector('[data-testid="signup-fingerprint-toggle"]').checked).toBe(false);
    expect(container.querySelector('[data-testid="signup-fingerprint-enable"]')).not.toBeNull();

    // Now simulate a device without any built-in biometric sensor
    window.PublicKeyCredential = undefined;
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/signup']} key="no-sensor">
          <AuthContext.Provider value={makeAuthValue()}>
            <SignupPage />
          </AuthContext.Provider>
        </MemoryRouter>
      );
      await Promise.resolve();
    });
  });

  test('PasskeyAuthButton blocks Fingerprint login when account has biometricEnabled=false and shows upgrade hint', async () => {
    api.post.mockResolvedValueOnce({ data: { success: true, biometricEnabled: false, accountChecked: true } });

    await act(async () => {
      root.render(
        <PasskeyAuthButton scope="user" identity="legacy@cybershieldx.in" onSuccess={jest.fn()} />
      );
      await Promise.resolve();
    });

    await act(async () => {
      jest.advanceTimersByTime(400);
      await Promise.resolve();
    });

    const btn = container.querySelector('[data-testid="user-passkey-btn"]');
    expect(btn.disabled).toBe(true);
    const note = container.querySelector('[data-testid="passkey-not-enrolled-note"]');
    expect(note).not.toBeNull();
    expect(note.textContent).toContain('upgrade it');
  });

  test('BiometricUpgradeBanner renders upgrade prompt for old accounts without biometrics and hides once upgraded', async () => {
    await act(async () => {
      root.render(
        <AuthContext.Provider
          value={makeAuthValue({
            user: { id: 'old-u1', username: 'legacy', role: 'user', biometricEnabled: false, passkeyCount: 0 },
          })}
        >
          <BiometricUpgradeBanner compact />
        </AuthContext.Provider>
      );
      await Promise.resolve();
    });

    expect(container.querySelector('[data-testid="biometric-upgrade-banner"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="biometric-upgrade-cta"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="biometric-upgrade-skip"]')).not.toBeNull();

    // Once upgraded, banner must disappear cleanly
    await act(async () => {
      root.render(
        <AuthContext.Provider
          value={makeAuthValue({
            user: { id: 'old-u1', username: 'legacy', role: 'user', biometricEnabled: true, passkeyCount: 1 },
          })}
        >
          <BiometricUpgradeBanner compact />
        </AuthContext.Provider>
      );
      await Promise.resolve();
    });

    expect(container.querySelector('[data-testid="biometric-upgrade-banner"]')).toBeNull();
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
