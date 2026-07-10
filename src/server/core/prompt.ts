import { redis } from '@devvit/web/server';
import type { Prompt } from '../../shared/types';

// Seed content, used as a fallback for any date with no community-voted or
// one-off dated prompt scheduled. See SCHEDULED_PROMPTS_KEY below for how
// voted-in hot takes get pinned to a specific date instead of living here.
const PROMPT_BANK: Prompt[] = [
  {
    id: 'pineapple-pizza',
    topic: 'Pineapple on pizza',
    xAxisLabel: 'Harmless preference ↔ Moral crime',
    yAxisLabel: 'Common opinion ↔ Hot take',
  },
  {
    id: 'reply-all',
    topic: 'Replying-all to a company-wide email',
    xAxisLabel: 'Mildly annoying ↔ Fireable offense',
    yAxisLabel: 'Universally hated ↔ Actually kind of funny',
  },
  {
    id: 'talking-in-movies',
    topic: 'Talking during a movie in a theater',
    xAxisLabel: 'Rude ↔ Unforgivable',
    yAxisLabel: 'Everyone agrees ↔ Controversial',
  },
  {
    id: 'ghosting',
    topic: 'Ghosting someone after one date',
    xAxisLabel: 'Reasonable ↔ Cruel',
    yAxisLabel: 'Boring take ↔ Spicy take',
  },
  {
    id: 'tipping-culture',
    topic: 'Tipping 15% at a sit-down restaurant',
    xAxisLabel: 'Generous enough ↔ Insulting',
    yAxisLabel: 'Mainstream view ↔ Fighting words',
  },
  {
    id: 'ai-wedding-speech',
    topic: 'Using AI to write a wedding speech',
    xAxisLabel: 'Smart shortcut ↔ Cheating',
    yAxisLabel: "Everyone's doing it ↔ Nobody admits it",
  },
  {
    id: 'pet-names-in-public',
    topic: 'Calling your partner "babe" in public',
    xAxisLabel: 'Sweet ↔ Cringe',
    yAxisLabel: 'Common opinion ↔ Hot take',
  },
  {
    id: 'office-snacks',
    topic: 'Taking the last snack in the office kitchen without replacing it',
    xAxisLabel: 'No big deal ↔ Declare war',
    yAxisLabel: 'Common opinion ↔ Hot take',
  },
];

// One-off prompts pinned to a specific calendar date, checked before the
// rotating bank. Takes priority over both the seed bank and voted-in prompts.
const DATED_PROMPTS: Record<string, Prompt> = {
  '2026-07-11': {
    id: 'qf-england-norway',
    topic: 'Quarterfinal football match: England vs Norway — who wins tomorrow?',
    xAxisLabel: 'Norway wins ↔ England wins',
    yAxisLabel: 'Nervy scraper ↔ Dominant blowout',
  },
};

// Community-voted hot takes (see hottakes.ts) are pinned to the specific calendar
// date they were promoted for — keyed by date, not appended to a rotating pool —
// so "vote for tomorrow's topic" actually lands on tomorrow.
const SCHEDULED_PROMPTS_KEY = 'prompts:scheduled';

/** UTC calendar date, e.g. "2026-07-10". Used as the Redis partition key. */
export const todayKey = (): string => {
  return new Date().toISOString().slice(0, 10);
};

/** UTC calendar date one day after the given date (defaults to today). */
export const tomorrowKey = (date: string = todayKey()): string => {
  const next = new Date(Date.parse(`${date}T00:00:00Z`) + 86_400_000);
  return next.toISOString().slice(0, 10);
};

export const responsesKey = (date: string): string => `responses:${date}`;

const daysSinceEpoch = (date: string): number =>
  Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);

const getScheduledPrompt = async (date: string): Promise<Prompt | null> => {
  const raw = await redis.hGet(SCHEDULED_PROMPTS_KEY, date);
  return raw ? (JSON.parse(raw) as Prompt) : null;
};

export const getTodaysPrompt = async (date: string = todayKey()): Promise<Prompt> => {
  const dated = DATED_PROMPTS[date];
  if (dated) return dated;

  const scheduled = await getScheduledPrompt(date);
  if (scheduled) return scheduled;

  const index = daysSinceEpoch(date) % PROMPT_BANK.length;
  return PROMPT_BANK[index]!;
};

/** Pins a community-promoted prompt to a specific calendar date (see promoteTopVoted). */
export const schedulePromptForDate = async (prompt: Prompt, date: string): Promise<void> => {
  await redis.hSet(SCHEDULED_PROMPTS_KEY, { [date]: JSON.stringify(prompt) });
};
