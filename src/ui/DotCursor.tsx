import { useEffect, useRef } from 'react';
import { onCursorLabel } from './cursorLabel';

export function DotCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!hasMouse || !dot || !label) {
      return;
    }

    function handleMove(event: PointerEvent) {
      if (!dot || !label || event.pointerType !== 'mouse') {
        return;
      }
      document.documentElement.classList.add('has-dot');
      const place = `translate(${event.clientX}px, ${event.clientY}px)`;
      dot.style.transform = place;
      label.style.transform = place;
      const target = event.target instanceof Element ? event.target : null;
      dot.classList.toggle('is-over', Boolean(target?.closest('button, a, summary')));
      dot.classList.toggle('is-hidden', Boolean(target?.closest('input')));
    }
    function handlePress(event: PointerEvent) {
      dot?.classList.toggle('is-down', event.type === 'pointerdown');
    }
    function handleLeave() {
      document.documentElement.classList.remove('has-dot');
    }
    onCursorLabel((text) => {
      if (text !== '') {
        label.textContent = text;
      }
      label.classList.toggle('is-shown', text !== '');
      dot.classList.toggle('has-label', text !== '');
    });
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerdown', handlePress);
    window.addEventListener('pointerup', handlePress);
    document.documentElement.addEventListener('pointerleave', handleLeave);
    return () => {
      onCursorLabel(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handlePress);
      window.removeEventListener('pointerup', handlePress);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
      handleLeave();
    };
  }, []);

  return (
    <div className="cursor" aria-hidden="true">
      <div className="cursor-dot" ref={dotRef}>
        <i />
      </div>
      <span className="cursor-label" ref={labelRef} />
    </div>
  );
}
