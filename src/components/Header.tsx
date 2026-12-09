import React from 'react';
import { motion } from 'motion/react';
import { Flame, Volume2, VolumeX, X as MultiplySymbol } from 'lucide-react';
import { AppView } from '../types/multiply';

interface HeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  currentStreak: number;
  practicedToday: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  animationsEnabled: boolean;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'explore', label: 'Tables' },
  { id: 'visual', label: 'Visual' },
  { id: 'challenge', label: 'Challenge' },
  { id: 'poster', label: 'Poster' },
  { id: 'settings', label: 'Settings' },
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onChangeView,
  currentStreak,
  practicedToday,
  soundEnabled,
  onToggleSound,
  animationsEnabled,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#A4B3A7]/12 bg-[#0B1210]/85 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-11 md:h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Brand mark with animated multiplication symbol & tagline */}
        <button
          type="button"
          onClick={() => onChangeView('explore')}
          className="flex items-center gap-2 md:gap-3 text-left whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A] rounded-lg pr-1"
        >
          <motion.span
            whileHover={animationsEnabled ? { rotate: 90, scale: 1.06 } : undefined}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="w-7 h-7 md:w-9 md:h-9 rounded-lg md:rounded-xl bg-gradient-to-br from-[#B6F36A] to-[#36C98F] flex items-center justify-center text-[#0B1210] shadow-[0_0_20px_-4px_rgba(182,243,106,0.45)] shrink-0"
          >
            <MultiplySymbol className="w-4 h-4 md:w-5 md:h-5 stroke-[2.75]" aria-hidden="true" />
          </motion.span>
          <span className="flex flex-col leading-none">
            <span className="font-display font-bold text-base md:text-lg tracking-tight text-[#E8F0E9]">
              MULTIPLY
            </span>
            <span className="hidden sm:block text-[10px] tracking-[0.18em] text-[#A4B3A7] font-medium mt-1">
              LEARN • PRACTICE • MASTER
            </span>
          </span>
        </button>

        {/* Zone 2: Desktop concise single-line navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A] rounded ${
                  isActive ? 'text-[#B6F36A]' : 'text-[#A4B3A7] hover:text-[#E8F0E9]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId={animationsEnabled ? 'header-nav-underline' : undefined}
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#B6F36A] rounded-full"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Streak indicator + Sound mute toggle */}
        <div className="flex items-center gap-1.5 md:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onChangeView('challenge')}
            title={
              practicedToday
                ? 'Today’s practice completed'
                : 'Complete 5 correct answers in Challenge Mode to earn today’s streak'
            }
            className="flex items-center gap-1.5 md:gap-2 px-2 py-1 md:px-3 md:py-1.5 rounded-lg md:rounded-xl bg-[#17251D] border border-[#A4B3A7]/15 hover:border-[#B6F36A]/40 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A]"
          >
            <motion.span
              animate={
                animationsEnabled && practicedToday
                  ? { scale: [1, 1.14, 1] }
                  : undefined
              }
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="flex items-center"
            >
              <Flame
                className={`w-3.5 h-3.5 md:w-4 md:h-4 ${
                  currentStreak > 0 ? 'text-[#B6F36A] fill-[#B6F36A]/25' : 'text-[#A4B3A7]'
                }`}
                aria-hidden="true"
              />
            </motion.span>
            <span className="font-mono text-[11px] md:text-xs font-semibold tabular-nums text-[#E8F0E9]">
              {currentStreak}d
            </span>
            <span className="hidden lg:inline text-xs text-[#A4B3A7]">
              {practicedToday ? '· Done' : '· Streak'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound effects on (click to mute)' : 'Sound effects muted (click to enable)'}
            className={`w-7 h-7 md:w-9 md:h-9 rounded-lg md:rounded-xl border flex items-center justify-center transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A] ${
              soundEnabled
                ? 'bg-[#17251D] border-[#36C98F]/45 text-[#B6F36A]'
                : 'bg-[#17251D]/70 border-[#A4B3A7]/15 text-[#A4B3A7] hover:text-[#E8F0E9]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 md:w-4 md:h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 md:w-4 md:h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-between px-2 py-1 border-t border-[#A4B3A7]/10 overflow-x-auto gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeView(item.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-[#17251D] text-[#B6F36A]'
                  : 'text-[#A4B3A7] hover:text-[#E8F0E9]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
