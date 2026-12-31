import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { getReaction } from '../data/reactions';
import { recipes } from '../data/recipes';
import { spectra } from '../data/spectra';
import { getElementStructure } from '../data/structures';
import { verbs } from '../data/verbs';
import { useAppStore } from '../store';
import type { ChemicalElement, SheetId } from '../types';
import { Sheet } from './Sheet';
import { CombineSheet, CrystalSheet, ElectronSheet, HeatSheet, IntroSheet, LightSheet, NucleusSheet, NumberSheet, StorySheet, TouchSheet, WeightSheet } from './sheets';

export function Papers({ element }: { element: ChemicalElement }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<HTMLElement>(null);
  const setSheet = useAppStore((state) => state.setSheet);
  const current = useAppStore((state) => state.sheet);

  const names: Record<SheetId, string> = {
    intro: element.name.toLowerCase(),
    touch: verbs[getReaction(element).kind].toLowerCase(),
    heat: 'heat it',
    story: 'its story',
    crystal: 'atoms',
    electrons: 'electrons',
    nucleus: 'nucleus',
    light: 'its light',
    numbers: 'numbers',
    weight: 'weigh it',
    combine: 'mix it',
  };

  const sheets: SheetId[] = ['intro', 'story', 'touch'];
  if (element.melt !== null && element.number < 100) {
    sheets.push('heat');
  }
  if (getElementStructure(element.symbol)) {
    sheets.push('crystal');
  }
  sheets.push('electrons', 'nucleus');
  if (spectra[element.symbol]) {
    sheets.push('light');
  }
  if (element.density !== null) {
    sheets.push('weight');
  }
  if (recipes.some((recipe) => recipe.elements.includes(element.symbol))) {
    sheets.push('combine');
  }

  sheets.push('numbers');

  useEffect(() => {
    const box = boxRef.current;
    if (!box) {
      return;
    }
    box.focus({ preventScroll: true });
    function handleScroll() {
      if (!box) {
        return;
      }
      const middle = box.getBoundingClientRect().top + box.clientHeight * 0.55;
      let top: SheetId = 'intro';
      for (const slot of box.querySelectorAll<HTMLElement>('.slot')) {
        const paper = slot.firstElementChild;
        if (paper && paper.getBoundingClientRect().top < middle) {
          top = slot.dataset.sheet as SheetId;
        }
      }
      setSheet(top);
    }
    box.addEventListener('scroll', handleScroll, { passive: true });
    return () => box.removeEventListener('scroll', handleScroll);
  }, [setSheet]);

  useEffect(() => {
    markersRef.current?.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [current]);

  function goTo(id: SheetId) {
    const box = boxRef.current;
    if (!box) {
      return;
    }
    let distance = 0;
    for (const slot of box.querySelectorAll<HTMLElement>('.slot')) {
      if (slot.dataset.sheet === id) {
        const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        box.scrollTo({ top: id === 'intro' ? 0 : distance + 2, behavior: isCalm ? 'auto' : 'smooth' });
        slot.querySelector<HTMLElement>('.paper')?.focus({ preventScroll: true });
        return;
      }
      distance += slot.offsetHeight + parseFloat(getComputedStyle(slot).marginBottom);
    }
  }

  function render(id: SheetId) {
    switch (id) {
      case 'intro':
        return <IntroSheet element={element} />;
      case 'story':
        return <StorySheet element={element} />;
      case 'nucleus':
        return <NucleusSheet element={element} />;
      case 'numbers':
        return <NumberSheet element={element} />;
      case 'touch':
        return <TouchSheet element={element} />;
      case 'heat':
        return <HeatSheet element={element} />;
      case 'crystal':
        return <CrystalSheet element={element} />;
      case 'electrons':
        return <ElectronSheet element={element} />;
      case 'light':
        return <LightSheet element={element} />;
      case 'weight':
        return <WeightSheet element={element} />;
      case 'combine':
        return <CombineSheet element={element} />;
    }
  }

  return (
    <>
      <nav className="markers" ref={markersRef} aria-label="Sheets">
        <ul>
          {sheets.map((id, index) => (
            <li key={id} style={{ '--index': index } as CSSProperties}>
              <button aria-current={current === id ? 'true' : undefined} onClick={() => goTo(id)}>
                {names[id]}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="papers" ref={boxRef} tabIndex={0} role="region" aria-label={`Facts about ${element.name}, ${sheets.length} sheets`}>
        {sheets.map((id, index) => (
          <Sheet key={id} id={id} index={index} paper={id === 'touch' || id === 'light' || id === 'combine' ? 'lined' : 'plain'}>
            {render(id)}
          </Sheet>
        ))}
      </div>
    </>
  );
}
