import { AchievementDefinition } from '../types/multiply';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-practice',
    title: 'First Practice',
    description: 'Complete your very first qualifying daily practice session.',
    requiredDays: 1,
    tierLabel: 'Day 1 Milestone',
  },
  {
    id: 'getting-started',
    title: 'Getting Started',
    description: 'Practice for 3 consecutive days to build momentum.',
    requiredDays: 3,
    tierLabel: '3-Day Streak',
  },
  {
    id: 'dedicated-learner',
    title: 'Dedicated Learner',
    description: 'Maintain a full week of daily multiplication mastery.',
    requiredDays: 7,
    tierLabel: '7-Day Streak',
  },
  {
    id: 'math-master',
    title: 'Math Master',
    description: 'Reach a 14-day streak of focused mathematical practice.',
    requiredDays: 14,
    tierLabel: '14-Day Streak',
  },
  {
    id: 'consistency-champion',
    title: 'Consistency Champion',
    description: 'Achieve an extraordinary 30-day unbroken learning streak.',
    requiredDays: 30,
    tierLabel: '30-Day Streak',
  },
];
