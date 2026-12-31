import type { Atom, CrystalData, LatticeType, Position, Structure } from '../types';

interface Lattice {
  atomsInCell: Position[];
  repeat: Position; 
}

const lattices: Record<LatticeType, Lattice> = {
  fcc: {
    atomsInCell: [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]],
    repeat: [2, 2, 2],
  },
  bcc: {
    atomsInCell: [[0, 0, 0], [0.5, 0.5, 0.5]],
    repeat: [3, 3, 3],
  },
  hcp: {
    atomsInCell: [[0, 0, 0], [0.5, 0, 0.5], [0.5, 0.5, 5 / 6], [0, 0.5, 1 / 3]],
    repeat: [3, 2, 2],
  },
  diamond: {
    atomsInCell: [
      [0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5],
      [0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75],
    ],
    repeat: [2, 2, 2],
  },
};

function getCellSize({ lattice, a, c }: CrystalData): Position {
  if (lattice === 'hcp') {
    return [a, c, a * Math.sqrt(3)];
  }
  return [a, a, a];
}

function getDistance(first: Position, second: Position): number {
  return Math.hypot(first[0] - second[0], first[1] - second[1], first[2] - second[2]);
}

function findBonds(atoms: Atom[], maxDistance: number): [number, number][] {
  const bonds: [number, number][] = [];
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      if (getDistance(atoms[i].position, atoms[j].position) < maxDistance) {
        bonds.push([i, j]);
      }
    }
  }
  return bonds;
}

export function createCrystal(symbol: string, crystal: CrystalData): Structure {
  const { atomsInCell, repeat } = lattices[crystal.lattice];
  const cellSize = getCellSize(crystal);
  const atoms: Atom[] = [];

  for (let cellX = 0; cellX <= repeat[0]; cellX++) {
    for (let cellY = 0; cellY <= repeat[1]; cellY++) {
      for (let cellZ = 0; cellZ <= repeat[2]; cellZ++) {
        for (const [atomX, atomY, atomZ] of atomsInCell) {
          const x = cellX + atomX;
          const y = cellY + atomY;
          const z = cellZ + atomZ;
          if (x <= repeat[0] && y <= repeat[1] && z <= repeat[2]) {
            atoms.push({
              symbol,
              position: [
                (x - repeat[0] / 2) * cellSize[0],
                (y - repeat[1] / 2) * cellSize[1],
                (z - repeat[2] / 2) * cellSize[2],
              ],
            });
          }
        }
      }
    }
  }

  const bonds = crystal.lattice === 'diamond' ? findBonds(atoms, crystal.a * 0.45) : [];
  const center: Position = [
    (0.5 - repeat[0] / 2) * cellSize[0],
    (0.5 - repeat[1] / 2) * cellSize[1],
    (repeat[2] / 2 - 0.5) * cellSize[2],
  ];
  return { atoms, bonds, cell: { center, size: cellSize } };
}
