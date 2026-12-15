import React, { useRef } from 'react';
import { AwarenessRankInfo, NavTab } from '../types';
import { AnimatedNumber } from './Icons';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  points: number;
  rank: AwarenessRankInfo;
  onSecretAdminTrigger: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'home', label: 'الافتتاحية' },
  { id: 'quiz', label: 'مختبر التحقق' },
  { id: 'analyzer', label: 'فاحص الصور' },
  { id: 'observatory', label: 'المرصد البصري' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  points,
  rank,
  onSecretAdminTrigger,
}) => {
  const tapCountRef = useRef(0);
  const lastTapTimeRef = useRef(0);

  const handleBrandClick = () => {
    const now = Date.now();
    if (now - lastTapTimeRef.current > 2500) {
      tapCountRef.current = 1;
    } else {
      tapCountRef.current += 1;
    }
    lastTapTimeRef.current = now;

    if (tapCountRef.current >= 7) {
      tapCountRef.current = 0;
      onSecretAdminTrigger();
      return;
    }
    onSelectTab('home');
  };

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#FAF8F4] border-b border-[#0F172A]/18">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
        {/* Zone 1: Editorial Wordmark (7 consecutive taps opens hidden admin panel) */}
        <button
          type="button"
          onClick={handleBrandClick}
          className="flex items-center gap-2.5 min-h-[48px] text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer select-none"
          aria-label="بصيرة"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-6 h-6 text-[#0F172A] shrink-0"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
            aria-hidden="true"
          >
            <rect x="2.5" y="4.5" width="19" height="15" />
            <path d="M5.5 12C7.2 9.3 9.4 8 12 8C14.6 8 16.8 9.3 18.5 12C16.8 14.7 14.6 16 12 16C9.4 16 7.2 14.7 5.5 12Z" />
            <circle cx="12" cy="12" r="1.75" fill="#B91C1C" stroke="none" />
          </svg>
          <span className="font-editorial text-xl font-extrabold tracking-tight text-[#0F172A]">
            بصيرة
          </span>
        </button>

        {/* Zone 2: Desktop Single-Line Editorial Navigation */}
        <nav
          className="hidden md:flex items-center gap-8"
          aria-label="أقسام المجلة"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative h-14 px-1 text-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F172A] ${
                  isActive
                    ? 'font-bold text-[#0F172A]'
                    : 'font-medium text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 right-0 left-0 h-[2px] bg-[#B91C1C]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Awareness Index Ledger */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2 min-h-[48px] px-2 text-[#0F172A] hover:text-[#B91C1C] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F172A]"
          title="مؤشر البصيرة"
        >
          <span className="text-xs text-[#475569] hidden sm:inline">مؤشر البصيرة</span>
          <span className="text-[#C8C1B3] hidden sm:inline" aria-hidden="true">/</span>
          <AnimatedNumber
            value={points}
            className="text-base font-bold text-[#0F172A]"
          />
          <span className="text-xs font-semibold text-[#475569]">
            {rank.title}
          </span>
        </button>
      </div>
    </header>
  );
};
