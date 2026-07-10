import { getBadges } from '../badges';
import type { PlayStats } from '../../shared/types';

type BadgeShelfProps = {
  playStats: PlayStats;
};

export const BadgeShelf = ({ playStats }: BadgeShelfProps) => {
  const badges = getBadges(playStats);

  return (
    <div className="flex gap-3">
      {badges.map((badge) => (
        <div
          key={badge.id}
          className="flex flex-col items-center gap-0.5 w-14"
          title={badge.label}
        >
          <span
            className={`text-2xl leading-none ${badge.earned ? '' : 'grayscale opacity-30'}`}
          >
            {badge.emoji}
          </span>
          <span
            className={`text-[0.6rem] text-center leading-tight ${
              badge.earned
                ? 'text-gray-700 dark:text-gray-300'
                : 'text-gray-400 dark:text-gray-600'
            }`}
          >
            {badge.label}
          </span>
        </div>
      ))}
    </div>
  );
};
