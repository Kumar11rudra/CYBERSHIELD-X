import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import TeamPage from '../pages/TeamPage';
import Tilt3DCard from '../components/common/Tilt3DCard';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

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
    useReducedMotion: () => false,
  };
});

describe('TeamPage 3D Operative Showcase & Tilt3DCard', () => {
  let container;
  let root;

  beforeAll(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
  });

  beforeEach(() => {
    mockNavigate.mockClear();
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

  test('1. Founder Anil Kumar renders resting-on-card 3D operative next to his 3D tilted card', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <TeamPage />
        </MemoryRouter>
      );
    });

    const founderShowcase = container.querySelector('[data-testid="founder-3d-showcase"]');
    const founder3D = container.querySelector('[data-testid="cyber-operative-3d-anil-kumar"]');
    expect(founderShowcase).not.toBeNull();
    expect(founder3D).not.toBeNull();
    expect(founder3D.getAttribute('data-pose')).toBe('resting-on-card');
    expect(container.textContent).toContain('Anil Kumar');
    // No top header bar, no 3D OPERATIVE pill, no Admin Access key link, single FOUNDER & LEAD label
    expect(container.querySelector('header')).toBeNull();
    expect(container.querySelector('button[aria-label="Admin Access"]')).toBeNull();
    expect(container.textContent).not.toContain('3D OPERATIVE SHOWCASE');
    expect((container.textContent.match(/FOUNDER & LEAD/g) || []).length).toBe(1);
  });

  test('2. All 5 core specialists render standing 3D operatives inside Tilt3DCard pedestals', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <TeamPage />
        </MemoryRouter>
      );
    });

    for (const memberId of ['suryansh', 'aryan-patel', 'pranav', 'ankita', 'sushant']) {
      const card = container.querySelector(`[data-testid="team-card-${memberId}"]`);
      const figure = container.querySelector(`[data-testid="cyber-operative-3d-${memberId}"]`);
      expect(card).not.toBeNull();
      expect(card.getAttribute('data-tilt-3d')).toBe('true');
      expect(figure).not.toBeNull();
      expect(figure.getAttribute('data-pose')).toBe('standing');
    }
  });

  test('3. Clicking a specialist opens the 3D Dossier modal and closes cleanly', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <TeamPage />
        </MemoryRouter>
      );
    });

    const card = container.querySelector('[data-testid="team-card-aryan-patel"]');
    await act(async () => {
      card.click();
    });

    expect(container.textContent).toContain('CYBERSHIELD X CORE TEAM · VERIFIED');
    const closeBtn = container.querySelector('button[aria-label="Close Team Member Dossier"]');
    expect(closeBtn).not.toBeNull();

    await act(async () => {
      closeBtn.click();
    });
    expect(container.querySelector('button[aria-label="Close Team Member Dossier"]')).toBeNull();
  });

  test('4. Tilt3DCard applies perspective rotateX/rotateY transform in place on pointer move and resets on leave', async () => {
    await act(async () => {
      root.render(
        <Tilt3DCard data-testid="tilt-sample">
          <span>3D Content</span>
        </Tilt3DCard>
      );
    });

    const el = container.querySelector('[data-testid="tilt-sample"]');
    el.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: 200,
      height: 100,
      right: 200,
      bottom: 100,
    });

    await act(async () => {
      el.dispatchEvent(
        new MouseEvent('pointermove', { bubbles: true, clientX: 180, clientY: 20 })
      );
      await new Promise((r) => setTimeout(r, 25));
    });

    expect(el.style.transform).toContain('perspective(950px)');
    expect(el.style.transform).toContain('rotateX(');
    expect(el.style.transform).toContain('rotateY(');
    expect(el.style.transform).not.toContain('rotateY(0deg)');

    await act(async () => {
      el.dispatchEvent(new MouseEvent('pointerout', { bubbles: true }));
      el.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }));
    });
    expect(el.style.transform).toBe('perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  });
});
