import type { Streak } from '../../shared/types';

type StreakBadgeProps = {
  streak: Streak;
};

export const StreakBadge = ({ streak }: StreakBadgeProps) => {
  if (streak.current === 0) return null;

  return (
    <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 text-sm font-semibold">
      <span>🔥</span>
      <span>
        {streak.current} day{streak.current === 1 ? '' : 's'}
      </span>
    </div>
  );
};
