import { redis } from '@devvit/web/server';
import type { PlayStats } from '../../shared/types';

const streakKey = (userId: string): string => `streak:${userId}`;

const addDays = (date: string, delta: number): string => {
  const ms = Date.parse(`${date}T00:00:00Z`) + delta * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
};

export const getStreak = async (userId: string): Promise<PlayStats> => {
  const data = await redis.hGetAll(streakKey(userId));
  return {
    current: data.current ? parseInt(data.current, 10) : 0,
    longest: data.longest ? parseInt(data.longest, 10) : 0,
    gamesPlayed: data.gamesPlayed ? parseInt(data.gamesPlayed, 10) : 0,
  };
};

/** Call once per user per day, when they cook. */
export const recordPlay = async (userId: string, today: string): Promise<PlayStats> => {
  const data = await redis.hGetAll(streakKey(userId));
  const lastPlayedDate = data.lastPlayedDate ?? null;
  const priorCurrent = data.current ? parseInt(data.current, 10) : 0;
  const priorLongest = data.longest ? parseInt(data.longest, 10) : 0;
  const priorGamesPlayed = data.gamesPlayed ? parseInt(data.gamesPlayed, 10) : 0;

  let current: number;
  if (lastPlayedDate === today) {
    current = priorCurrent;
  } else if (lastPlayedDate === addDays(today, -1)) {
    current = priorCurrent + 1;
  } else {
    current = 1;
  }
  const longest = Math.max(priorLongest, current);
  const gamesPlayed = lastPlayedDate === today ? priorGamesPlayed : priorGamesPlayed + 1;

  await redis.hSet(streakKey(userId), {
    current: String(current),
    longest: String(longest),
    lastPlayedDate: today,
    gamesPlayed: String(gamesPlayed),
  });

  return { current, longest, gamesPlayed };
};
