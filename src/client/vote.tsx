import './index.css';

import { useState } from 'react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { SubmitHotTakeRequest } from '../shared/types';
import { VotePanel } from './components/VotePanel';
import { SuggestHotTakeSheet } from './components/SuggestHotTakeSheet';

export const VotePage = () => {
  const [suggestOpen, setSuggestOpen] = useState(false);

  const suggestHotTake = async (input: SubmitHotTakeRequest): Promise<boolean> => {
    try {
      const res = await fetch('/api/submit-hottake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      return res.ok;
    } catch (err) {
      console.error('Failed to submit hot take', err);
      return false;
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 min-h-screen px-4 pt-8 pb-10 bg-white dark:bg-gray-900">
      <div className="text-4xl" aria-hidden="true">
        🗳️
      </div>
      <h1 className="text-xl font-bold text-center text-gray-900 dark:text-gray-100">
        Vote for tomorrow's hot take
      </h1>
      <p className="text-sm text-center text-gray-500 dark:text-gray-400 -mt-3">
        You can change your vote any time today — only your latest vote counts. The
        highest-voted take automatically becomes tomorrow's topic at midnight UTC.
      </p>

      <div className="w-full max-w-[420px] flex flex-col gap-4">
        <VotePanel />

        <button
          className="h-11 rounded-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-semibold cursor-pointer"
          onClick={() => setSuggestOpen(true)}
        >
          💡 Suggest a hot take
        </button>
      </div>

      {suggestOpen && (
        <SuggestHotTakeSheet
          onSubmit={suggestHotTake}
          onClose={() => setSuggestOpen(false)}
        />
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <VotePage />
  </StrictMode>
);
