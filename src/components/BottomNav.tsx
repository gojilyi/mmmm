import React from 'react';
import { NavTab } from '../types';
import {
  IconDossierVerify,
  IconForensicLoupe,
  IconObservatory,
  IconPressHome,
} from './Icons';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const ITEMS: {
  id: NavTab;
  label: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'home', label: 'الرئيسية', Icon: IconPressHome },
  { id: 'quiz', label: 'التحقق', Icon: IconDossierVerify },
  { id: 'analyzer', label: 'الفاحص', Icon: IconForensicLoupe },
  { id: 'observatory', label: 'المرصد', Icon: IconObservatory },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F4] border-t border-[#0F172A]/20 pb-safe"
      aria-label="شريط التنقل السفلي"
    >
      <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
        {ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[48px] gap-1 press-tactile cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F172A] ${
                active ? 'text-[#0F172A]' : 'text-[#57534E]'
              }`}
            >
              {active && (
                <span
                  className="absolute top-0 right-5 left-5 h-[2px] bg-[#B91C1C]"
                  aria-hidden="true"
                />
              )}
              <Icon className="w-5 h-5" />
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  active ? 'font-bold text-[#0F172A]' : 'font-medium text-[#57534E]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
