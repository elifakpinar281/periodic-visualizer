import { Euler, Quaternion, Vector3 } from 'three';
import { createCrystal } from '../science/crystal';
import { findCrystal } from './crystals';
import type { Atom, Structure } from '../types';
import rawStructures from './structures.json';

type RawAtom = [string, number, number, number]; 

interface RawStructure {
  atoms: RawAtom[];
  bonds: [number, number][];
}

const structures = rawStructures as unknown as Record<string, RawStructure | undefined>;

export function findStructure(id: string): Structure {
  const raw = structures[id];
  if (!raw) {
    throw new Error(`Unknown structure: ${id}`);
  }
  const atoms: Atom[] = [];
  for (const [symbol, x, y, z] of raw.atoms) {
    atoms.push({ symbol, position: [x, y, z] });
  }
  return { atoms, bonds: raw.bonds, cell: null };
}

interface OwnStructure {
  structure: Structure;
  isGas: boolean;
}

const GASES = ['H', 'N', 'O', 'F', 'Cl', 'Br', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn', 'S'];
const COPIES = 22;

export function getElementStructure(symbol: string): OwnStructure | null {
  const crystal = findCrystal(symbol);
  if (crystal) {
    return { structure: createCrystal(symbol, crystal), isGas: false };
  }
  if (GASES.includes(symbol)) {
    const isSingle = structures[`element-${symbol}`] === undefined; // noble gases do not form molecules
    const molecule: Structure = isSingle
      ? { atoms: [{ symbol, position: [0, 0, 0] }], bonds: [], cell: null }
      : findStructure(`element-${symbol}`);
    return { structure: scatter(molecule, symbol === 'S' ? 5 : COPIES, symbol === 'S' ? 7 : 5.5), isGas: true };
  }
  if (structures[`element-${symbol}`]) {
    return { structure: findStructure(`element-${symbol}`), isGas: false };
  }
  return null;
}

function scatter(molecule: Structure, copies: number, reach: number): Structure {
  const atoms: Atom[] = [];
  const bonds: [number, number][] = [];
  for (let copy = 0; copy < copies; copy++) {
    const y = 1 - (2 * (copy + 0.5)) / copies;
    const around = copy * 2.39996;
    const distance = reach * Math.cbrt((((copy * 7) % copies) + 0.6) / copies);
    const flat = Math.sqrt(1 - y * y);
    const turn = new Quaternion().setFromEuler(new Euler(copy * 1.7, copy * 2.3, copy * 0.9));
    const start = atoms.length;
    for (const atom of molecule.atoms) {
      const place = new Vector3(...atom.position).applyQuaternion(turn);
      atoms.push({ symbol: atom.symbol, position: [place.x + Math.cos(around) * flat * distance, place.y + y * distance, place.z + Math.sin(around) * flat * distance] });
    }
    for (const [first, second] of molecule.bonds) {
      bonds.push([first + start, second + start]);
    }
  }
  return { atoms, bonds, cell: null };
}
