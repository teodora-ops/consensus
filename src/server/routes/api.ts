import { Hono } from 'hono';
import { context, redis } from '@devvit/web/server';
import type {
  CandidatesResponse,
  GetGameResponse,
  Response,
  SplashResponse,
  SubmitHotTakeRequest,
  SubmitHotTakeResponse,
  SubmitPinRequest,
  SubmitPinResponse,
  VoteRequest,
  VoteResponse,
} from '../../shared/types';
import { getTodaysPrompt, responsesKey, todayKey } from '../core/prompt';
import { getRevealData, getResponseCount } from '../core/reveal';
import { getStreak, recordPlay } from '../core/streak';
import {
  recordScore,
  getLeaderboard,
  getSubmissionsLeaderboard,
  getStreakLeaderboard,
  getVotesReceivedLeaderboard,
} from '../core/leaderboard';
import { submitHotTake, getCandidates, voteForHotTake } from '../core/hottakes';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

api.get('/splash', async (c) => {
  const { postId } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }

  try {
    const date = todayKey();
    const [prompt, playersToday, leaderboard] = await Promise.all([
      getTodaysPrompt(date),
      getResponseCount(date),
      getLeaderboard(undefined),
    ]);

    return c.json<SplashResponse>({
      topic: prompt.topic,
      playersToday,
      leader: leaderboard.top[0]
        ? { username: leaderboard.top[0].username, value: leaderboard.top[0].value }
        : null,
    });
  } catch (error) {
    console.error(`API Splash Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load splash data' }, 400);
  }
});

api.get('/game', async (c) => {
  const { postId, userId, username } = context;

  if (!postId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'postId is required but missing from context' },
      400
    );
  }
  if (!userId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'You must be logged in to play' },
      401
    );
  }

  try {
    const date = todayKey();
    const [existing, prompt, playStats] = await Promise.all([
      redis.hGet(responsesKey(date), userId),
      getTodaysPrompt(date),
      getStreak(userId),
    ]);
    const myResponse: Response | null = existing ? (JSON.parse(existing) as Response) : null;

    return c.json<GetGameResponse>({
      postId,
      username: username ?? 'anonymous',
      prompt,
      hasResponded: myResponse !== null,
      myResponse,
      playStats,
    });
  } catch (error) {
    console.error(`API Game Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load game state' }, 400);
  }
});

api.post('/respond', async (c) => {
  const { postId, userId, username } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }
  if (!userId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'You must be logged in to play' },
      401
    );
  }

  const body = await c.req.json<SubmitPinRequest>();
  const { x, y } = body;

  if (
    typeof x !== 'number' ||
    typeof y !== 'number' ||
    x < 0 ||
    x > 100 ||
    y < 0 ||
    y > 100
  ) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'x and y must be numbers between 0 and 100' },
      400
    );
  }

  try {
    const date = todayKey();
    // Only the first placement of the day scores — later retries still place/reveal
    // normally, they just don't add more leaderboard points or inflate the streak.
    const alreadyScoredToday = await redis.hGet(responsesKey(date), userId);

    const myResponse: Response = { userId, x, y, timestamp: Date.now() };
    await redis.hSet(responsesKey(date), { [userId]: JSON.stringify(myResponse) });

    const reveal = await getRevealData(date);
    const resolvedUsername = username ?? 'anonymous';
    const playStats = await recordPlay(userId, date);

    const scored = !alreadyScoredToday;
    if (scored) {
      const maxDistance = Math.sqrt(100 ** 2 + 100 ** 2);
      const distance = Math.hypot(x - reveal.median.x, y - reveal.median.y);
      const percentAway = (distance / maxDistance) * 100;
      const closenessScore = Math.round(100 - percentAway);
      await recordScore(userId, resolvedUsername, closenessScore);
    }

    return c.json<SubmitPinResponse>({ myResponse, reveal, playStats, scored });
  } catch (error) {
    console.error(`API Respond Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to submit pin' }, 400);
  }
});

api.get('/reveal', async (c) => {
  const { postId } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }

  try {
    const reveal = await getRevealData(todayKey());
    return c.json(reveal);
  } catch (error) {
    console.error(`API Reveal Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load reveal data' }, 400);
  }
});

