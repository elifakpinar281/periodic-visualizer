import type { ChemicalElement } from '../types';

export type Form = 'nugget' | 'bead' | 'chunk' | 'cube' | 'cubes' | 'octahedra' | 'prisms' | 'plates' | 'bipyramids' | 'needles' | 'bar' | 'hopper' | 'dendrite';
export type Surface = 'etched' | 'cast' | 'fracture' | 'native' | 'cut' | 'porous' | 'glassy' | 'nodular' | 'flaky';
export type Holder = 'none' | 'ampoule' | 'gas' | 'liquid' | 'puddle' | 'trace';

export interface Look {
  form: Form;
  surface: Surface;
  holder: Holder;
  color: [number, number, number];
  isMeasured: boolean;
  isMetal: boolean;
  roughness: number;
  bump: number;
  tarnish: string;
  tarnishAmount: number;
  hasRainbow: boolean;
  sample: string;
}

const GREY: [number, number, number] = [0.62, 0.6, 0.57];

const base: Look = {
  form: 'chunk', surface: 'fracture', holder: 'none', color: GREY, isMeasured: false, isMetal: true, roughness: 1, bump: 0.7,
  tarnish: '#2b2723', tarnishAmount: 0.35, hasRainbow: false, sample: 'This is a broken piece of the pure metal.',
};

