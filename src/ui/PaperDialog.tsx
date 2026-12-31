import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useAppStore } from '../store';

const CLOSING_TIME = 450;

interface PaperDialogProps {
  titleId: string;
  children: ReactNode;
}

export function PaperDialog({ titleId, children }: PaperDialogProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [isClosing, setIsClosing] = useState(false);
  const setOpenPaper = useAppStore((state) => state.setOpenPaper);

  useEffect(() => {
    boxRef.current?.focus({ preventScroll: true });
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsClosing(true);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (!isClosing) {
      return;
    }
    const timer = window.setTimeout(() => setOpenPaper(null), CLOSING_TIME);
    return () => window.clearTimeout(timer);
  }, [isClosing, setOpenPaper]);

  return (
    <div
      ref={boxRef}
      className={isClosing ? 'about is-closing' : 'about'}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      onClick={(event) => {
        if (event.target instanceof Element && (!event.target.closest('.paper') || event.target.closest('.close'))) {
          setIsClosing(true);
        }
      }}
    >
      <div className="about-papers">{children}</div>
    </div>
  );
}
