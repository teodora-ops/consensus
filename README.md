# Consensus

A daily hot take rating game for Reddit, built with Devvit Web for Reddit's "Games with a Hook" hackathon.

Every day, one hot take drops (pineapple on pizza, tipping culture, ghosting after one date). Place a pin on a 2 axis grid rating exactly how you feel about it, then see how your placement compares to the community median. Build a streak, climb the leaderboards, and vote on what tomorrow's hot take will be.

## How to play

1. Open the post and tap "Tap to Start."
2. Place your pin on the grid. The x axis and y axis each represent a spectrum for that day's topic (for example, "Harmless preference" to "Moral crime").
3. Submit your pin to reveal the community's spread and the median position. Your score is based on how close you landed to the median.
4. Come back daily. Only your first placement each day counts toward the leaderboard, but you can retry as many times as you like after that just for fun.

## Shape tomorrow's topic

Players are not stuck with whatever a moderator picks. Anyone can suggest a hot take (a topic plus both axis labels), and the community votes on which submission becomes the next official prompt. Voting is one active vote per day, switchable at any time before the day rolls over. The highest voted candidate is automatically promoted at midnight UTC to be the next day's prompt.

## Leaderboards

Four leaderboards track different kinds of engagement:

- **Scores**: cumulative closeness to the daily median
- **Hot Takes Submitted**: most topics suggested
- **Streaks**: longest daily play streak
- **Top Voted**: whose submitted hot takes have earned the most community votes

There is also a standalone, pinnable leaderboard post and a standalone, pinnable vote post, so both are visible from the top of the subreddit without anyone needing to play first.

## Tech stack

- [Devvit Web](https://developers.reddit.com/): Reddit's developer platform for building apps and games
- React 19 for the client UI
- Hono for the server API, running on `@devvit/web/server`
- Redis (via `@devvit/redis`) for game state, leaderboards, and the hot take voting pool
- Tailwind CSS for styling
- TypeScript throughout

## Development

```
npm run dev          # starts a live playtest session on your test subreddit
npm run type-check   # type checks the project
npm run lint         # lints the project
npm run build        # builds client and server bundles
npm run launch        # type checks, lints, uploads, and publishes a new version
```

Node 22 or newer is required.

## Built for the hackathon

This project started as an earlier prototype and was significantly rebuilt and extended during the hackathon submission period, including:

- A full rebuild of the daily pin placement game and its reveal flow
- A new community voting system for choosing tomorrow's hot take, including switchable votes and a daily auto promotion job
- Four separate leaderboards, including a new "Top Voted" leaderboard that credits whoever submitted the most popular hot takes
- Standalone, pinnable leaderboard and vote posts so the community loop is visible without needing to play first
- A live stats teaser on the splash screen showing today's topic and player count before tapping in