const MIN_TOPIC_LENGTH = 3;
const MAX_TOPIC_LENGTH = 80;
const MIN_AXIS_LABEL_LENGTH = 3;
const MAX_AXIS_LABEL_LENGTH = 60;

api.post('/submit-hottake', async (c) => {
  const { postId, userId, username } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }
  if (!userId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'You must be logged in to suggest a hot take' },
      401
    );
  }

  const body = await c.req.json<SubmitHotTakeRequest>();
  const topic = body.topic?.trim() ?? '';
  const xAxisLabel = body.xAxisLabel?.trim() ?? '';
  const yAxisLabel = body.yAxisLabel?.trim() ?? '';

  const isValid = (value: string, min: number, max: number) =>
    value.length >= min && value.length <= max;

  if (
    !isValid(topic, MIN_TOPIC_LENGTH, MAX_TOPIC_LENGTH) ||
    !isValid(xAxisLabel, MIN_AXIS_LABEL_LENGTH, MAX_AXIS_LABEL_LENGTH) ||
    !isValid(yAxisLabel, MIN_AXIS_LABEL_LENGTH, MAX_AXIS_LABEL_LENGTH)
  ) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: `Topic must be ${MIN_TOPIC_LENGTH}-${MAX_TOPIC_LENGTH} characters, axis labels ${MIN_AXIS_LABEL_LENGTH}-${MAX_AXIS_LABEL_LENGTH}`,
      },
      400
    );
  }

  try {
    await submitHotTake({ topic, xAxisLabel, yAxisLabel }, userId, username ?? 'anonymous');
    return c.json<SubmitHotTakeResponse>({ status: 'queued' });
  } catch (error) {
    console.error(`API Submit Hot Take Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to queue submission' }, 400);
  }
});

api.get('/candidates', async (c) => {
  const { postId, userId } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }

  try {
    const result = await getCandidates(userId, todayKey());
    return c.json<CandidatesResponse>(result);
  } catch (error) {
    console.error(`API Candidates Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load candidates' }, 400);
  }
});

api.post('/vote', async (c) => {
  const { postId, userId } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }
  if (!userId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'You must be logged in to vote' },
      401
    );
  }

  const body = await c.req.json<VoteRequest>();
  if (!body.candidateId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'candidateId is required' }, 400);
  }

  try {
    const date = todayKey();
    const ok = await voteForHotTake(body.candidateId, userId, date);
    if (!ok) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'That candidate no longer exists' },
        400
      );
    }
    const { candidates } = await getCandidates(userId, date);
    return c.json<VoteResponse>({ status: 'voted', candidates });
  } catch (error) {
    console.error(`API Vote Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to vote' }, 400);
  }
});

api.get('/leaderboard', async (c) => {
  const { postId, userId } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }

  try {
    const leaderboard = await getLeaderboard(userId);
    return c.json(leaderboard);
  } catch (error) {
    console.error(`API Leaderboard Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load leaderboard' }, 400);
  }
});

api.get('/leaderboard/submissions', async (c) => {
  const { postId, userId } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }

  try {
    const leaderboard = await getSubmissionsLeaderboard(userId);
    return c.json(leaderboard);
  } catch (error) {
    console.error(`API Submissions Leaderboard Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load leaderboard' }, 400);
  }
});

api.get('/leaderboard/streaks', async (c) => {
  const { postId, userId } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }

  try {
    const leaderboard = await getStreakLeaderboard(userId);
    return c.json(leaderboard);
  } catch (error) {
    console.error(`API Streak Leaderboard Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load leaderboard' }, 400);
  }
});

api.get('/leaderboard/votes-received', async (c) => {
  const { postId, userId } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }

  try {
    const leaderboard = await getVotesReceivedLeaderboard(userId);
    return c.json(leaderboard);
  } catch (error) {
    console.error(`API Votes Received Leaderboard Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load leaderboard' }, 400);
  }
});
