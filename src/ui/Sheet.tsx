import { useEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { SheetId } from '../types';

interface SheetProps {
  id: SheetId;
  index: number;
  paper: 'plain' | 'lined';
  children: ReactNode;
}

const TURNS = [-0.5, 0.9, -1.1, 0.5, -0.3, 1.2, -0.8, 0.4];

export function Sheet({ id, index, paper, children }: SheetProps) {
  const slotRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    const box = slot?.parentElement;
    if (!slot || !box) {
      return;
    }
    const observer = new ResizeObserver(() => {
      slot.style.setProperty('--room', `${box.clientHeight - slot.offsetHeight - 8}px`);
    });
    observer.observe(slot);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const style = { '--index': index, '--turn': `${TURNS[index % TURNS.length]}deg` } as CSSProperties;
  return (
    <section className="slot" data-sheet={id} style={style} ref={slotRef}>
      <article className={`paper ${paper}`} tabIndex={-1}>
        {children}
      </article>
    </section>
  );
}
