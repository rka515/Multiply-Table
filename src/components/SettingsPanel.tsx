import React, { useState } from 'react';
import { Settings, Sparkles, Trash2, Volume2, VolumeX } from 'lucide-react';
import { AppSettings } from '../types/multiply';

interface SettingsPanelProps {
  settings: AppSettings;
  systemReducedMotion: boolean;
  onToggleAnimations: () => void;
  onToggleSound: () => void;
  onResetStreak: () => void;
  onResetStats: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  systemReducedMotion,
  onToggleAnimations,
  onToggleSound,
  onResetStreak,
  onResetStats,
}) => {
  const [confirmResetStreak, setConfirmResetStreak] = useState(false);
  const [confirmResetStats, setConfirmResetStats] = useState(false);

  return (
    <section aria-labelledby="settings-heading" className="surface-card rounded-2xl p-5 sm:p-7 max-w-3xl">
      <div className="pb-5 border-b border-[#A4B3A7]/12">
        <h2
          id="settings-heading"
          className="font-display font-bold text-2xl text-[#E8F0E9] flex items-center gap-2.5"
        >
          <Settings className="w-5 h-5 text-[#36C98F]" aria-hidden="true" />
          Settings
        </h2>
        <p className="text-xs sm:text-sm text-[#A4B3A7] mt-1">
          Customize motion, audio feedback, and local browser data.
        </p>
      </div>

      <div className="divide-y divide-[#A4B3A7]/12">
        {/* Enable/Disable Animations */}
        <div className="py-5 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#B6F36A] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="font-display font-semibold text-base text-[#E8F0E9]">
                Animations & Number Explosion
              </h3>
              <p className="text-xs sm:text-sm text-[#A4B3A7] mt-0.5">
                Toggle sequential Number Explosion reveals and UI transitions.
                {systemReducedMotion &&
                  ' (Your device currently has Reduced Motion enabled.)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.animationsEnabled}
            onClick={onToggleAnimations}
            className={`relative w-14 h-8 rounded-full transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A] ${
              settings.animationsEnabled ? 'bg-[#36C98F]' : 'bg-[#0B1210] border border-[#A4B3A7]/25'
            }`}
          >
            <span className="sr-only">Toggle animations</span>
            <span
              className={`block w-6 h-6 rounded-full bg-[#E8F0E9] shadow transition-transform duration-200 ${
                settings.animationsEnabled ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Enable/Disable Sound Effects */}
        <div className="py-5 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            {settings.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-[#B6F36A] shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-5 h-5 text-[#A4B3A7] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <h3 className="font-display font-semibold text-base text-[#E8F0E9]">
                Sound Effects
              </h3>
              <p className="text-xs sm:text-sm text-[#A4B3A7] mt-0.5">
                Subtle offline tones for button presses, table generation, and achievement unlocks.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={onToggleSound}
            className={`relative w-14 h-8 rounded-full transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A] ${
              settings.soundEnabled ? 'bg-[#36C98F]' : 'bg-[#0B1210] border border-[#A4B3A7]/25'
            }`}
          >
            <span className="sr-only">Toggle sound effects</span>
            <span
              className={`block w-6 h-6 rounded-full bg-[#E8F0E9] shadow transition-transform duration-200 ${
                settings.soundEnabled ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Reset Streak Data */}
        <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-semibold text-base text-[#E8F0E9]">
              Reset Daily Streak Data
            </h3>
            <p className="text-xs sm:text-sm text-[#A4B3A7] mt-0.5">
              Clears current streak, best streak, total practice days, and unlocked streak milestones.
            </p>
          </div>

          {!confirmResetStreak ? (
            <button
              type="button"
              onClick={() => setConfirmResetStreak(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1210] border border-[#A4B3A7]/20 hover:border-amber-400/50 text-xs sm:text-sm font-medium text-[#E8F0E9] hover:text-amber-300 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Reset Streak
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onResetStreak();
                  setConfirmResetStreak(false);
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-400 text-[#0B1210] text-xs font-bold hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetStreak(false)}
                className="px-3.5 py-2 rounded-xl bg-[#0B1210] border border-[#A4B3A7]/25 text-xs font-medium text-[#A4B3A7] hover:text-[#E8F0E9] transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Reset Practice Statistics */}
        <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-semibold text-base text-[#E8F0E9]">
              Reset Practice Statistics
            </h3>
            <p className="text-xs sm:text-sm text-[#A4B3A7] mt-0.5">
              Clears Challenge Mode lifetime totals, accuracy history, and best quiz streak.
            </p>
          </div>

          {!confirmResetStats ? (
            <button
              type="button"
              onClick={() => setConfirmResetStats(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1210] border border-[#A4B3A7]/20 hover:border-amber-400/50 text-xs sm:text-sm font-medium text-[#E8F0E9] hover:text-amber-300 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Reset Statistics
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onResetStats();
                  setConfirmResetStats(false);
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-400 text-[#0B1210] text-xs font-bold hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetStats(false)}
                className="px-3.5 py-2 rounded-xl bg-[#0B1210] border border-[#A4B3A7]/25 text-xs font-medium text-[#A4B3A7] hover:text-[#E8F0E9] transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
