import { useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

interface BarsProps {
  values: (number | null)[];
  own: number; // index of the bar that is marked
  isLog: boolean;
  label: string;
  describe: (index: number) => string;
  onPick?: (index: number) => void;
}

export function Bars({ values, own, isLog, label, describe, onPick }: BarsProps) {
  const [touched, setTouched] = useState<number | null>(null);
  const shown = touched ?? own;
  const scale = (value: number) => (isLog ? Math.log10(value) : value);
  const known = values.filter((value) => value !== null).map(scale);
  const max = Math.max(...known);
  const lowest = Math.min(...known);
  const min = isLog ? lowest - (max - lowest) * 0.05 : Math.min(lowest, 0);
  const getHeight = (value: number) => Math.max(((scale(value) - min) / (max - min || 1)) * 60, 0.8);

  function handleMove(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - box.left) / box.width) * values.length);
    setTouched(Math.min(Math.max(index, 0), values.length - 1));
  }

  function handleKey(event: KeyboardEvent) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step !== 0) {
      event.preventDefault();
      event.stopPropagation();
      setTouched(Math.min(Math.max(shown + step, 0), values.length - 1));
    } else if (event.key === 'Enter') {
      onPick?.(shown);
    }
  }

  return (
    <div className="bars">
      <p>{describe(shown)}</p>
      <svg
        viewBox={`0 0 ${values.length} 60`}
        preserveAspectRatio="none"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={values.length}
        aria-valuenow={shown + 1}
        aria-valuetext={describe(shown)}
        className={onPick ? 'can-pick' : undefined}
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerLeave={() => setTouched(null)}
        onClick={() => onPick?.(shown)}
        onKeyDown={handleKey}
      >
        {values.map((value, index) => {
          const height = value === null ? 0 : getHeight(value);
          return <rect key={index} x={index + 0.1} y={60 - height} width={0.8} height={height} className={index === own ? 'own' : index === touched ? 'touched' : undefined} />;
        })}
      </svg>
    </div>
  );
}
