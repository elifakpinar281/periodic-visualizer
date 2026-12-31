import { useEffect, useRef, useState } from 'react';
import { families, rows, surprises } from '../data/lesson';
import type { LessonGroup } from '../data/lesson';
import { useAppStore } from '../store';
import { Icon } from './Icon';

export function LessonPaper() {
  const setOpenPaper = useAppStore((state) => state.setOpenPaper);
  const setHighlight = useAppStore((state) => state.setHighlight);
  const [chosen, setChosen] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    let start = { x: 0, y: 0 };
    function handleDown(event: PointerEvent) {
      start = { x: event.clientX, y: event.clientY };
    }
    function handleClick(event: MouseEvent) {
      const isDrag = Math.hypot(event.clientX - start.x, event.clientY - start.y) > 18;
      if (!isDrag && event.target instanceof HTMLCanvasElement) {
        setOpenPaper(null);
      }
    }
    window.addEventListener('pointerdown', handleDown);
    window.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('click', handleClick);
    };
  }, [setOpenPaper]);

  function choose(group: LessonGroup) {
    const isSame = chosen === group.name;
    setChosen(isSame ? null : group.name);
    setHighlight(isSame ? null : group.symbols);
  }

  function renderGroups(groups: LessonGroup[]) {
    const active = groups.find((group) => group.name === chosen);
    return (
      <>
        <ul className="choices">
          {groups.map((group) => (
            <li key={group.name}>
              <button aria-pressed={chosen === group.name} onClick={() => choose(group)}>
                {group.name}
              </button>
            </li>
          ))}
        </ul>
        <p className={active ? 'answer is-open' : 'answer'} aria-live="polite">
          {active?.text}
        </p>
      </>
    );
  }

  return (
    <aside className="lesson" aria-labelledby="lesson-title">
      <article className="paper plain">
        <h2 className="big" id="lesson-title" tabIndex={-1} ref={headingRef}>
          How to read the table
        </h2>
        <p>The number on each block is the atomic number. It tells you how many protons the nucleus contains. A gold nucleus with one more proton would be a mercury nucleus.</p>

        <h3>Rows</h3>
        <p>The electrons of an atom are arranged in shells around the nucleus. A new row begins when a new shell is started.</p>
        {renderGroups(rows)}

        <h3>Families</h3>
        <p>Elements in the same column usually have the same number of outer electrons. They therefore behave in a similar way.</p>
        {renderGroups(families)}

        <h3>Size</h3>
        <p>Atoms become smaller from left to right because more protons attract the electrons. They become larger from top to bottom because every row adds a shell.</p>

        <h3>Surprises</h3>
        {renderGroups(surprises)}
        <button className="close" onClick={() => setOpenPaper(null)} aria-label="Close">
          <Icon name="close" />
        </button>
      </article>
    </aside>
  );
}
