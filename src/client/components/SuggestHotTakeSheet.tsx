import { useState } from 'react';
import type { SubmitHotTakeRequest } from '../../shared/types';

type SuggestHotTakeSheetProps = {
  onSubmit: (input: SubmitHotTakeRequest) => Promise<boolean>;
  onClose: () => void;
};

type SheetStatus = 'editing' | 'submitting' | 'done' | 'error';

export const SuggestHotTakeSheet = ({ onSubmit, onClose }: SuggestHotTakeSheetProps) => {
  const [topic, setTopic] = useState('');
  const [xAxisLabel, setXAxisLabel] = useState('');
  const [yAxisLabel, setYAxisLabel] = useState('');
  const [status, setStatus] = useState<SheetStatus>('editing');

  const canSubmit =
    topic.trim().length >= 3 && xAxisLabel.trim().length >= 3 && yAxisLabel.trim().length >= 3;

  const handleSubmit = async () => {
    setStatus('submitting');
    const ok = await onSubmit({
      topic: topic.trim(),
      xAxisLabel: xAxisLabel.trim(),
      yAxisLabel: yAxisLabel.trim(),
    });
    setStatus(ok ? 'done' : 'error');
  };

  return (
    <div className="fixed inset-0 z-10 flex items-end justify-center bg-black/40">
      <div className="w-full max-w-[420px] rounded-t-2xl bg-white dark:bg-gray-900 p-5 pb-8 flex flex-col gap-4">
        {status === 'done' ? (
          <>
            <p className="text-center font-semibold text-gray-900 dark:text-gray-100">
              Thanks! Your hot take is up for a vote to become tomorrow's topic.
            </p>
            <button
              className="h-11 rounded-full bg-[#d93900] dark:bg-orange-600 text-white font-semibold cursor-pointer"
              onClick={onClose}
            >
              Close
            </button>
          </>
        ) : (
          <>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              Suggest tomorrow's hot take
            </h2>
            <label className="flex flex-col gap-1 text-sm text-gray-600 dark:text-gray-300">
              Topic
              <input
                className="h-11 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent px-3 text-gray-900 dark:text-gray-100"
                placeholder="e.g. Wearing socks with sandals"
                maxLength={80}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-gray-600 dark:text-gray-300">
              X-axis (left ↔ right)
              <input
                className="h-11 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent px-3 text-gray-900 dark:text-gray-100"
                placeholder="e.g. Harmless ↔ Moral crime"
                maxLength={60}
                value={xAxisLabel}
                onChange={(e) => setXAxisLabel(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-gray-600 dark:text-gray-300">
              Y-axis (top ↔ bottom)
              <input
                className="h-11 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent px-3 text-gray-900 dark:text-gray-100"
                placeholder="e.g. Common opinion ↔ Hot take"
                maxLength={60}
                value={yAxisLabel}
                onChange={(e) => setYAxisLabel(e.target.value)}
              />
            </label>

            {status === 'error' && (
              <p className="text-sm text-red-500 text-center">
                Couldn’t submit that — try again.
              </p>
            )}

            <div className="flex gap-3 mt-1">
              <button
                className="flex-1 h-11 rounded-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-semibold cursor-pointer"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                className="flex-1 h-11 rounded-full bg-[#d93900] dark:bg-orange-600 text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                disabled={!canSubmit || status === 'submitting'}
                onClick={() => void handleSubmit()}
              >
                {status === 'submitting' ? 'Submitting…' : 'Submit'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
