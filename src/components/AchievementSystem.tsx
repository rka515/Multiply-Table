import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';

interface AchievementSystemProps {
  unlockedIds: string[];
  currentStreak: number;
  bestStreak: number;
  recentlyUnlockedIds: string[];
  onDismissCelebration: () => void;
  animationsEnabled: boolean;
}

export const AchievementSystem: React.FC<AchievementSystemProps> = ({
  unlockedIds,
  currentStreak,
  bestStreak,
  recentlyUnlockedIds,
  onDismissCelebration,
  animationsEnabled,
}) => {
  const effectiveDays = Math.max(currentStreak, bestStreak);
  const unlockedAchievements = ACHIEVEMENTS.filter((a) => recentlyUnlockedIds.includes(a.id));

  return (
    <section aria-labelledby="achievements-heading" className="surface-card rounded-2xl p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#A4B3A7]/12">
        <div>
          <h2
            id="achievements-heading"
            className="font-display font-bold text-xl sm:text-2xl text-[#E8F0E9] flex items-center gap-2.5"
          >
            <Award className="w-5 h-5 text-[#B6F36A]" aria-hidden="true" />
            Milestones & Achievements
          </h2>
          <p className="text-xs sm:text-sm text-[#A4B3A7] mt-1">
            Unlock permanent milestones by sustaining your daily multiplication habit.
          </p>
        </div>

        <span className="font-mono text-xs font-semibold tabular-nums text-[#36C98F]">
          {unlockedIds.length} / {ACHIEVEMENTS.length} Unlocked
        </span>
      </div>

      {/* Milestone Unlocked Celebration Banner */}
      <AnimatePresence>
        {unlockedAchievements.length > 0 && (
          <motion.div
            initial={animationsEnabled ? { opacity: 0, scale: 0.96, y: -8 } : false}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={animationsEnabled ? { opacity: 0, scale: 0.96 } : { opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 rounded-xl bg-gradient-to-r from-[#B6F36A]/18 to-[#36C98F]/16 border border-[#B6F36A]/55 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#B6F36A] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-display font-bold text-sm sm:text-base text-[#E8F0E9]">
                  Milestone Unlocked: {unlockedAchievements.map((a) => a.title).join(', ')}
                </p>
                <p className="text-xs text-[#A4B3A7] mt-0.5">
                  Consistent daily practice pays off. Keep your streak alive!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissCelebration}
              className="px-3 py-1.5 rounded-lg bg-[#0B1210]/80 border border-[#B6F36A]/40 text-xs font-medium text-[#B6F36A] hover:bg-[#0B1210] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
            >
              Awesome
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5 Milestone Cards */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {ACHIEVEMENTS.map((ach, idx) => {
          const isUnlocked = unlockedIds.includes(ach.id);
          const progressPct = Math.min(100, Math.round((effectiveDays / ach.requiredDays) * 100));

          return (
            <motion.div
              key={ach.id}
              initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: animationsEnabled ? idx * 0.05 : 0 }}
              className={`rounded-xl p-4 border flex flex-col justify-between transition-colors ${
                isUnlocked
                  ? 'bg-[#0B1210]/90 border-[#B6F36A]/50 shadow-[0_0_24px_-10px_rgba(182,243,106,0.45)]'
                  : 'bg-[#0B1210]/50 border-[#A4B3A7]/12 opacity-85'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      isUnlocked
                        ? 'bg-[#B6F36A]/18 text-[#B6F36A]'
                        : 'bg-[#17251D] text-[#A4B3A7]'
                    }`}
                  >
                    {isUnlocked ? (
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Lock className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                  <span
                    className={`text-[11px] font-mono font-medium tabular-nums ${
                      isUnlocked ? 'text-[#B6F36A]' : 'text-[#A4B3A7]'
                    }`}
                  >
                    {isUnlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>

                <h3 className="font-display font-semibold text-sm text-[#E8F0E9]">
                  {ach.title}
                </h3>
                <p className="text-xs text-[#A4B3A7] mt-1 leading-relaxed">
                  {ach.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#A4B3A7]/10">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#A4B3A7] mb-1.5">
                  <span>{ach.tierLabel}</span>
                  <span>{isUnlocked ? '100%' : `${progressPct}%`}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#17251D] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isUnlocked ? 'bg-[#B6F36A]' : 'bg-[#36C98F]/60'
                    }`}
                    style={{ width: `${isUnlocked ? 100 : progressPct}%` }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
