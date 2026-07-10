import { useState } from 'react';
import type {
  PlayStats,
  Prompt,
  Response,
  RevealData,
  SubmitHotTakeRequest,
} from '../../shared/types';
import { AxisGrid } from './AxisGrid';
import { StreakBadge } from './StreakBadge';
import { BadgeShelf } from './BadgeShelf';
import { LeaderboardSheet } from './LeaderboardSheet';
import { SuggestHotTakeSheet } from './SuggestHotTakeSheet';
import { VoteSheet } from './VoteSheet';
import { useCountUp } from '../hooks/useCountUp';

type RevealScreenProps = {
  prompt: Prompt;
  myResponse: Response;
  reveal: RevealData;
  playStats: PlayStats;
  scored: boolean;
  onSuggestHotTake: (input: SubmitHotTakeRequest) => Promise<boolean>;
  onPlayAgain: () => void;
};

const MAX_DISTANCE = Math.sqrt(100 ** 2 + 100 ** 2);

export const RevealScreen = ({
  prompt,
  myResponse,
  reveal,
  playStats,
  scored,
  onSuggestHotTake,
  onPlayAgain,
}: RevealScreenProps) => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [voteOpen, setVoteOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  const { median, responses } = reveal;
  const otherPins = responses
    .filter((r) => r.userId !== myResponse.userId)
    .map((r) => ({ x: r.x, y: r.y }));

  const distance = Math.hypot(myResponse.x - median.x, myResponse.y - median.y);
  const percentAway = Math.round((distance / MAX_DISTANCE) * 100);
  const animatedPercent = useCountUp(percentAway, 800);

  return (
    <div className="flex flex-col items-center gap-3 w-full px-4 pt-5 pb-6 animate-fade-slide-up">
      <StreakBadge streak={playStats} />
      <h1 className="text-lg font-bold text-center text-gray-900 dark:text-gray-100 leading-tight">
        {prompt.topic}
      </h1>

      <AxisGrid
        xAxisLabel={prompt.xAxisLabel}
        yAxisLabel={prompt.yAxisLabel}
        myPin={myResponse}
        otherPins={otherPins}
        medianPin={median}
      />

      <div className="flex flex-col items-center gap-0.5">
        <p className="text-base font-semibold text-center text-gray-900 dark:text-gray-100">
          You were {animatedPercent}% away from the community median
        </p>
        <p className="text-xs text-center text-gray-500 dark:text-gray-400">
          {responses.length} {responses.length === 1 ? 'player has' : 'players have'} placed a
          pin today
        </p>
        {!scored && (
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Practice round — today's score already locked in
          </p>
        )}
      </div>

      <BadgeShelf playStats={playStats} />

      <div className="grid grid-cols-3 gap-2 w-full max-w-[380px]">
        <button
          className="flex flex-col items-center gap-0.5 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-[#d93900] dark:text-orange-400 cursor-pointer"
          onClick={() => setSheetOpen(true)}
        >
          <span className="text-lg" aria-hidden="true">💡</span>
          <span className="text-[11px] font-medium leading-tight text-center">Suggest</span>
        </button>
        <button
          className="flex flex-col items-center gap-0.5 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-[#d93900] dark:text-orange-400 cursor-pointer"
          onClick={() => setVoteOpen(true)}
        >
          <span className="text-lg" aria-hidden="true">🗳️</span>
          <span className="text-[11px] font-medium leading-tight text-center">Vote</span>
        </button>
        <button
          className="flex flex-col items-center gap-0.5 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-[#d93900] dark:text-orange-400 cursor-pointer"
          onClick={() => setLeaderboardOpen(true)}
        >
          <span className="text-lg" aria-hidden="true">🏆</span>
          <span className="text-[11px] font-medium leading-tight text-center">Ranks</span>
        </button>
      </div>

      {sheetOpen && (
        <SuggestHotTakeSheet
          onSubmit={onSuggestHotTake}
          onClose={() => setSheetOpen(false)}
        />
      )}

      {voteOpen && <VoteSheet onClose={() => setVoteOpen(false)} />}

      {leaderboardOpen && <LeaderboardSheet onClose={() => setLeaderboardOpen(false)} />}

      <button
        className="text-xs text-gray-400 dark:text-gray-600 underline cursor-pointer"
        onClick={onPlayAgain}
      >
        🔁 Place again
      </button>
    </div>
  );
};
