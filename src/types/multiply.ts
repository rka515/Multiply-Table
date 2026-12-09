export type AppView = 'explore' | 'visual' | 'challenge' | 'poster' | 'settings';

export type PresetRange = 10 | 12 | 20 | 50;

export type ChallengeDifficulty = 'easy' | 'medium' | 'hard';

export interface MultiplicationRow {
  multiplier: number;
  base: number;
  product: number;
}

export interface NumberAnalysis {
  value: number;
  absValue: number;
  parity: 'Even' | 'Odd';
  classification: 'Zero' | 'Unit' | 'Prime' | 'Composite' | 'Negative Integer';
  classificationDetail: string;
  divisors: number[];
  divisorsTruncated: boolean;
  primeFactors: string;
  isPerfectSquare: boolean;
  isPerfectCube: boolean;
  isFibonacci: boolean;
  isTriangular: boolean;
  isPalindrome: boolean;
  patterns: string[];
  specialFacts: string[];
}

export interface StreakData {
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null; // YYYY-MM-DD in user's local timezone
  totalPracticeDays: number;
  unlockedAchievements: string[];
}

export interface ChallengeStats {
  totalSessions: number;
  totalQuestions: number;
  totalCorrect: number;
  bestAnswerStreak: number;
  lastPlayedDate: string | null;
}

export interface AppSettings {
  animationsEnabled: boolean;
  soundEnabled: boolean;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  requiredDays: number;
  tierLabel: string;
}

export type ToastVariant = 'success' | 'info' | 'achievement' | 'warning';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}
