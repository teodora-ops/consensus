export type Prompt = {
  id: string;
  topic: string;
  xAxisLabel: string;
  yAxisLabel: string;
};

/** x/y are 0-100 percentage coordinates within the placement square. */
export type Response = {
  userId: string;
  x: number;
  y: number;
  timestamp: number;
};

export type RevealData = {
  responses: Response[];
  median: { x: number; y: number };
};

export type Streak = {
  current: number;
  longest: number;
};

export type PlayStats = Streak & {
  gamesPlayed: number;
};

/** Public, no-auth-required teaser shown on the splash screen before the player taps in. */
export type SplashResponse = {
  topic: string;
  playersToday: number;
  leader: { username: string; value: number } | null;
};

export type GetGameResponse = {
  postId: string;
  username: string;
  prompt: Prompt;
  hasResponded: boolean;
  myResponse: Response | null;
  playStats: PlayStats;
};

export type SubmitPinRequest = {
  x: number;
  y: number;
};

export type SubmitPinResponse = {
  myResponse: Response;
  reveal: RevealData;
  playStats: PlayStats;
  /** False if this was a same-day retry — only the first placement each day scores. */
  scored: boolean;
};

/** A player-submitted topic competing to become tomorrow's prompt. */
export type HotTakeCandidate = {
  id: string;
  topic: string;
  xAxisLabel: string;
  yAxisLabel: string;
  submittedBy: string;
  votes: number;
};

export type SubmitHotTakeRequest = {
  topic: string;
  xAxisLabel: string;
  yAxisLabel: string;
};

export type SubmitHotTakeResponse = {
  status: 'queued';
};

export type CandidatesResponse = {
  candidates: HotTakeCandidate[];
  /** The candidate id this user already voted for today, if any. */
  myVote: string | null;
};

export type VoteRequest = {
  candidateId: string;
};

export type VoteResponse = {
  status: 'voted';
  candidates: HotTakeCandidate[];
};

export type LeaderboardEntry = {
  userId: string;
  username: string;
  /** Meaning depends on which leaderboard: cumulative closeness score, hot takes submitted, or longest streak. */
  value: number;
  /** 1-based. */
  rank: number;
};

export type LeaderboardResponse = {
  top: LeaderboardEntry[];
  me: LeaderboardEntry | null;
};