const overrides: Record<string, Partial<Look> | undefined> = {
  H: { holder: 'gas' }, He: { holder: 'gas' }, N: { holder: 'gas' }, O: { holder: 'gas' }, Ne: { holder: 'gas' }, Ar: { holder: 'gas' }, Kr: { holder: 'gas' }, Xe: { holder: 'gas' }, Rn: { holder: 'gas' },
  F: { holder: 'gas', color: [0.83, 0.82, 0.38] }, Cl: { holder: 'gas', color: [0.55, 0.72, 0.1] },
  Li: { form: 'cube', surface: 'cut', bump: 0.32, tarnish: '#33302f', tarnishAmount: 0.4, sample: 'This block was cut recently. Lithium is stored under oil because it turns black in air.' },
  Be: { form: 'chunk', surface: 'porous', bump: 0.35, roughness: 0.75, sample: 'This piece of beryllium was pressed from powder and then machined.' },
  B: { form: 'chunk', surface: 'glassy', isMetal: false, color: [0.018, 0.014, 0.012], roughness: 1.4, sample: 'This is a lump of black crystalline boron. It is almost as hard as diamond.' },
  C: { form: 'plates', surface: 'flaky', color: [0.13, 0.13, 0.135], roughness: 1, bump: 0.9, tarnishAmount: 0.5, tarnish: '#0a0a0b', sample: 'This is natural graphite. It consists of loose layers.' },
  Na: { form: 'cube', surface: 'cut', bump: 0.32, tarnish: '#8d8a84', tarnishAmount: 0.35, sample: 'This block was cut with a knife. The fresh surface still shines but the edges are already turning white.' },
  Mg: { form: 'dendrite', surface: 'etched', bump: 0.4, tarnishAmount: 0.15, sample: 'These crystals were grown from magnesium vapour.' },
  Al: { form: 'chunk', surface: 'etched', bump: 0.75, tarnishAmount: 0.12, sample: 'This piece was cast and then etched with acid. The acid makes the individual crystal grains visible.' },
  Si: { form: 'chunk', surface: 'glassy', bump: 1, roughness: 0.9, tarnishAmount: 0.05, sample: 'This is purified silicon. It breaks like glass.' },
  P: { form: 'chunk', surface: 'porous', isMetal: false, color: [0.23, 0.022, 0.018], roughness: 1.05, bump: 1, tarnishAmount: 0.5, tarnish: '#1a0403', sample: 'This is red phosphorus, which is safer to handle than the white form.' },
  S: { form: 'bipyramids', surface: 'glassy', isMetal: false, color: [0.87, 0.66, 0.02], roughness: 1.3, bump: 0.5, tarnishAmount: 0.08, tarnish: '#8f6a10', sample: 'These are natural sulfur crystals. They grow around volcanic vents.' },
  K: { form: 'cube', surface: 'cut', holder: 'ampoule', bump: 0.32, tarnish: '#77709a', tarnishAmount: 0.4, sample: 'The potassium is sealed in glass because it reacts quickly with air.' },
  Ca: { form: 'dendrite', surface: 'cast', tarnish: '#c9c2b2', tarnishAmount: 0.3, sample: 'These crystals were grown from calcium vapour.' },
  Ti: { form: 'bar', surface: 'etched', bump: 0.55, sample: 'This bar consists of titanium crystals that were grown on a hot wire.' },
  V: { form: 'dendrite', surface: 'etched', sample: 'These vanadium crystals were grown by electrolysis.' },
  Cr: { form: 'octahedra', surface: 'etched', bump: 0.3, roughness: 0.6, tarnishAmount: 0.1, sample: 'This is a group of chromium crystals. They are extremely hard and shine like a mirror.' },
  Mn: { form: 'chunk', surface: 'nodular', bump: 0.8, tarnish: '#3a2418', tarnishAmount: 0.6, sample: 'These manganese flakes were produced by electrolysis. A brown oxide layer covers them.' },
  Fe: { form: 'nugget', surface: 'cast', bump: 0.9, roughness: 1.1, tarnish: '#5a2410', tarnishAmount: 0.55, sample: 'This is a cast piece of iron. Rust has started to form in the hollows.' },
  Co: { form: 'nugget', surface: 'nodular', sample: 'This cobalt was deposited by electrolysis, which gives it a rounded surface.' },
  Ni: { form: 'nugget', surface: 'nodular', bump: 1, tarnishAmount: 0.3, sample: 'This nickel was deposited by electrolysis, which gives it a rounded surface.' },
  Cu: { form: 'nugget', surface: 'native', bump: 0.95, tarnish: '#1e4a3c', tarnishAmount: 0.5, sample: 'This is a natural copper nugget. A green patina has formed in the hollows.' },
  Zn: { form: 'chunk', surface: 'etched', bump: 1, sample: 'This is a broken piece of zinc. Its large crystals are clearly visible.' },
  Ga: { form: 'bead', surface: 'etched', bump: 0.35, roughness: 0.5, tarnishAmount: 0.05, color: [0.79, 0.8, 0.82], sample: 'This is a solid drop of gallium. The heat of a hand is enough to melt it.' },
  Ge: { form: 'chunk', surface: 'glassy', bump: 0.9, roughness: 1, tarnishAmount: 0.08, sample: 'This is a piece of a purified germanium ingot. It breaks like glass.' },
  As: { form: 'plates', surface: 'flaky', color: [0.31, 0.31, 0.31], tarnishAmount: 0.6, tarnish: '#15140f', sample: 'This is grey arsenic. Its surface becomes dull and black in air.' },
  Se: { form: 'nugget', surface: 'glassy', color: [0.09, 0.085, 0.09], roughness: 1.4, sample: 'This is black selenium. It has a glassy surface.' },
  Br: { holder: 'liquid', color: [0.23, 0.014, 0.003], isMetal: false, sample: 'This is liquid bromine with its brown vapour above it. It is sealed in glass.' },
  Rb: { form: 'bead', surface: 'cast', holder: 'ampoule', sample: 'The rubidium is sealed in glass because it can catch fire in air.' },
  Sr: { form: 'dendrite', surface: 'cast', tarnish: '#b5a68a', tarnishAmount: 0.45, sample: 'These strontium crystals are covered by a yellowish oxide layer.' },
  Y: { form: 'dendrite', surface: 'etched', sample: 'These crystals were grown from yttrium vapour.' },
  Zr: { form: 'bar', surface: 'etched', bump: 0.5, sample: 'This bar consists of zirconium crystals that were grown on a hot wire.' },
  Nb: { form: 'cubes', surface: 'etched', bump: 0.3, roughness: 0.6, hasRainbow: true, sample: 'These niobium crystals are covered by a thin oxide layer. The thickness of this layer determines the colours.' },
  Mo: { form: 'bead', surface: 'etched', bump: 0.6, sample: 'This molybdenum was melted in an electric arc. It formed large crystal grains when it cooled.' },
  Tc: { form: 'chunk', surface: 'cast', sample: 'This is an artistic impression. Real samples are thin films of this radioactive metal.' },
  Ru: { form: 'bead', surface: 'etched', color: [0.62, 0.6, 0.58], bump: 0.6, sample: 'This ruthenium was melted with an electron beam and then solidified.' },
  Rh: { form: 'bead', surface: 'etched', bump: 0.55, roughness: 0.75, sample: 'This rhodium was melted in an electric arc and then solidified.' },
  Pd: { form: 'nugget', surface: 'cast', sample: 'This piece of palladium was melted and then solidified.' },
  Ag: { form: 'dendrite', surface: 'cast', bump: 0.35, roughness: 0.6, tarnish: '#4a4034', tarnishAmount: 0.35, sample: 'These silver crystals were grown by electrolysis.' },
  Cd: { form: 'nugget', surface: 'cast', color: [0.72, 0.73, 0.74], sample: 'This is a cast piece of cadmium.' },
  In: { form: 'nugget', surface: 'cut', bump: 0.4, roughness: 0.8, tarnishAmount: 0.1, sample: 'This is a piece of indium. It is so soft that a fingernail leaves a mark in it.' },
  Sn: { form: 'nugget', surface: 'cast', color: [0.72, 0.7, 0.66], roughness: 0.8, sample: 'This is a cast piece of tin.' },
  Sb: { form: 'plates', surface: 'fracture', color: [0.67, 0.68, 0.71], bump: 0.6, roughness: 0.6, sample: 'These are broken antimony crystals. Their faces shine like mirrors.' },
  Te: { form: 'needles', surface: 'fracture', bump: 0.4, roughness: 0.6, sample: 'These are long silvery tellurium crystals. They break easily.' },
  I: { form: 'plates', surface: 'flaky', color: [0.075, 0.06, 0.09], bump: 0.5, roughness: 0.75, tarnish: '#120718', sample: 'These dark iodine crystals slowly turn into a violet gas.' },
  Cs: { form: 'bead', surface: 'cast', holder: 'ampoule', bump: 0.3, roughness: 0.6, tarnishAmount: 0.1, sample: 'This is golden caesium. It is sealed in glass because it reacts violently with air and water.' },
  Ba: { form: 'chunk', surface: 'cut', tarnish: '#a39a86', tarnishAmount: 0.55, sample: 'This piece of barium was cut with a knife. A pale oxide layer covers it.' },
  Eu: { form: 'dendrite', surface: 'cast', color: [0.58, 0.53, 0.42], tarnish: '#a7965a', tarnishAmount: 0.7, sample: 'These are europium crystals. Europium tarnishes faster than any other lanthanide.' },
  Hf: { form: 'bar', surface: 'etched', color: [0.53, 0.5, 0.46], bump: 0.5, sample: 'This bar consists of hafnium crystals that were grown on a hot wire.' },
  Ta: { form: 'cubes', surface: 'etched', color: [0.48, 0.45, 0.42], bump: 0.35, sample: 'This is a group of tantalum crystals.' },
  W: { form: 'octahedra', surface: 'etched', bump: 0.35, hasRainbow: true, sample: 'These tungsten crystals are covered by a thin oxide layer that shimmers in different colours.' },
  Re: { form: 'bead', surface: 'etched', color: [0.55, 0.53, 0.5], bump: 0.6, sample: 'This rhenium was melted in an electric arc. It formed crystal grains when it cooled.' },
  Os: { form: 'octahedra', surface: 'etched', color: [0.45, 0.52, 0.62], bump: 0.35, roughness: 0.7, tarnishAmount: 0.1, sample: 'These blue-grey osmium crystals were grown from vapour.' },
  Ir: { form: 'bead', surface: 'etched', color: [0.74, 0.72, 0.68], bump: 0.6, roughness: 0.8, sample: 'This iridium was melted in an electric arc and then solidified.' },
  Pt: { form: 'nugget', surface: 'native', bump: 0.8, tarnishAmount: 0.45, sample: 'This is a natural platinum nugget from a river.' },
  Au: { form: 'nugget', surface: 'native', bump: 0.85, roughness: 0.75, tarnish: '#3b2410', tarnishAmount: 0.5, sample: 'This is a natural gold nugget. The movement of a river has rounded its shape.' },
  Hg: { holder: 'puddle', roughness: 0.15, tarnishAmount: 0, sample: 'This is a drop of mercury.' },
  Tl: { form: 'chunk', surface: 'cut', color: [0.5, 0.49, 0.47], tarnishAmount: 0.7, sample: 'This is a piece of thallium. A dark oxide layer covers the soft metal.' },
  Pb: { form: 'cube', surface: 'cast', bump: 0.6, roughness: 1.1, tarnish: '#3c4048', tarnishAmount: 0.7, sample: 'This is a cast block of lead. Its surface has become dull and blue-grey in air.' },
  Bi: { form: 'hopper', surface: 'cut', bump: 0.08, roughness: 0.5, tarnishAmount: 0, hasRainbow: true, sample: 'These bismuth crystals grew faster at their edges than in the middle, which created the steps. The colours come from a thin oxide layer.' },
  U: { form: 'chunk', surface: 'cast', color: [0.42, 0.39, 0.35], tarnish: '#1b1512', tarnishAmount: 0.8, sample: 'This is a piece of uranium. A black oxide layer covers the heavy metal.' },
  Th: { form: 'chunk', surface: 'cast', tarnishAmount: 0.6, sample: 'This is a piece of thorium. Its surface has started to turn black.' },
  Pu: { form: 'nugget', surface: 'cast', color: [0.5, 0.47, 0.42], tarnish: '#57501f', tarnishAmount: 0.7, sample: 'This is an artistic impression of plutonium with its olive-coloured oxide.' },
};

