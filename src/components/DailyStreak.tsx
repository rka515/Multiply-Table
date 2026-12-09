import React from 'react';
import { motion } from 'motion/react';
import { CalendarCheck, CircleDashed, Flame, Trophy } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { StreakData } from '../types/multiply';
import { formatReadableDate } from '../utils/dateUtils';

interface DailyStreakProps {
  streak: StreakData;
  practicedToday: boolean;
  todayQualifyingCount: number;
  onStartPractice?: () => void;
  animationsEnabled: boolean;
}

export const DailyStreak: React.FC<DailyStreakProps> = ({
  streak,
  practicedToday,
  todayQualifyingCount,
  onStartPractice,
  animationsEnabled,
}) => {
  const nextMilestone =
    ACHIEVEMENTS.find((a) => streak.currentStreak < a.requiredDays) ??
    ACHIEVEMENTS[ACHIEVEMENTS.length - 1];

  const milestoneProgressPct = Math.min(
    100,
    Math.round((streak.currentStreak / nextMilestone.requiredDays) * 100)
  );

  const motivationalMessage = practicedToday
    ? streak.currentStreak >= 7
      ? 'Remarkable consistency — your daily math momentum is locked in.'
      : "Today's practice is complete. You're building a great habit!"
    : streak.currentStreak > 0
      ? 'Answer 5 questions correctly in Challenge Mode today to extend your streak.'
      : 'Start your first streak today by answering 5 questions correctly in Challenge Mode.';

  const dailyGoalClamped = Math.min(5, todayQualifyingCount);

  return (
    <section aria-labelledby="daily-streak-heading" className="surface-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left: Flame & Primary Streak Headline */}
        <div className="flex items-start sm:items-center gap-4">
          <motion.div
            animate={
              animationsEnabled && streak.currentStreak > 0
                ? { scale: [1, 1.08, 1] }
                : undefined
            }
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border flex items-center justify-center shrink-0 ${
              streak.currentStreak > 0
                ? 'bg-[#B6F36A]/14 border-[#B6F36A]/45 text-[#B6F36A] shadow-[0_0_28px_-6px_rgba(182,243,106,0.45)]'
                : 'bg-[#0B1210] border-[#A4B3A7]/18 text-[#A4B3A7]'
            }`}
          >
            <Flame
              className={`w-7 h-7 sm:w-8 sm:h-8 ${
                streak.currentStreak > 0 ? 'fill-[#B6F36A]/30' : ''
              }`}
              aria-hidden="true"
            />
          </motion.div>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="daily-streak-heading"
                className="font-display font-bold text-xl sm:text-2xl text-[#E8F0E9] tabular-nums"
              >
                {streak.currentStreak} Day Streak
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  practicedToday ? 'text-[#B6F36A]' : 'text-[#A4B3A7]'
                }`}
              >
                {practicedToday ? (
                  <>
                    <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Completed today
                  </>
                ) : (
                  <>
                    <CircleDashed className="w-3.5 h-3.5" aria-hidden="true" />
                    Pending today
                  </>
                )}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#A4B3A7] mt-1 leading-relaxed max-w-xl">
              {motivationalMessage}
            </p>
          </div>
        </div>

        {/* Right: Best Streak, Total Days, and Quick Practice Action */}
        <div className="flex flex-wrap items-center gap-6 sm:gap-8">
          <div>
            <span className="text-xs text-[#A4B3A7] flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-[#36C98F]" aria-hidden="true" />
              Best Streak
            </span>
            <p className="font-mono text-lg font-bold tabular-nums text-[#E8F0E9] mt-0.5">
              {streak.bestStreak} {streak.bestStreak === 1 ? 'day' : 'days'}
            </p>
          </div>

          <div>
            <span className="text-xs text-[#A4B3A7]">Total Practice Days</span>
            <p className="font-mono text-lg font-bold tabular-nums text-[#E8F0E9] mt-0.5">
              {streak.totalPracticeDays} {streak.totalPracticeDays === 1 ? 'day' : 'days'}
            </p>
          </div>

          <div>
            <span className="text-xs text-[#A4B3A7]">Last Completed</span>
            <p className="font-mono text-sm font-medium text-[#E8F0E9] mt-1">
              {formatReadableDate(streak.lastCompletedDate)}
            </p>
          </div>

          {onStartPractice && !practicedToday && (
            <button
              type="button"
              onClick={onStartPractice}
              className="btn-lime-gloss px-4 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-all"
            >
              Practice Now
            </button>
          )}
        </div>
      </div>

      {/* Progress Bars: Today's Qualifying Goal + Next Milestone */}
      <div className="mt-5 pt-4 border-t border-[#A4B3A7]/12 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#A4B3A7]">Today&apos;s Qualifying Goal (Challenge Mode)</span>
            <span className="font-mono font-semibold tabular-nums text-[#E8F0E9]">
              {practicedToday ? '5 / 5 Done' : `${dailyGoalClamped} / 5 correct`}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#0B1210] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#36C98F] to-[#B6F36A] transition-all duration-300"
              style={{ width: `${practicedToday ? 100 : (dailyGoalClamped / 5) * 100}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#A4B3A7]">
              Next Milestone: <strong className="text-[#E8F0E9] font-medium">{nextMilestone.title}</strong>
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#36C98F]">
              {Math.min(streak.currentStreak, nextMilestone.requiredDays)} / {nextMilestone.requiredDays} days
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#0B1210] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#36C98F] transition-all duration-300"
              style={{ width: `${milestoneProgressPct}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
