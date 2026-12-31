import type { ChemicalElement } from '../types';
import rawElements from './elements.json';

export const elements: ChemicalElement[] = rawElements;

export function findElement(symbol: string): ChemicalElement {
  for (const element of elements) {
    if (element.symbol === symbol) {
      return element;
    }
  }
  throw new Error(`Unknown element: ${symbol}`);
}

export function searchElement(text: string): ChemicalElement | null {
  const query = text.trim().toLowerCase();
  if (query === '') {
    return null;
  }
  for (const element of elements) {
    if (element.symbol.toLowerCase() === query || String(element.number) === query) {
      return element;
    }
  }
  for (const element of elements) {
    if (element.name.toLowerCase().startsWith(query)) {
      return element;
    }
  }
  return null;
}