const DEFAULT_FORMS: Form[] = ['chunk', 'nugget', 'dendrite'];
const DEFAULT_SURFACES: Surface[] = ['fracture', 'cast', 'etched'];

export function getLook(element: ChemicalElement): Look {
  const { symbol, number, reflectance } = element;
  if (number >= 100 || symbol === 'At' || symbol === 'Fr') {
    return { ...base, holder: 'trace', sample: 'There is no sample to show here. This element has only been observed as very small numbers of atoms.' };
  }
  const variant = number % 3;
  const look: Look = { ...base, form: DEFAULT_FORMS[variant], surface: DEFAULT_SURFACES[variant] };
  if (element.category === 'lanthanide') {
    look.color = [0.62, 0.59, 0.54];
    look.sample = 'This is a piece of the pure metal. Its surface slowly becomes dull in air.';
  }
  if (overrides[symbol]?.holder === 'gas') {
    look.sample = 'The gas is sealed in a glass tube with an electrode at each end.';
  }
  if (element.category === 'actinide' || ['Po', 'Ra'].includes(symbol)) {
    look.sample = 'This is an artistic impression. Real samples are very small and dangerously radioactive.';
  }
  if (reflectance) {
    look.color = [reflectance[0], reflectance[1], reflectance[2]];
    look.isMeasured = true;
  }
  return { ...look, ...overrides[symbol] };
}
