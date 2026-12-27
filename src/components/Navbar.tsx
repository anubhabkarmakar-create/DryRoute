import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { DryRouteLogo } from './DryRouteLogo';

export type AppView = 'landing' | 'planner' | 'dashboard' | 'hotspots';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onPlanClick: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'landing', label: 'Overview' },
  { id: 'planner', label: 'Planner' },
  { id: 'dashboard', label: 'Map' },
  { id: 'hotspots', label: 'Hotspots' },
];

export function Navbar({ activeView, onNavigate, onPlanClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: AppView) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[#27272A] bg-[#09090B]/92 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Compact wordmark */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="flex shrink-0 items-center gap-2.5 text-left whitespace-nowrap transition-opacity hover:opacity-85"
        >
          <DryRouteLogo className="h-6 w-6 shrink-0" />
          <span className="font-display text-[15px] font-semibold tracking-tight text-[#F4F4F5]">
            DryRoute
          </span>
        </button>

        {/* Zone 2: Minimal navigation links */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative whitespace-nowrap shrink-0 py-1 text-[13px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-[#F4F4F5]'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[1.5px] bg-[#22D3EE]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onPlanClick}
            className="hidden whitespace-nowrap shrink-0 rounded bg-[#22D3EE] px-3.5 py-1.5 text-xs font-semibold text-[#09090B] transition-all duration-150 hover:bg-[#67E8F9] active:scale-[0.98] sm:inline-flex"
          >
            Plan Your Journey
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#27272A] text-[#F4F4F5] transition-colors hover:bg-[#18181B] md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#27272A] bg-[#09090B]/98 px-4 pb-4 pt-2 backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-0.5" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`rounded px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#18181B] text-[#22D3EE]'
                      : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-[#F4F4F5]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPlanClick();
              }}
              className="mt-2 w-full rounded bg-[#22D3EE] px-4 py-2.5 text-center text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#67E8F9]"
            >
              Plan Your Journey
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
