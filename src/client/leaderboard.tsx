import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LeaderboardPanel } from './components/LeaderboardPanel';

export const LeaderboardPage = () => {
  return (
    <div className="flex flex-col items-center gap-4 min-h-screen px-4 pt-8 pb-10 bg-white dark:bg-gray-900">
      <div className="text-4xl" aria-hidden="true">
        🏆
      </div>
      <h1 className="text-xl font-bold text-center text-gray-900 dark:text-gray-100">
        Consensus Leaderboards
      </h1>
      <p className="text-sm text-center text-gray-500 dark:text-gray-400 -mt-3">
        Play today's hot take to climb the ranks
      </p>

      <div className="w-full max-w-[420px] flex flex-col gap-4">
        <LeaderboardPanel defaultTab="votesReceived" />
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LeaderboardPage />
  </StrictMode>
);
