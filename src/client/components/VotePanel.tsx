import { useEffect, useState } from 'react';
import type { CandidatesResponse, VoteResponse } from '../../shared/types';

type LoadStatus = 'loading' | 'error' | 'done';

/** Shared candidate list + voting UI, reused by the in-game sheet and the standalone vote post. */
export const VotePanel = () => {
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [data, setData] = useState<CandidatesResponse | null>(null);
  const [voting, setVoting] = useState<string | null>(null);
  const [voteError, setVoteError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/candidates');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const result: CandidatesResponse = await res.json();
        setData(result);
        setStatus('done');
      } catch (err) {
        console.error('Failed to load candidates', err);
        setStatus('error');
      }
    };
    void load();
  }, []);

  const vote = async (candidateId: string) => {
    setVoting(candidateId);
    setVoteError(null);
    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setVoteError(body?.message ?? 'Failed to vote');
        return;
      }
      const result: VoteResponse = await res.json();
      setData((prev) => (prev ? { candidates: result.candidates, myVote: candidateId } : prev));
    } catch (err) {
      console.error('Failed to vote', err);
      setVoteError('Failed to vote');
    } finally {
      setVoting(null);
    }
  };

  return (
    <>
      {status === 'loading' && (
        <p className="text-sm text-center text-gray-500 dark:text-gray-400">Loading…</p>
      )}
      {status === 'error' && (
        <p className="text-sm text-center text-red-500">Couldn’t load candidates.</p>
      )}

      {status === 'done' && data && (
        <div className="flex flex-col gap-2">
          {data.candidates.length === 0 && (
            <p className="text-sm text-center text-gray-500 dark:text-gray-400">
              No hot takes submitted yet — suggest one!
            </p>
          )}
          {(() => {
            const maxVotes = Math.max(1, ...data.candidates.map((c) => c.votes));
            return data.candidates.map((candidate) => {
              const isMyVote = data.myVote === candidate.id;
              const barPercent = Math.round((candidate.votes / maxVotes) * 100);
              return (
                <button
                  key={candidate.id}
                  type="button"
                  disabled={isMyVote || voting === candidate.id}
                  onClick={() => void vote(candidate.id)}
                  className={`relative flex flex-col gap-1 px-3 py-3 rounded-lg border-2 text-left transition-colors overflow-hidden ${
                    isMyVote
                      ? 'border-[#d93900] bg-[#d93900]/10 dark:border-orange-500 dark:bg-orange-500/10'
                      : 'border-gray-300 dark:border-gray-600'
                  } ${isMyVote ? 'cursor-default' : 'cursor-pointer hover:border-gray-400 dark:hover:border-gray-500'}`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 bg-[#d93900]/10 dark:bg-orange-500/15 transition-[width] duration-500 ease-out"
                    style={{ width: `${barPercent}%` }}
                  />
                  <span className="relative flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {candidate.topic}
                    </span>
                    <span className="text-sm font-semibold text-[#d93900] dark:text-orange-400 shrink-0 ml-2">
                      {candidate.votes} {candidate.votes === 1 ? 'vote' : 'votes'}
                    </span>
                  </span>
                  <span className="relative text-xs text-gray-500 dark:text-gray-400">
                    {candidate.xAxisLabel} · {candidate.yAxisLabel}
                  </span>
                  {isMyVote && (
                    <span className="relative text-xs font-medium text-[#d93900] dark:text-orange-400">
                      Your vote
                    </span>
                  )}
                </button>
              );
            });
          })()}
        </div>
      )}

      {voteError && <p className="text-sm text-red-500 text-center">{voteError}</p>}
    </>
  );
};
