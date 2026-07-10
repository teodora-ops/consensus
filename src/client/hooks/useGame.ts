import { useCallback, useEffect, useState } from 'react';
import type {
  GetGameResponse,
  PlayStats,
  Prompt,
  Response,
  RevealData,
  SubmitHotTakeRequest,
  SubmitPinResponse,
} from '../../shared/types';

type Phase = 'loading' | 'error' | 'placing' | 'submitting' | 'revealed';

type GameState = {
  phase: Phase;
  prompt: Prompt | null;
  draftPin: { x: number; y: number } | null;
  myResponse: Response | null;
  reveal: RevealData | null;
  playStats: PlayStats;
  /** False if this result was a same-day retry (didn't add to the leaderboard). */
  scored: boolean;
  errorMessage: string | null;
};

const initialState: GameState = {
  phase: 'loading',
  prompt: null,
  draftPin: null,
  myResponse: null,
  reveal: null,
  playStats: { current: 0, longest: 0, gamesPlayed: 0 },
  scored: true,
  errorMessage: null,
};

export const useGame = () => {
  const [state, setState] = useState<GameState>(initialState);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/game');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: GetGameResponse = await res.json();

        if (data.hasResponded && data.myResponse) {
          const revealRes = await fetch('/api/reveal');
          if (!revealRes.ok) throw new Error(`HTTP ${revealRes.status}`);
          const reveal: RevealData = await revealRes.json();
          setState((prev) => ({
            ...prev,
            phase: 'revealed',
            prompt: data.prompt,
            myResponse: data.myResponse,
            reveal,
            playStats: data.playStats,
          }));
        } else {
          setState((prev) => ({
            ...prev,
            phase: 'placing',
            prompt: data.prompt,
            playStats: data.playStats,
          }));
        }
      } catch (err) {
        console.error('Failed to load game', err);
        setState((prev) => ({
          ...prev,
          phase: 'error',
          errorMessage: 'Could not load today’s topic. Try again.',
        }));
      }
    };
    void load();
  }, []);

  const placePin = useCallback((x: number, y: number) => {
    setState((prev) =>
      prev.phase === 'placing' ? { ...prev, draftPin: { x, y } } : prev
    );
  }, []);

  const submitPin = useCallback(async () => {
    const pin = state.draftPin;
    if (state.phase !== 'placing' || !pin) return;

    setState((prev) => ({ ...prev, phase: 'submitting' }));

    try {
      const res = await fetch('/api/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ x: pin.x, y: pin.y }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: SubmitPinResponse = await res.json();

      setState((prev) => ({
        ...prev,
        phase: 'revealed',
        myResponse: data.myResponse,
        reveal: data.reveal,
        playStats: data.playStats,
        scored: data.scored,
      }));
    } catch (err) {
      console.error('Failed to submit pin', err);
      setState((prev) => ({
        ...prev,
        phase: 'placing',
        errorMessage: 'Failed to submit your pin. Try again.',
      }));
    }
  }, [state.phase, state.draftPin]);

  const suggestHotTake = useCallback(
    async (input: SubmitHotTakeRequest): Promise<boolean> => {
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
    },
    []
  );

  /** Place again — the server allows repeat placements, only the first one each day scores. */
  const playAgain = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: 'placing',
      draftPin: null,
      myResponse: null,
      reveal: null,
      scored: true,
    }));
  }, []);

  return {
    ...state,
    placePin,
    submitPin,
    suggestHotTake,
    playAgain,
  } as const;
};
