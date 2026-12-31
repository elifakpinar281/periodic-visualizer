import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { elements, searchElement } from '../data/elements';
import { scaleGradient, scales, stateColors } from '../data/tableColors';
import type { ScaleMode } from '../data/tableColors';
import { getState } from '../scene/heat';
import { useAppStore } from '../store';
import type { ChemicalElement, ColorMode } from '../types';
import { formatCelsius, formatNumber } from './format';
import { Icon } from './Icon';
import { Slider } from './Slider';

const modes: { id: ColorMode; label: string }[] = [
  { id: 'real', label: 'real material' },
  { id: 'state', label: 'solid, liquid or gas' },
  { id: 'year', label: 'year of discovery' },
  { id: 'density', label: 'density' },
  { id: 'melt', label: 'melting point' },
  { id: 'electronegativity', label: 'pull on electrons' },
  { id: 'crust', label: 'how common' },
];

export function TableNote() {
  const colorMode = useAppStore((state) => state.colorMode);
  const setColorMode = useAppStore((state) => state.setColorMode);
  const select = useAppStore((state) => state.select);
  const [text, setText] = useState('');
  const [isMissing, setIsMissing] = useState(false);

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    const element = searchElement(text);
    setIsMissing(element === null);
    if (element) {
      select(element.symbol);
    }
  }

  return (
    <aside className="note paper lined" aria-label="Table options">
      <form onSubmit={handleSearch}>
        <label htmlFor="search">Find an element</label>
        <div className="field">
          <input id="search" list="names" value={text} autoComplete="off" placeholder="gold" onChange={(event) => setText(event.target.value)} />
          <button type="submit" aria-label="Open this element">
            <Icon name="right" />
          </button>
        </div>
        <datalist id="names">
          {elements.map((element) => (
            <option key={element.symbol} value={element.name} />
          ))}
        </datalist>
        {isMissing && <p role="status">This element does not exist.</p>}
      </form>
      <h2 id="modes-title">Colour the table by</h2>
      <ul className="modes" aria-labelledby="modes-title">
        {modes.map((mode) => (
          <li key={mode.id}>
            <button aria-pressed={colorMode === mode.id} onClick={() => setColorMode(mode.id)}>
              {mode.label}
            </button>
          </li>
        ))}
      </ul>
      {colorMode === 'state' && <StateLegend />}
      {colorMode === 'year' && <YearLegend />}
      {colorMode !== 'real' && colorMode !== 'state' && colorMode !== 'year' && <ScaleLegend mode={colorMode} onSelect={select} />}
    </aside>
  );
}

function StateLegend() {
  const temperature = useAppStore((state) => state.tableTemperature);
  const setTemperature = useAppStore((state) => state.setTableTemperature);
  const counts = { solid: 0, liquid: 0, gas: 0 };
  for (const element of elements) {
    if (element.melt !== null && element.number <= 103) {
      counts[getState(temperature, element.melt, element.boil)] += 1;
    }
  }
  return (
    <div className="legend">
      <Slider id="table-temperature" label="Temperature" min={0} max={6000} value={temperature} valueText={formatCelsius(temperature)} onChange={setTemperature} />
      <ul className="keys">
        {(['solid', 'liquid', 'gas'] as const).map((state) => (
          <li key={state}>
            <i style={{ background: stateColors[state] }} />
            {counts[state]} {state}
          </li>
        ))}
      </ul>
    </div>
  );
}

const LAST_YEAR = 2010;

function YearLegend() {
  const year = useAppStore((state) => state.tableYear);
  const setYear = useAppStore((state) => state.setTableYear);
  const [isPlaying, setIsPlaying] = useState(false);
  const known = elements.filter((element) => element.year === null || element.year <= year).length;

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    const timer = window.setInterval(() => {
      const now = useAppStore.getState().tableYear;
      if (now >= LAST_YEAR) {
        setIsPlaying(false);
      } else {
        setYear(now + 1);
      }
    }, 55);
    return () => window.clearInterval(timer);
  }, [isPlaying, setYear]);

  function togglePlay() {
    if (!isPlaying && year >= LAST_YEAR) {
      setYear(1650);
    }
    setIsPlaying(!isPlaying);
  }

  return (
    <div className="legend">
      <Slider id="table-year" label="Year" min={1650} max={LAST_YEAR} value={year} valueText={String(year)} onChange={setYear} />
      <button className="play" onClick={togglePlay}>
        <Icon name={isPlaying ? 'pause' : 'play'} />
        {isPlaying ? 'Stop' : 'Play'}
      </button>
      <p>
        {known} elements were known in {year}. {getEra(year)}
      </p>
    </div>
  );
}

function getEra(year: number): string {
  if (year < 1735) return 'People already used gold, iron and sulfur long before chemistry became a science.';
  if (year < 1800) return 'Chemists learned to collect gases and to weigh substances precisely.';
  if (year < 1860) return 'Humphry Davy used the first batteries to extract metals from their compounds.';
  if (year < 1895) return 'Chemists discovered new elements by the lines in their light spectrum.';
  if (year < 1937) return 'Marie Curie and other scientists discovered new elements through their radioactivity.';
  if (year < 1960) return 'Scientists produced new elements in nuclear reactors and cyclotrons.';
  return 'Scientists produced superheavy elements one atom at a time.';
}

function ScaleLegend({ mode, onSelect }: { mode: ScaleMode; onSelect: (symbol: string) => void }) {
  const { getValue, unit } = scales[mode];
  const known: ChemicalElement[] = elements.filter((element) => element.number <= 98 && getValue(element) !== null);
  known.sort((a, b) => (getValue(a) ?? 0) - (getValue(b) ?? 0));
  const show = (element: ChemicalElement) => {
    const value = mode === 'crust' ? element.crust : getValue(element);
    return `${formatNumber(value ?? 0)} ${unit}`.trim();
  };
  const lowest = known[0];
  const highest = known[known.length - 1];
  return (
    <div className="legend">
      <div className="ramp" style={{ background: scaleGradient }} />
      <div className="ends">
        <button onClick={() => onSelect(lowest.symbol)}>
          {lowest.name}
          <br />
          {show(lowest)}
        </button>
        <button onClick={() => onSelect(highest.symbol)}>
          {highest.name}
          <br />
          {show(highest)}
        </button>
      </div>
    </div>
  );
}
