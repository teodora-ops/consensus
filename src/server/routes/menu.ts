import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createPost, createLeaderboardPost, createVotePost } from '../core/post';
import { promoteTopVoted } from '../core/hottakes';
import { tomorrowKey } from '../core/prompt';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await createPost();

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create post',
      },
      400
    );
  }
});

menu.post('/create-leaderboard-post', async (c) => {
  try {
    const post = await createLeaderboardPost();

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating leaderboard post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create leaderboard post',
      },
      400
    );
  }
});

menu.post('/create-vote-post', async (c) => {
  try {
    const post = await createVotePost();

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating vote post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create vote post',
      },
      400
    );
  }
});

menu.post('/promote-hottake', async (c) => {
  try {
    const prompt = await promoteTopVoted(tomorrowKey());

    return c.json<UiResponse>(
      {
        showToast: prompt
          ? `Promoted "${prompt.topic}" — set as tomorrow's topic`
          : 'No pending hot takes to promote',
      },
      200
    );
  } catch (error) {
    console.error(`Error promoting hot take: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to promote hot take',
      },
      400
    );
  }
});
