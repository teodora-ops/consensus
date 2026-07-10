import { randomUUID } from 'node:crypto';
import { redis } from '@devvit/web/server';
import type { HotTakeCandidate, Prompt, SubmitHotTakeRequest } from '../../shared/types';
import { schedulePromptForDate } from './prompt';
import { recordSubmission, recordVoteReceived } from './leaderboard';

const PENDING_KEY = 'hottakes:pending';
const PENDING_DATA_KEY = 'hottakes:pending:data';
const VOTES_KEY = 'hottakes:votes';
const votedKey = (date: string): string => `hottakes:voted:${date}`;

type PendingCandidate = {
  id: string;
  topic: string;
  xAxisLabel: string;
  yAxisLabel: string;
  submittedBy: string;
  submittedByUsername: string;
  timestamp: number;
};

export const submitHotTake = async (
  input: SubmitHotTakeRequest,
  submittedBy: string,
  submittedByUsername: string
): Promise<void> => {
  const candidate: PendingCandidate = {
    id: randomUUID(),
    topic: input.topic,
    xAxisLabel: input.xAxisLabel,
    yAxisLabel: input.yAxisLabel,
    submittedBy,
    submittedByUsername,
    timestamp: Date.now(),
  };

  await redis.zAdd(PENDING_KEY, { member: candidate.id, score: candidate.timestamp });
  await redis.hSet(PENDING_DATA_KEY, { [candidate.id]: JSON.stringify(candidate) });
  await redis.zAdd(VOTES_KEY, { member: candidate.id, score: 0 });
  await recordSubmission(submittedBy, submittedByUsername);
};

export const getCandidates = async (
  userId: string | undefined,
  date: string
): Promise<{ candidates: HotTakeCandidate[]; myVote: string | null }> => {
  const ids = await redis.zRange(PENDING_KEY, 0, -1);
  if (ids.length === 0) {
    return { candidates: [], myVote: null };
  }

  const memberIds = ids.map((entry) => entry.member);
  const [rawData, voteScores, myVote] = await Promise.all([
    redis.hMGet(PENDING_DATA_KEY, memberIds),
    Promise.all(memberIds.map((id) => redis.zScore(VOTES_KEY, id))),
    userId ? redis.hGet(votedKey(date), userId) : Promise.resolve(undefined),
  ]);

  const candidates: HotTakeCandidate[] = memberIds
    .map((id, i) => {
      const raw = rawData[i];
      if (!raw) return null;
      const data = JSON.parse(raw) as PendingCandidate;
      return {
        id,
        topic: data.topic,
        xAxisLabel: data.xAxisLabel,
        yAxisLabel: data.yAxisLabel,
        submittedBy: data.submittedBy,
        votes: voteScores[i] ?? 0,
      };
    })
    .filter((c): c is HotTakeCandidate => c !== null)
    .sort((a, b) => b.votes - a.votes);

  return { candidates, myVote: myVote ?? null };
};

/** One active vote per user per day, but it can be switched to a different candidate any
 * time before the day rolls over — only the latest vote counts. Returns false only if the
 * target candidate no longer exists. */
export const voteForHotTake = async (
  candidateId: string,
  userId: string,
  date: string
): Promise<boolean> => {
  const targetRaw = await redis.hGet(PENDING_DATA_KEY, candidateId);
  if (!targetRaw) return false;

  const previousVote = await redis.hGet(votedKey(date), userId);
  if (previousVote === candidateId) return true;

  if (previousVote) {
    const previousRaw = await redis.hGet(PENDING_DATA_KEY, previousVote);
    if (previousRaw) {
      await redis.zIncrBy(VOTES_KEY, previousVote, -1);
      const previous = JSON.parse(previousRaw) as PendingCandidate;
      await recordVoteReceived(previous.submittedBy, previous.submittedByUsername, -1);
    }
  }

  await redis.zIncrBy(VOTES_KEY, candidateId, 1);
  await redis.hSet(votedKey(date), { [userId]: candidateId });

  const target = JSON.parse(targetRaw) as PendingCandidate;
  await recordVoteReceived(target.submittedBy, target.submittedByUsername);

  return true;
};

/** Promotes the highest-voted pending candidate to be the prompt for targetDate.
 * Callers must pick the right date deliberately: the midnight cron job (which fires
 * exactly at the day boundary) should pass todayKey() for the day that just started,
 * while a mod manually triggering this mid-day should pass tomorrowKey() so it doesn't
 * disrupt whatever prompt is already showing today. See cron.ts / menu.ts. */
export const promoteTopVoted = async (targetDate: string): Promise<Prompt | null> => {
  const top = await redis.zRange(PENDING_KEY, 0, -1);
  if (top.length === 0) return null;

  const scored = await Promise.all(
    top.map(async (entry) => ({
      id: entry.member,
      votes: (await redis.zScore(VOTES_KEY, entry.member)) ?? 0,
    }))
  );
  scored.sort((a, b) => b.votes - a.votes);
  const winnerId = scored[0]!.id;

  const raw = await redis.hGet(PENDING_DATA_KEY, winnerId);
  if (!raw) return null;

  const candidate = JSON.parse(raw) as PendingCandidate;
  const prompt: Prompt = {
    id: candidate.id,
    topic: candidate.topic,
    xAxisLabel: candidate.xAxisLabel,
    yAxisLabel: candidate.yAxisLabel,
  };

  await schedulePromptForDate(prompt, targetDate);
  await redis.zRem(PENDING_KEY, [winnerId]);
  await redis.hDel(PENDING_DATA_KEY, [winnerId]);
  await redis.zRem(VOTES_KEY, [winnerId]);

  return prompt;
};
