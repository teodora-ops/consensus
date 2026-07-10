import { reddit } from '@devvit/web/server';

export const createPost = async () => {
  return await reddit.submitCustomPost({
    title: 'Consensus',
  });
};

/** A standalone post showing just the leaderboards — meant to be pinned to the top of the subreddit. */
export const createLeaderboardPost = async () => {
  return await reddit.submitCustomPost({
    title: '🏆 Consensus Leaderboards',
    entry: 'leaderboard',
  });
};

/** A standalone post for suggesting/voting on tomorrow's hot take — meant to be pinned,
 * so people can shape tomorrow's topic without needing to play today's game first. */
export const createVotePost = async () => {
  return await reddit.submitCustomPost({
    title: "🗳️ Vote: What should tomorrow's hot take be?",
    entry: 'vote',
  });
};
