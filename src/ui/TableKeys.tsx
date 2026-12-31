import type { KeyboardEvent } from 'react';
import { elements } from '../data/elements';
import { useAppStore } from '../store';
import type { ChemicalElement } from '../types';

export function TableKeys() {
  const focused = useAppStore((state) => state.focused);
  const setFocused = useAppStore((state) => state.setFocused);
  const select = useAppStore((state) => state.select);
  const current = elements.find((element) => element.symbol === focused);

  function handleKey(event: KeyboardEvent) {
    const steps: Record<string, [number, number] | undefined> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const step = steps[event.key];
    if (step) {
      event.preventDefault();
      event.stopPropagation();
      setFocused((current ? findNeighbour(current, step) : elements[0]).symbol);
    } else if ((event.key === 'Enter' || event.key === ' ') && current) {
      event.preventDefault();
      select(current.symbol);
    }
  }

  return (
    <div
      className="unseen"
      role="listbox"
      tabIndex={0}
      aria-label="Periodic table. Use the arrow keys to move and Enter to open an element."
      aria-activedescendant={current ? `element-${current.symbol}` : undefined}
      onKeyDown={handleKey}
      onFocus={() => setFocused(focused ?? 'H')}
      onBlur={() => setFocused(null)}
    >
      <ul role="presentation">
        {elements.map((element) => (
          <li key={element.symbol} id={`element-${element.symbol}`} role="option" aria-selected={element.symbol === focused}>
            {element.name}, {element.symbol}, number {element.number}
          </li>
        ))}
      </ul>
    </div>
  );
}

function findNeighbour(from: ChemicalElement, [dx, dy]: [number, number]): ChemicalElement {
  let best = from;
  let bestDistance = Infinity;
  for (const element of elements) {
    const along = (element.column - from.column) * dx + (element.row - from.row) * dy;
    const across = Math.abs((element.column - from.column) * dy) + Math.abs((element.row - from.row) * dx);
    const distance = along + across * 3;
    if (along > 0 && distance < bestDistance) {
      best = element;
      bestDistance = distance;
    }
  }
  return best;
}
