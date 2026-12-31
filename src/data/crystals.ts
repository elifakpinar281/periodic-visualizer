import type { CrystalData } from '../types';
import rawCrystals from './crystals.json';

const crystals = rawCrystals as Record<string, CrystalData | undefined>;

export function findCrystal(symbol: string): CrystalData | null {
  return crystals[symbol] ?? null;
}
