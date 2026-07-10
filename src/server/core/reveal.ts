import { redis } from '@devvit/web/server';
import type { Response, RevealData } from '../../shared/types';
import { responsesKey } from './prompt';

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1]! + sorted[mid]!) / 2
    : sorted[mid]!;
};

export const getResponseCount = async (date: string): Promise<number> => {
  return await redis.hLen(responsesKey(date));
};

export const getRevealData = async (date: string): Promise<RevealData> => {
  const raw = await redis.hGetAll(responsesKey(date));
  const responses: Response[] = Object.values(raw).map(
    (value) => JSON.parse(value) as Response
  );

  const medianPoint =
    responses.length === 0
      ? { x: 50, y: 50 }
      : { x: median(responses.map((r) => r.x)), y: median(responses.map((r) => r.y)) };

  return { responses, median: medianPoint };
};
