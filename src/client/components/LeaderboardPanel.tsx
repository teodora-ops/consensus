import { useEffect, useState } from 'react';
import type { LeaderboardResponse } from '../../shared/types';

type LoadStatus = 'loading' | 'error' | 'done';

type Tab = 'score' | 'submissions' | 'streak' | 'votesReceived';

const TAB_CONFIG: Record<Tab, { label: string; endpoint: string; unit: string; empty: string }> = {
  score: {
    label: '🏆 Scores',
    endpoint: '/api/leaderboard',
    unit: 'pts',
    empty: 'No scores yet — be the first to place a pin!',
  },
  submissions: {
    label: '💡 Hot Takes',
    endpoint: '/api/leaderboard/submissions',
    unit: 'submitted',
    empty: 'No hot takes submitted yet — be the first!',
  },
  streak: {
    label: '🔥 Streaks',
    endpoint: '/api/leaderboard/streaks',
    unit: 'days',
    empty: 'No streaks yet — come back tomorrow to start one!',
  },
  votesReceived: {
    label: '🗳️ Top Voted',
    endpoint: '/api/leaderboard/votes-received',
    unit: 'votes',
    empty: 'No votes cast yet — vote for a hot take to get this started!',
  },
};

type LeaderboardPanelProps = {
  defaultTab?: Tab;
};

/** Shared leaderboard tabs + list, reused by the in-game sheet and the standalone leaderboard post. */
export const LeaderboardPanel = ({ defaultTab = 'score' }: LeaderboardPanelProps) => {
  const [tab, setTab] = useState<Tab>(defaultTab);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [data, setData] = useState<LeaderboardResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setStatus('loading');
      try {
        const res = await fetch(TAB_CONFIG[tab].endpoint);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const result: LeaderboardResponse = await res.json();
        if (cancelled) return;
        setData(result);
        setStatus('done');
      } catch (err) {
        console.error('Failed to load leaderboard', err);
        if (!cancelled) setStatus('error');
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [tab]);

  const meInTop = data?.top.some((entry) => entry.userId === data.me?.userId) ?? false;
  const unit = TAB_CONFIG[tab].unit;

  return (
    <>
      <div className="grid grid-cols-2 gap-1.5">
        {(Object.keys(TAB_CONFIG) as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`h-10 rounded-lg border-2 text-xs font-medium cursor-pointer transition-colors ${
              tab === t
                ? 'border-[#d93900] bg-[#d93900]/10 text-[#d93900] dark:border-orange-500 dark:bg-orange-500/10 dark:text-orange-400'
                : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300'
            }`}
          >
            {TAB_CONFIG[t].label}
          </button>
        ))}
      </div>

      {status === 'loading' && (
        <p className="text-sm text-center text-gray-500 dark:text-gray-400">Loading…</p>
      )}
      {status === 'error' && (
        <p className="text-sm text-center text-red-500">Couldn’t load the leaderboard.</p>
      )}

      {status === 'done' && data && (
        <div className="flex flex-col gap-1">
          {data.top.length === 0 && (
            <p className="text-sm text-center text-gray-500 dark:text-gray-400">
              {TAB_CONFIG[tab].empty}
            </p>
          )}
          {data.top.map((entry) => {
            const isMe = entry.userId === data.me?.userId;
            return (
              <div
                key={entry.userId}
                className={`flex items-center justify-between px-3 py-2 rounded-lg ${
                  isMe ? 'bg-[#d93900]/10 dark:bg-orange-500/10' : ''
                }`}
              >
                <span className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                  <span className="w-6 text-gray-500 dark:text-gray-400">#{entry.rank}</span>
                  {entry.username}
                </span>
                <span className="text-sm font-semibold text-[#d93900] dark:text-orange-400">
                  {entry.value} {unit}
                </span>
              </div>
            );
          })}

          {data.me && !meInTop && (
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#d93900]/10 dark:bg-orange-500/10 mt-2 border-t border-gray-200 dark:border-gray-700 pt-3">
              <span className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                <span className="w-6 text-gray-500 dark:text-gray-400">#{data.me.rank}</span>
                {data.me.username}
              </span>
              <span className="text-sm font-semibold text-[#d93900] dark:text-orange-400">
                {data.me.value} {unit}
              </span>
            </div>
          )}
        </div>
      )}
    </>
  );
};
