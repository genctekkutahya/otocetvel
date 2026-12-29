import React from 'react';
import { BarChart3, Layers, ParkingSquare, Ruler } from 'lucide-react';
import type { ViewMode } from '../types/car';

export type MobileNavSection = 'stage' | 'garage' | 'metrics' | 'atlas';

export interface MobileBottomNavProps {
  activeSection: MobileNavSection;
  activeView: ViewMode;
  onNavigate: (section: MobileNavSection) => void;
}

const NAV_ITEMS: Array<{
  id: MobileNavSection;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}> = [
  { id: 'stage', label: 'Çizim', icon: Layers },
  { id: 'garage', label: 'Garaj', icon: ParkingSquare },
  { id: 'metrics', label: 'Ölçüler', icon: Ruler },
  { id: 'atlas', label: 'Atlas', icon: BarChart3 },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeSection,
  activeView,
  onNavigate,
}) => {
  return (
    <nav
      aria-label="Mobil Hızlı Gezinme"
      data-testid="mobile-bottom-nav"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E7EC] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-[58px]">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive =
            activeSection === id ||
            (id === 'garage' && activeSection === 'stage' && activeView === 'top');

          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors active:bg-[#F5F6F8] cursor-pointer ${
                isActive ? 'text-[#0057FF]' : 'text-[#525866]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-5 h-[2px] bg-[#0057FF]"
                />
              )}
              <Icon className="w-[19px] h-[19px] shrink-0" aria-hidden={true} />
              <span className="text-[11px] font-semibold tracking-[-0.01em] leading-none">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
