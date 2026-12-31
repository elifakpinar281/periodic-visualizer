import { elements } from '../data/elements';
import type { ChemicalElement, Position } from '../types';

export const STAGE_Z = 100;
export const TILE = 1;
export const SHEET_WIDTH = 480;
export const NOTE_WIDTH = 290;
export const TABS_WIDTH = 96;
export const SMALL_SCREEN = 820;

export function getTilePosition(element: ChemicalElement): Position {
  const gap = element.row > 7 ? 0.35 : 0;
  return [(element.column - 9.5) * TILE, (5 - element.row) * TILE - gap, 0];
}

export function getTilePositionOf(symbol: string): Position {
  for (const element of elements) {
    if (element.symbol === symbol) {
      return getTilePosition(element);
    }
  }
  return [0, 0, 0];
}
