import { Hono } from 'hono';
import { promoteTopVoted } from '../core/hottakes';
import { todayKey } from '../core/prompt';

export const cron = new Hono();

/** Runs daily at midnight UTC (see devvit.json scheduler config), right at the day
 * boundary — so the day that just started (todayKey() at this exact moment) is what
 * everyone spent yesterday voting on as "tomorrow's" topic. Auto-promotes whichever
 * pending hot take has the most votes to be today's prompt. */
cron.post('/promote-hottake', async (c) => {
  try {
    const prompt = await promoteTopVoted(todayKey());
    console.log(
      prompt
        ? `Auto-promoted hot take "${prompt.topic}"`
        : 'Scheduled hot take promotion ran with no pending candidates'
    );
    return c.json({ status: 'success' }, 200);
  } catch (error) {
    console.error('Error auto-promoting hot take:', error);
    return c.json({ status: 'error' }, 400);
  }
});
