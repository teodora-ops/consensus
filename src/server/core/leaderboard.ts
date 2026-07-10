import { redis } from '@devvit/web/server';
import type { LeaderboardResponse } from '../../shared/types';

const SCORE_KEY = 'leaderboard:score';
const SUBMISSIONS_KEY = 'leaderboard:submissions';
const STREAK_KEY = 'leaderboard:streak';
const VOTES_RECEIVED_KEY = 'leaderboard:votes-received';
const USERNAME_KEY = 'leaderboard:usernames';

const recordUsername = async (userId: string, username: string): Promise<void> => {
  await redis.hSet(USERNAME_KEY, { [userId]: username });
};

/** Only call this on a user's first placement of the day — see routes/api.ts. */
export const recordScore = async (
  userId: string,
  username: string,
  score: number
): Promise<void> => {
  await redis.zIncrBy(SCORE_KEY, userId, score);
  await recordUsername(userId, username);
};

export const recordSubmission = async (userId: string, username: string): Promise<void> => {
  await redis.zIncrBy(SUBMISSIONS_KEY, userId, 1);
  await recordUsername(userId, username);
};

/** Call on every vote cast/switched, crediting (delta=1) or revoking (delta=-1) a vote
 * against the candidate's original submitter. */
export const recordVoteReceived = async (
  userId: string,
  username: string,
  delta: number = 1
): Promise<void> => {
  await redis.zIncrBy(VOTES_RECEIVED_KEY, userId, delta);
  await recordUsername(userId, username);
};

/** Safe to call every cook — SETS (not increments) to the current longest streak. */
export const recordStreak = async (
  userId: string,
  username: string,
  longest: number
): Promise<void> => {
  await redis.zAdd(STREAK_KEY, { member: userId, score: longest });
  await recordUsername(userId, username);
};

/** Looks up display names for a batch of userIds (populated by the record* functions above). */
export const getUsernames = async (userIds: string[]): Promise<Record<string, string>> => {
  if (userIds.length === 0) return {};
  const names = await redis.hMGet(USERNAME_KEY, userIds);
  return Object.fromEntries(userIds.map((id, i) => [id, names[i] ?? 'anonymous']));
};

const getLeaderboardFor = async (
  key: string,
  userId: string | undefined
): Promise<LeaderboardResponse> => {
  const topRaw = await redis.zRange(key, 0, 9, { by: 'rank', reverse: true });
  const names =
    topRaw.length > 0
      ? await redis.hMGet(USERNAME_KEY, topRaw.map((entry) => entry.member))
      : [];

  const top = topRaw.map((entry, i) => ({
    userId: entry.member,
    username: names[i] ?? 'anonymous',
    value: entry.score,
    rank: i + 1,
  }));

  if (!userId) {
    return { top, me: null };
  }

  const existing = top.find((entry) => entry.userId === userId);
  if (existing) {
    return { top, me: existing };
  }

  const [score, rankAsc, card] = await Promise.all([
    redis.zScore(key, userId),
    redis.zRank(key, userId),
    redis.zCard(key),
  ]);

  if (score === undefined || rankAsc === undefined) {
    return { top, me: null };
  }

  const [username] = await redis.hMGet(USERNAME_KEY, [userId]);
  return {
    top,
    me: {
      userId,
      username: username ?? 'anonymous',
      value: score,
      rank: card - rankAsc,
    },
  };
};

export const getLeaderboard = (userId: string | undefined) => getLeaderboardFor(SCORE_KEY, userId);
export const getSubmissionsLeaderboard = (userId: string | undefined) =>
  getLeaderboardFor(SUBMISSIONS_KEY, userId);
export const getStreakLeaderboard = (userId: string | undefined) =>
  getLeaderboardFor(STREAK_KEY, userId);
export const getVotesReceivedLeaderboard = (userId: string | undefined) =>
  getLeaderboardFor(VOTES_RECEIVED_KEY, userId);
