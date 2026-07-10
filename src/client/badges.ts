import type { PlayStats } from '../shared/types';

export type Badge = {
  id: string;
  label: string;
  emoji: string;
  earned: boolean;
};

export const getBadges = (stats: PlayStats): Badge[] => [
  { id: 'first-take', label: 'First Take', emoji: '🎯', earned: stats.gamesPlayed >= 1 },
  { id: 'streak-3', label: '3-Day Streak', emoji: '🔥', earned: stats.longest >= 3 },
  { id: 'streak-7', label: '7-Day Streak', emoji: '⭐', earned: stats.longest >= 7 },
  { id: 'regular', label: 'Regular', emoji: '🗳️', earned: stats.gamesPlayed >= 10 },
];
