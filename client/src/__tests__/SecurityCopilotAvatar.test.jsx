import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import SecurityCopilot from '../components/chatbot/SecurityCopilot';
import api from '../services/api';

// Mock framer-motion cleanly for deterministic JSDOM AnimatePresence behavior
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

  const motionCache = {};
  return {
    motion: new Proxy(motionCache, {
      get: (target, tag) => {
        if (!target[tag]) {
          target[tag] = ReactLib.forwardRef(({ children, ...props }, ref) =>
            ReactLib.createElement(tag, { ref, ...stripMotionProps(props) }, children)
          );
        }
        return target[tag];
      },
    }),
    AnimatePresence: ({ children }) => <>{children}</>,
    useReducedMotion: () => true,
  };
});

// Mock API service
jest.mock('../services/api', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

describe('SecurityCopilot — CyberBot Avatar, Outside-Click Hide & Chat Persistence', () => {
  let container;
  let root;

  beforeAll(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
  });

  beforeEach(() => {
    window.sessionStorage.clear();
    api.post.mockResolvedValue({
      data: {
        content: 'Test reply from CyberBot',
        model: 'Google Gemini 2.5 Flash',
        provider: 'Google AI Studio',
      },
    });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    container = null;
  });

  test('1. Floating action trigger renders CyberBot avatar image (/bot-avatar.png)', () => {
    act(() => {
      root.render(<SecurityCopilot />);
    });

    const button = container.querySelector('button[aria-label="Open Security Copilot"]');
    expect(button).not.toBeNull();

    const avatarImg = button.querySelector('img[alt="CyberBot Copilot"]');
    expect(avatarImg).not.toBeNull();
    expect(avatarImg.getAttribute('src')).toBe('/bot-avatar.png');
  });

  test('2. Opening the copilot reveals header with CyberBot avatar and COPILOT badge', () => {
    act(() => {
      root.render(<SecurityCopilot />);
    });

    const trigger = container.querySelector('button[aria-label="Open Security Copilot"]');
    act(() => {
      trigger.click();
    });

    const headerAvatar = container.querySelector('img[alt="CyberBot"]');
    expect(headerAvatar).not.toBeNull();
    expect(headerAvatar.getAttribute('src')).toBe('/bot-avatar.png');

    expect(container.textContent).toContain('CyberBot');
    expect(container.textContent).toContain('COPILOT');
  });

  test('3. Assistant messages render CyberBot avatar icon and intelligence badge', () => {
    act(() => {
      root.render(<SecurityCopilot />);
    });

    const trigger = container.querySelector('button[aria-label="Open Security Copilot"]');
    act(() => {
      trigger.click();
    });

    expect(container.textContent).toContain('CyberBot Intelligence');
  });

  test('4. Tapping outside hides popup while preserving chat until Clear is clicked, and escapes HTML payloads', async () => {
    act(() => {
      root.render(<SecurityCopilot />);
    });

    const trigger = container.querySelector('button[aria-label="Open Security Copilot"]');
    act(() => {
      trigger.click();
    });
    expect(container.querySelector('[data-testid="cyberbot-popup"]')).not.toBeNull();

    // Send a message containing an HTML injection attempt
    const input = container.querySelector('input[type="text"]');
    const form = input.closest('form');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(input, '<img src=x onerror=alert(1)> audit ports');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.textContent).toContain('Test reply from CyberBot');
    // Must escape raw <img> XSS payload instead of rendering an actual injected <img> tag
    expect(container.querySelector('img[src="x"]')).toBeNull();

    // Tap main screen outside popup -> popup closes cleanly
    await act(async () => {
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    expect(container.querySelector('img[alt="CyberBot Copilot"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="cyberbot-popup"]')).toBeNull();

    // Re-open by tapping CyberBot face -> previous messages are still preserved!
    await act(async () => {
      trigger.click();
    });
    expect(container.querySelector('[data-testid="cyberbot-popup"]')).not.toBeNull();
    expect(container.textContent).toContain('Test reply from CyberBot');

    // Click Clear -> resets chat cleanly
    const clearBtn = container.querySelector('[data-testid="cyberbot-clear-btn"]');
    await act(async () => {
      clearBtn.click();
    });
    expect(container.textContent).not.toContain('Test reply from CyberBot');
  });

  test('5. Scrolls to start of new AI reply, exposes Scroll-to-Bottom arrow, and opens recommended tools on Home', async () => {
    window.HTMLElement.prototype.scrollIntoView.mockClear();
    api.post.mockResolvedValueOnce({
      data: {
        content: 'Start of reply: Use **Subfinder** for subdomain discovery and **Lakera Gandalf** for LLM red-teaming.',
        model: 'Google Gemini 2.5 Flash',
        provider: 'Google AI Studio',
      },
    });

    await act(async () => {
      root.render(<SecurityCopilot />);
    });

    const trigger = container.querySelector('button[aria-label="Open Security Copilot"]');
    await act(async () => {
      trigger.click();
    });

    const input = container.querySelector('input[type="text"]');
    const form = input.closest('form');
    await act(async () => {
      const setVal = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setVal.call(input, 'Recommend a subdomain recon tool');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 30));
    });

    // Should scroll to the START of the new assistant reply
    expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });

    // Simulate user reading near top so floating Scroll-to-Bottom (↓) button renders
    const messagesBox = container.querySelector('[data-testid="cyberbot-messages-container"]');
    Object.defineProperty(messagesBox, 'scrollHeight', { value: 650, configurable: true });
    Object.defineProperty(messagesBox, 'clientHeight', { value: 240, configurable: true });
    Object.defineProperty(messagesBox, 'scrollTop', { value: 20, configurable: true });

    await act(async () => {
      messagesBox.dispatchEvent(new Event('scroll', { bubbles: true }));
    });

    const scrollBtn = container.querySelector('[data-testid="cyberbot-scroll-bottom-btn"]');
    expect(scrollBtn).not.toBeNull();
    await act(async () => {
      scrollBtn.click();
    });
    expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'end',
    });

    // Recommended tool button (**Subfinder**) should close popup and navigate to /?tool=subfinder
    const subfinderBtn = container.querySelector('[data-cyberbot-tool="subfinder"]');
    expect(subfinderBtn).not.toBeNull();
    await act(async () => {
      subfinderBtn.click();
    });
    expect(container.querySelector('[data-testid="cyberbot-popup"]')).toBeNull();
    expect(window.location.search).toBe('?tool=subfinder');
    window.history.replaceState({}, '', '/');
  });
});
