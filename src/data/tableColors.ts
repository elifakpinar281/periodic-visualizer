import { getState } from '../scene/heat';
import type { ChemicalElement, ColorMode } from '../types';

export type ScaleMode = 'density' | 'melt' | 'electronegativity' | 'crust';

interface Scale {
  label: string;
  unit: string;
  min: number;
  max: number;
  note: string;
  getValue: (element: ChemicalElement) => number | null;
}

export const scales: Record<ScaleMode, Scale> = {
  density: { label: 'density', unit: 'g/cm³', min: 0, max: 23, getValue: (e) => e.density, note: 'The density increases towards the bottom and the middle of the table. The atoms there are heavy and closely packed.' },
  melt: { label: 'melting point', unit: 'K', min: 0, max: 3800, getValue: (e) => e.melt, note: 'The metals in the middle of the table use the most electrons for bonding. This gives them high melting points.' },
  electronegativity: { label: 'pull on electrons', unit: '', min: 0.7, max: 4, getValue: (e) => e.electronegativity, note: 'This property is called electronegativity. It is highest at the top right of the table and lowest at the bottom left.' },
  crust: { label: 'how common it is in rock', unit: 'mg per kg', min: -4, max: 5.7, getValue: (e) => (e.crust ? Math.log10(e.crust) : null), note: 'Each step in height stands for a value that is about ten times higher. Oxygen and silicon make up about three quarters of the crust.' },
};

const STOPS = ['#1f3f78', '#5d8fb0', '#e9e2cf', '#d9774a', '#9c1f1f'];
export const scaleGradient = `linear-gradient(90deg, ${STOPS.join(', ')})`;
export const UNKNOWN_COLOR = '#8a8883';

export function getShare(element: ChemicalElement, mode: ScaleMode): number | null {
  const { min, max, getValue } = scales[mode];
  const value = getValue(element);
  if (value === null || element.number > 103) {
    return null; 
  }
  return Math.min(Math.max((value - min) / (max - min), 0), 1);
}

export function getScaleColor(share: number | null): string {
  if (share === null) {
    return UNKNOWN_COLOR;
  }
  const position = share * (STOPS.length - 1);
  const index = Math.min(Math.floor(position), STOPS.length - 2);
  let result = '#';
  for (let start = 1; start < 7; start += 2) {
    const a = parseInt(STOPS[index].slice(start, start + 2), 16);
    const b = parseInt(STOPS[index + 1].slice(start, start + 2), 16);
    result += Math.round(a + (b - a) * (position - index)).toString(16).padStart(2, '0');
  }
  return result;
}

export const stateColors = { solid: '#2f4a7d', liquid: '#cf5f34', gas: '#f0ead9' };

export interface Paint {
  color: string | null; 
  height: number;
}

export function getPaint(element: ChemicalElement, mode: ColorMode, temperature: number, year: number): Paint {
  if (mode === 'real') {
    return { color: null, height: 0 };
  }
  if (mode === 'state') {
    if (element.melt === null || element.number > 103) {
      return { color: UNKNOWN_COLOR, height: 0 };
    }
    const state = getState(temperature, element.melt, element.boil);
    return { color: stateColors[state], height: { solid: 0, liquid: 0.18, gas: 0.5 }[state] };
  }
  if (mode === 'year') {
    const isKnown = element.year === null || element.year <= year;
    const isNew = element.year !== null && isKnown && element.year > year - 6;
    return { color: isKnown ? null : '#94a392', height: isNew ? 0.35 : 0 };
  }
  const share = getShare(element, mode);
  return { color: getScaleColor(share), height: share ?? 0 };
}
