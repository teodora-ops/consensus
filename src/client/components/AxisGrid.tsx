import { useCallback } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

type Point = { x: number; y: number };

type AxisGridProps = {
  xAxisLabel: string;
  yAxisLabel: string;
  /** Enables tap/drag placement. Disabled in the reveal view. */
  interactive?: boolean;
  onPlace?: (point: Point) => void;
  /** The current player's pin, highlighted in a distinct color. */
  myPin?: Point | null;
  /** Other players' pins, rendered as a semi-transparent dot cloud. */
  otherPins?: Point[];
  /** The community median position. */
  medianPin?: Point | null;
};

const clamp = (value: number): number => Math.min(100, Math.max(0, value));

export const AxisGrid = ({
  xAxisLabel,
  yAxisLabel,
  interactive = false,
  onPlace,
  myPin,
  otherPins = [],
  medianPin,
}: AxisGridProps) => {
  const pointFromEvent = useCallback((e: ReactPointerEvent<HTMLDivElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = clamp(((e.clientX - rect.left) / rect.width) * 100);
    const y = clamp(((e.clientY - rect.top) / rect.height) * 100);
    return { x, y };
  }, []);

  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!interactive || !onPlace) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      onPlace(pointFromEvent(e));
    },
    [interactive, onPlace, pointFromEvent]
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!interactive || !onPlace) return;
      if (e.buttons === 0) return;
      onPlace(pointFromEvent(e));
    },
    [interactive, onPlace, pointFromEvent]
  );

  return (
    <div className="grid grid-cols-[auto_1fr] grid-rows-[1fr_auto] gap-2 w-full max-w-[300px] mx-auto select-none">
      <div
        className="row-start-1 col-start-1 flex items-center justify-center"
        style={{ writingMode: 'vertical-rl' }}
      >
        <span className="rotate-180 text-xs font-medium text-gray-600 dark:text-gray-300 text-center leading-tight max-w-[16px]">
          {yAxisLabel}
        </span>
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        className="row-start-1 col-start-2 relative aspect-square w-full rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 touch-none"
      >
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-700" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-gray-200 dark:bg-gray-700" />

        {otherPins.map((p, i) => (
          <div
            key={i}
            className="absolute w-3 h-3 rounded-full bg-blue-500/30 dark:bg-blue-300/30 animate-dot-fade-in"
            style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${Math.min(i * 20, 400)}ms` }}
          />
        ))}

        {medianPin && (
          <div
            className="absolute w-4 h-4 border-2 border-gray-500 dark:border-gray-300 animate-median-pop"
            style={{ left: `${medianPin.x}%`, top: `${medianPin.y}%` }}
          />
        )}

        {myPin && (
          <div
            className="absolute w-7 h-7 rounded-full bg-[#d93900] dark:bg-orange-500 border-2 border-white shadow-lg animate-pin-drop transition-[left,top] duration-150 ease-out"
            style={{ left: `${myPin.x}%`, top: `${myPin.y}%` }}
          />
        )}
      </div>

      <div className="row-start-2 col-start-2 text-center text-xs font-medium text-gray-600 dark:text-gray-300 pt-1">
        {xAxisLabel}
      </div>
    </div>
  );
};
