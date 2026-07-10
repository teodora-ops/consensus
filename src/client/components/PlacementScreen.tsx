import type { PlayStats, Prompt } from '../../shared/types';
import { AxisGrid } from './AxisGrid';
import { StreakBadge } from './StreakBadge';

type PlacementScreenProps = {
  prompt: Prompt;
  draftPin: { x: number; y: number } | null;
  submitting: boolean;
  playStats: PlayStats;
  onPlace: (point: { x: number; y: number }) => void;
  onSubmit: () => void;
};

export const PlacementScreen = ({
  prompt,
  draftPin,
  submitting,
  playStats,
  onPlace,
  onSubmit,
}: PlacementScreenProps) => {
  return (
    <div className="flex flex-col items-center gap-6 w-full px-4 pt-8 pb-24">
      <StreakBadge streak={playStats} />
      <h1 className="text-xl font-bold text-center text-gray-900 dark:text-gray-100 -mt-2">
        {prompt.topic}
      </h1>
      <p className="text-sm text-center text-gray-500 dark:text-gray-400 -mt-4">
        Place your pin where you think it belongs
      </p>

      <AxisGrid
        xAxisLabel={prompt.xAxisLabel}
        yAxisLabel={prompt.yAxisLabel}
        interactive
        onPlace={onPlace}
        myPin={draftPin}
      />

      <div className="fixed bottom-6 left-0 right-0 flex justify-center px-4">
        <button
          className="w-full max-w-[380px] h-12 rounded-full bg-[#d93900] dark:bg-orange-600 text-white font-semibold text-base shadow-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors hover:bg-[#c23300] dark:hover:bg-orange-700"
          disabled={!draftPin || submitting}
          onClick={onSubmit}
        >
          {submitting ? 'Submitting…' : draftPin ? 'Submit' : 'Tap the grid to place your pin'}
        </button>
      </div>
    </div>
  );
};
