import { getLook } from '../data/looks';
import { getReaction } from '../data/reactions';
import type { ChemicalElement, SheetId } from '../types';

export function isDarkScene(element: ChemicalElement, sheet: SheetId): boolean {
  if (sheet === 'electrons' || sheet === 'light' || (getLook(element).holder === 'trace' && sheet !== 'nucleus')) {
    return true;
  }
  return getReaction(element).kind === 'discharge' && sheet !== 'crystal' && sheet !== 'nucleus' && sheet !== 'combine';
}
