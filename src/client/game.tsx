import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { useGame } from './hooks/useGame';
import { PlacementScreen } from './components/PlacementScreen';
import { RevealScreen } from './components/RevealScreen';

export const App = () => {
  const {
    phase,
    prompt,
    draftPin,
    myResponse,
    reveal,
    playStats,
    scored,
    errorMessage,
    placePin,
    submitPin,
    suggestHotTake,
    playAgain,
  } = useGame();

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-900">
      {phase === 'loading' && (
        <div className="flex flex-1 items-center justify-center">
          <p className="text-gray-500 dark:text-gray-400">Loading today’s topic…</p>
        </div>
      )}

      {phase === 'error' && (
        <div className="flex flex-1 items-center justify-center px-6">
          <p className="text-center text-gray-600 dark:text-gray-300">{errorMessage}</p>
        </div>
      )}

      {(phase === 'placing' || phase === 'submitting') && prompt && (
        <PlacementScreen
          prompt={prompt}
          draftPin={draftPin}
          submitting={phase === 'submitting'}
          playStats={playStats}
          onPlace={({ x, y }) => placePin(x, y)}
          onSubmit={() => void submitPin()}
        />
      )}

      {phase === 'revealed' && prompt && myResponse && reveal && (
        <RevealScreen
          prompt={prompt}
          myResponse={myResponse}
          reveal={reveal}
          playStats={playStats}
          scored={scored}
          onSuggestHotTake={suggestHotTake}
          onPlayAgain={playAgain}
        />
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
