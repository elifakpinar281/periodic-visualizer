import { useEffect } from 'react';
import { elements, findElement } from './data/elements';
import { isDarkScene } from './scene/darkness';
import { Scene } from './scene/Scene';
import { useAppStore } from './store';
import { AboutDialog } from './ui/AboutDialog';
import { DotCursor } from './ui/DotCursor';
import { Icon } from './ui/Icon';
import { LegalDialog } from './ui/LegalDialog';
import { LessonPaper } from './ui/LessonPaper';
import { Logo } from './ui/Logo';
import { Papers } from './ui/Papers';
import { SceneBoundary } from './ui/SceneBoundary';
import { TableKeys } from './ui/TableKeys';
import { TableNote } from './ui/TableNote';

export default function App() {
  const selected = useAppStore((state) => state.selected);
  const select = useAppStore((state) => state.select);
  const openPaper = useAppStore((state) => state.openPaper);
  const setOpenPaper = useAppStore((state) => state.setOpenPaper);
  const hasSound = useAppStore((state) => state.hasSound);
  const toggleSound = useAppStore((state) => state.toggleSound);
  const element = selected ? findElement(selected) : null;
  const sheet = useAppStore((state) => state.sheet);
  const isDark = element !== null && isDarkScene(element, sheet);
  const isDialogOpen = openPaper === 'about' || openPaper === 'legal';
  const previous = element ? elements[element.number - 2] : undefined;
  const next = element ? elements[element.number] : undefined;

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || isDialogOpen) {
        return;
      }
      if (event.key === 'Escape') {
        if (openPaper) {
          setOpenPaper(null);
        } else {
          select(null);
        }
      } else if (event.key === 'ArrowLeft' && previous) {
        select(previous.symbol);
      } else if (event.key === 'ArrowRight' && next) {
        select(next.symbol);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previous, next, select, openPaper, isDialogOpen, setOpenPaper]);

  return (
    <div className={isDark ? 'app is-dark' : 'app'}>
      <div inert={isDialogOpen}>
        <main className="scene">
          <SceneBoundary>
            <Scene />
          </SceneBoundary>
        </main>

        {!element && (
          <>
            <h1 className="unseen">Periodic Visualizer</h1>
            <TableKeys />
            {openPaper === 'lesson' ? <LessonPaper /> : <TableNote />}
          </>
        )}

        {element && (
          <>
            <div className="home">
              <Logo />
              <span>Periodic Visualizer</span>
              <button aria-label="Back to the periodic table" onClick={() => select(null)}>
                <Icon name="left" />
                <span className="long">Back to the periodic table</span>
                <span className="short">Table</span>
              </button>
            </div>
            <Papers key={element.symbol} element={element} />
            <nav className="neighbours" aria-label="Neighbouring elements">
              {previous && (
                <button onClick={() => select(previous.symbol)}>
                  <Icon name="left" />
                  {previous.name}
                </button>
              )}
              {next && (
                <button onClick={() => select(next.symbol)}>
                  {next.name}
                  <Icon name="right" />
                </button>
              )}
            </nav>
          </>
        )}

        <nav className="menu" aria-label="Main">
          {!element && openPaper !== 'lesson' && <button onClick={() => setOpenPaper('lesson')}>How to read the table</button>}
          <button onClick={() => setOpenPaper('about')}>About</button>
          <button onClick={() => setOpenPaper('legal')}>Impressum</button>
          <button aria-pressed={hasSound} aria-label="Sound" onClick={toggleSound}>
            <Icon name={hasSound ? 'sound' : 'mute'} />
          </button>
        </nav>
      </div>
      {openPaper === 'about' && <AboutDialog />}
      {openPaper === 'legal' && <LegalDialog />}
      <DotCursor />
    </div>
  );
}
