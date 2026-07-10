import { VotePanel } from './VotePanel';

type VoteSheetProps = {
  onClose: () => void;
};

export const VoteSheet = ({ onClose }: VoteSheetProps) => {
  return (
    <div className="fixed inset-0 z-10 flex items-end justify-center bg-black/40">
      <div className="w-full max-w-[420px] max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white dark:bg-gray-900 p-5 pb-8 flex flex-col gap-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
          🗳️ Vote for tomorrow's hot take
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 -mt-2">
          You can change your vote any time today — only your latest vote counts. The
          highest-voted take automatically becomes tomorrow's topic at midnight UTC.
        </p>

        <VotePanel />

        <button
          className="h-11 rounded-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-semibold cursor-pointer"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
};
