import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';

// Mock AuthContext
const mockLogout = jest.fn();
jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { username: 'ani12000', name: 'Anil Kumar', email: 'anil@example.com' },
    logout: mockLogout,
  }),
}));

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('Dashboard Tools Breakdown & Welcome Modal Reliability', () => {
  let container;
  let root;

  beforeAll(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    HTMLCanvasElement.prototype.getContext = () => ({
      fillRect: () => {},
      clearRect: () => {},
      getImageData: () => ({ data: [] }),
      putImageData: () => {},
      createImageData: () => ({ data: [] }),
      setTransform: () => {},
      drawImage: () => {},
      save: () => {},
      fillText: () => {},
      restore: () => {},
      beginPath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      closePath: () => {},
      stroke: () => {},
      translate: () => {},
      scale: () => {},
      rotate: () => {},
      arc: () => {},
      fill: () => {},
    });
  });

  beforeEach(() => {
    sessionStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    jest.clearAllMocks();
  });

  afterEach(() => {
    act(() => {
      if (root) root.unmount();
    });
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    sessionStorage.clear();
  });

  test('1. Renders 100+ tools available with 3 actionable status tabs (Zero Coming Soon)', () => {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/dashboard']}>
          <DashboardPage />
        </MemoryRouter>
      );
    });

    const infoBar = container.textContent;
    expect(infoBar).toContain('100+ tools available');
    expect(infoBar).toContain('97 Free & Working');
    expect(infoBar).toContain('46 Tool Repositories');
    expect(infoBar).toContain('5 Pro & Account');
    expect(infoBar.toUpperCase()).not.toContain('COMING SOON');

    // Click Free & Working filter tab -> filters down to 97 free tools only
    const freeBtn = container.querySelector('[data-testid="status-filter-free"]');
    expect(freeBtn).not.toBeNull();
    act(() => {
      freeBtn.click();
    });
    expect(container.textContent).toContain('97 tools available');
    expect(container.textContent).toContain('0 Tool Repositories');

    // Click Tool Repository filter tab -> filters down to 46 open-source CLI/repo tools only
    const repoBtn = container.querySelector('[data-testid="status-filter-repository"]');
    expect(repoBtn).not.toBeNull();
    act(() => {
      repoBtn.click();
    });
    expect(container.textContent).toContain('46 tools available');
    expect(container.textContent).toContain('0 Free & Working');
    // Domain dropdown option counts synchronize with active tab (Tool Repository)
    const domainSelect = container.querySelector('select[aria-label="Filter by security domain"]');
    const dnsOption = Array.from(domainSelect.options).find((o) => o.value === 'DNS & Network Intelligence');
    const reconOption = Array.from(domainSelect.options).find((o) => o.value === 'Reconnaissance');
    expect(dnsOption.textContent).toContain('(0)');
    expect(reconOption.textContent).toContain('(1)');

    // Click Pro & Account filter tab -> filters down to 5 commercial vendor tools only
    const proBtn = container.querySelector('[data-testid="status-filter-commercial"]');
    expect(proBtn).not.toBeNull();
    act(() => {
      proBtn.click();
    });
    expect(container.textContent).toContain('5 tools available');
    expect(container.textContent).toContain('5 Pro & Account');
  });

  test('2. Dynamic breakdown recalculates when filtering by search query and shows connected link labels', () => {
    jest.useFakeTimers();
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/dashboard']}>
          <DashboardPage />
        </MemoryRouter>
      );
    });

    const searchInput = container.querySelector('input[type="text"]');
    expect(searchInput).not.toBeNull();

    act(() => {
      // Search for 'dns'
      searchInput.value = 'dns';
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    // Advance debounce timer (150ms)
    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(container.textContent).toContain('Free & Working');
    expect(container.textContent).toContain('Tool Repositories');
    expect(container.querySelectorAll('[data-testid="connected-source-label"]').length).toBeGreaterThan(0);
    jest.useRealTimers();
  });

  test('3. Welcome modal reliably appears when cybershield_show_welcome is set on login', () => {
    sessionStorage.setItem('cybershield_show_welcome', 'true');
    sessionStorage.setItem('cybershield_show_welcome_in_test', 'true');

    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/dashboard']}>
          <DashboardPage />
        </MemoryRouter>
      );
    });

    // Verify modal elements are rendered
    const welcomeTitle = container.querySelector('#welcome-dialog-title');
    expect(welcomeTitle).not.toBeNull();
    expect(welcomeTitle.textContent).toContain('WELCOME');

    const usernameBadge = container.textContent;
    expect(usernameBadge).toContain('ani12000');

    // Verify "Enter Dashboard" button exists and dismisses modal
    const enterBtn = Array.from(container.querySelectorAll('button')).find(
      (btn) => btn.textContent.includes('Enter Dashboard')
    );
    expect(enterBtn).not.toBeNull();

    act(() => {
      enterBtn.click();
    });

    // Modal dismissed
    expect(container.querySelector('#welcome-dialog-title')).toBeNull();
    expect(sessionStorage.getItem('cybershield_show_welcome')).toBeNull();
    expect(sessionStorage.getItem('cybershield_dashboard_welcome_seen')).toBe('true');
  });

  test('4. Renders Google Gemini-style pill search bar and hero headline with RGB accent', () => {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/dashboard']}>
          <DashboardPage />
        </MemoryRouter>
      );
    });

    // Verify headline content
    expect(container.textContent).toContain('Powerful Tools for a');
    expect(container.textContent).toContain('Safer Digital World');

    // Verify Gemini-style pill search container exists with rounded-full
    const searchPill = container.querySelector('.rounded-full input[type="text"]');
    expect(searchPill).not.toBeNull();
    expect(searchPill.getAttribute('placeholder')).toContain("Search tools");
  });
});
