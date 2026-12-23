import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';
import api from '../services/api';

global.IS_REACT_ACT_ENVIRONMENT = true;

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
    get: jest.fn(() => Promise.resolve({ data: { enabled: true, clientId: 'test-google-client-id.apps.googleusercontent.com' } })),
    post: jest.fn(() => Promise.resolve({ data: { success: true } })),
  },
}));

describe('GoogleSignInButton UI/UX & Popup Stability', () => {
  let container;
  let root;
  let initializeMock;
  let renderButtonMock;
  let origClientId;

  beforeEach(() => {
    origClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
    delete process.env.REACT_APP_GOOGLE_CLIENT_ID;
    api.get.mockResolvedValue({
      data: { enabled: true, clientId: 'test-google-client-id.apps.googleusercontent.com' },
    });
    api.post.mockResolvedValue({ data: { success: true } });
    initializeMock = jest.fn();
    renderButtonMock = jest.fn((el) => {
      const div = document.createElement('div');
      div.setAttribute('data-testid', 'mock-gsi-iframe-btn');
      el.appendChild(div);
    });

    window.google = {
      accounts: {
        id: {
          initialize: initializeMock,
          renderButton: renderButtonMock,
          prompt: jest.fn(),
        },
      },
    };

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    if (origClientId !== undefined) {
      process.env.REACT_APP_GOOGLE_CLIENT_ID = origClientId;
    } else {
      delete process.env.REACT_APP_GOOGLE_CLIENT_ID;
    }
    act(() => {
      root.unmount();
    });
    container.remove();
    delete window.google;
    jest.clearAllMocks();
  });

  test('initializes popup mode with signup context and does not flicker/re-init when onSuccess reference changes', async () => {
    const cb1 = jest.fn();
    const cb2 = jest.fn();

    await act(async () => {
      root.render(<GoogleSignInButton label="Continue with Google" contextMode="signup" onSuccess={cb1} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(api.get).toHaveBeenCalledWith('/auth/google/config');
    expect(initializeMock).toHaveBeenCalledTimes(1);
    expect(initializeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        client_id: 'test-google-client-id.apps.googleusercontent.com',
        ux_mode: 'popup',
        context: 'signup',
      })
    );
    expect(renderButtonMock).toHaveBeenCalledTimes(1);

    // Re-render with a fresh inline onSuccess function (simulating user typing in Signup/Login inputs)
    await act(async () => {
      root.render(<GoogleSignInButton label="Continue with Google" contextMode="signup" onSuccess={cb2} />);
      await Promise.resolve();
    });

    // Must NOT tear down or re-initialize the Google button
    expect(initializeMock).toHaveBeenCalledTimes(1);
    expect(renderButtonMock).toHaveBeenCalledTimes(1);
  });

  test('shows waking-up message and retries config on click instead of claiming unconfigured when server is unreachable', async () => {
    const toast = require('react-hot-toast').default;
    const netErr = new Error('Network Error');
    netErr.code = 'ERR_NETWORK';
    api.get.mockRejectedValueOnce(netErr).mockResolvedValueOnce({
      data: { enabled: true, clientId: 'recovered-client.apps.googleusercontent.com' },
    });

    await act(async () => {
      root.render(<GoogleSignInButton label="Continue with Google" contextMode="signin" onSuccess={jest.fn()} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    const btn = container.querySelector('[data-testid="google-signin-button"]');
    expect(btn).not.toBeNull();

    await act(async () => {
      btn.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(api.get).toHaveBeenCalledTimes(2);
    expect(toast).not.toHaveBeenCalledWith(expect.stringContaining('not configured yet'), expect.anything());
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('Google Sign-In connected'));
  });

  test('shows not configured message only when server explicitly returns enabled: false', async () => {
    const toast = require('react-hot-toast').default;
    api.get.mockResolvedValue({ data: { enabled: false, clientId: null } });

    await act(async () => {
      root.render(<GoogleSignInButton label="Continue with Google" contextMode="signin" onSuccess={jest.fn()} />);
      await Promise.resolve();
      await Promise.resolve();
    });

    const btn = container.querySelector('[data-testid="google-signin-button"]');
    expect(btn).not.toBeNull();

    await act(async () => {
      btn.click();
      await Promise.resolve();
    });

    expect(toast).toHaveBeenCalledWith(
      expect.stringContaining('not configured yet'),
      expect.anything()
    );
  });
});
