import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { SplashResponse } from '../shared/types';

export const Splash = () => {
  const [splash, setSplash] = useState<SplashResponse | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/splash');
        if (!res.ok) return;
        setSplash((await res.json()) as SplashResponse);
      } catch (err) {
        console.error('Failed to load splash teaser', err);
      }
    };
    void load();
  }, []);

  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-5 px-6 bg-white dark:bg-gray-900">
      <div className="text-7xl" aria-hidden="true">
        🎯
      </div>

      <div className="flex flex-col items-center gap-1">
        <h1 className="text-3xl font-extrabold text-center text-gray-900 dark:text-white tracking-tight">
          Consensus
        </h1>
        <p className="text-base text-center text-gray-600 dark:text-gray-300">
          Place your pin. See where the crowd landed.
        </p>
      </div>

      {splash && (
        <div className="flex flex-col items-center gap-2 max-w-[280px]">
          <p className="text-sm text-center font-medium text-gray-800 dark:text-gray-200">
            Today: "{splash.topic}"
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
              {splash.playersToday === 0
                ? 'Be the first to place a pin'
                : `${splash.playersToday} ${splash.playersToday === 1 ? 'player has' : 'players have'} placed a pin`}
            </span>
            {splash.leader && (
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#d93900]/10 dark:bg-orange-500/10 text-[#d93900] dark:text-orange-400">
                #1 u/{splash.leader.username}
              </span>
            )}
          </div>
        </div>
      )}

      <button
        className="flex items-center justify-center bg-[#d93900] dark:bg-orange-600 text-white w-auto h-11 rounded-full cursor-pointer transition-colors px-6 font-semibold shadow-lg shadow-[#d93900]/30 hover:bg-[#c23300] dark:hover:bg-orange-700"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        Tap to Start
      </button>

      {context.username && (
        <p className="absolute bottom-6 text-xs text-center text-gray-400 dark:text-gray-500">
          Playing as {context.username}
        </p>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
