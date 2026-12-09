import { ACHIEVEMENTS } from '../data/achievements';
import { AppSettings, ChallengeStats, StreakData } from '../types/multiply';
import { daysBetweenLocalDates, getLocalDateKey } from './dateUtils';

const KEYS = {
  STREAK: 'multiply_streak_v1',
  STATS: 'multiply_challenge_stats_v1',
  SETTINGS: 'multiply_settings_v1',
} as const;

export const DEFAULT_STREAK: StreakData = {
  currentStreak: 0,
  bestStreak: 0,
  lastCompletedDate: null,
  totalPracticeDays: 0,
  unlockedAchievements: [],
};

export const DEFAULT_STATS: ChallengeStats = {
  totalSessions: 0,
  totalQuestions: 0,
  totalCorrect: 0,
  bestAnswerStreak: 0,
  lastPlayedDate: null,
};

export const DEFAULT_SETTINGS: AppSettings = {
  animationsEnabled: true,
  soundEnabled: false, // Disabled by default per spec
};

function safeParseJSON<T>(raw: string | null): Partial<T> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Partial<T>;
    }
    return null;
  } catch {
    return null;
  }
}

function isNonNegativeInt(val: unknown): val is number {
  return typeof val === 'number' && Number.isInteger(val) && val >= 0;
}

export function reconcileStreakWithToday(streak: StreakData, todayKey = getLocalDateKey()): StreakData {
  if (!streak.lastCompletedDate) {
    return { ...streak, currentStreak: 0 };
  }
  const diff = daysBetweenLocalDates(streak.lastCompletedDate, todayKey);
  // If diff is null (invalid date) or >= 2 (missed at least one full calendar day), or negative clock skew > 1
  if (diff === null || diff >= 2 || diff < 0) {
    if (streak.currentStreak === 0) return streak;
    return {
      ...streak,
      currentStreak: 0,
    };
  }
  return streak;
}

export function loadStreakData(): StreakData {
  if (typeof window === 'undefined') return DEFAULT_STREAK;
  const parsed = safeParseJSON<StreakData>(window.localStorage.getItem(KEYS.STREAK));
  if (!parsed) return DEFAULT_STREAK;

  const currentStreak = isNonNegativeInt(parsed.currentStreak) ? parsed.currentStreak : 0;
  const bestStreak = isNonNegativeInt(parsed.bestStreak)
    ? Math.max(parsed.bestStreak, currentStreak)
    : currentStreak;
  const totalPracticeDays = isNonNegativeInt(parsed.totalPracticeDays) ? parsed.totalPracticeDays : 0;
  const lastCompletedDate =
    typeof parsed.lastCompletedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastCompletedDate)
      ? parsed.lastCompletedDate
      : null;
  const validAchievementIds = new Set(ACHIEVEMENTS.map((a) => a.id));
  const unlockedAchievements = Array.isArray(parsed.unlockedAchievements)
    ? parsed.unlockedAchievements.filter((id): id is string => typeof id === 'string' && validAchievementIds.has(id))
    : [];

  const sanitized: StreakData = {
    currentStreak,
    bestStreak,
    lastCompletedDate,
    totalPracticeDays,
    unlockedAchievements,
  };

  return reconcileStreakWithToday(sanitized);
}

export function saveStreakData(data: StreakData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.STREAK, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function recordQualifyingPractice(
  streak: StreakData,
  todayKey = getLocalDateKey()
): {
  updated: StreakData;
  earnedToday: boolean;
  newlyUnlocked: string[];
} {
  const reconciled = reconcileStreakWithToday(streak, todayKey);

  // Already earned today's streak point
  if (reconciled.lastCompletedDate === todayKey) {
    return {
      updated: reconciled,
      earnedToday: false,
      newlyUnlocked: [],
    };
  }

  const diff = reconciled.lastCompletedDate
    ? daysBetweenLocalDates(reconciled.lastCompletedDate, todayKey)
    : null;

  const nextCurrent = diff === 1 ? reconciled.currentStreak + 1 : 1;
  const nextBest = Math.max(reconciled.bestStreak, nextCurrent);
  const nextTotalDays = reconciled.totalPracticeDays + 1;

  const newlyUnlocked = ACHIEVEMENTS.filter(
    (ach) => nextCurrent >= ach.requiredDays && !reconciled.unlockedAchievements.includes(ach.id)
  ).map((ach) => ach.id);

  const updated: StreakData = {
    currentStreak: nextCurrent,
    bestStreak: nextBest,
    lastCompletedDate: todayKey,
    totalPracticeDays: nextTotalDays,
    unlockedAchievements: [...reconciled.unlockedAchievements, ...newlyUnlocked],
  };

  saveStreakData(updated);

  return {
    updated,
    earnedToday: true,
    newlyUnlocked,
  };
}

export function loadChallengeStats(): ChallengeStats {
  if (typeof window === 'undefined') return DEFAULT_STATS;
  const parsed = safeParseJSON<ChallengeStats>(window.localStorage.getItem(KEYS.STATS));
  if (!parsed) return DEFAULT_STATS;

  return {
    totalSessions: isNonNegativeInt(parsed.totalSessions) ? parsed.totalSessions : 0,
    totalQuestions: isNonNegativeInt(parsed.totalQuestions) ? parsed.totalQuestions : 0,
    totalCorrect: isNonNegativeInt(parsed.totalCorrect) ? parsed.totalCorrect : 0,
    bestAnswerStreak: isNonNegativeInt(parsed.bestAnswerStreak) ? parsed.bestAnswerStreak : 0,
    lastPlayedDate: typeof parsed.lastPlayedDate === 'string' ? parsed.lastPlayedDate : null,
  };
}

export function saveChallengeStats(stats: ChallengeStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.STATS, JSON.stringify(stats));
  } catch {
    // Ignore quota errors
  }
}

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  const parsed = safeParseJSON<AppSettings>(window.localStorage.getItem(KEYS.SETTINGS));
  if (!parsed) return DEFAULT_SETTINGS;

  return {
    animationsEnabled:
      typeof parsed.animationsEnabled === 'boolean'
        ? parsed.animationsEnabled
        : DEFAULT_SETTINGS.animationsEnabled,
    soundEnabled:
      typeof parsed.soundEnabled === 'boolean'
        ? parsed.soundEnabled
        : DEFAULT_SETTINGS.soundEnabled,
  };
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore quota errors
  }
}
