export type Position = [number, number, number];

export interface ChemicalElement {
  number: number;
  symbol: string;
  name: string;
  category: string;
  phase: string; 
  appearance: string | null;
  atomicMass: number;
  density: number | null; 
  melt: number | null; 
  boil: number | null;
  electronConfiguration: string; 
  fullConfiguration: string;
  electronegativity: number | null;
  covalentRadius: number; 
  shells: number[];
  summary: string;
  column: number;
  row: number; 
  color: string;
  source: string;
  reflectance: number[] | null; 
  crust: number | null; 
  heatConductivity: number | null;
  radioactive: boolean;
  year: number | null;
  discoverers: string | null;
}

export type LatticeType = 'fcc' | 'bcc' | 'hcp' | 'diamond';

export interface CrystalData {
  lattice: LatticeType;
  a: number;
  c: number; 
}

export interface Atom {
  symbol: string;
  position: Position;
}

export interface Structure {
  atoms: Atom[];
  bonds: [number, number][]; // two indexes into "atoms"
  cell: { center: Position; size: Position } | null;
}

export type RecipeKind = 'molecule' | 'crystal' | 'alloy';

export interface Recipe {
  elements: string[]; 
  name: string;
  formula: string;
  kind: RecipeKind;
  fact: string;
  structureId: string;
}

export type ColorMode = 'real' | 'density' | 'melt' | 'electronegativity' | 'crust' | 'state' | 'year';
export type OpenPaper = 'about' | 'legal' | 'lesson' | null;
export type SheetId = 'intro' | 'story' | 'touch' | 'heat' | 'crystal' | 'electrons' | 'nucleus' | 'light' | 'weight' | 'numbers' | 'combine';
