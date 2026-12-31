import { elements } from './elements';

export interface LessonGroup {
  name: string;
  text: string;
  symbols: string[];
}

function byCategory(category: string): string[] {
  return elements.filter((element) => element.category === category).map((element) => element.symbol);
}

function byRow(row: number): string[] {
  return elements.filter((element) => (element.row > 7 ? element.row - 3 : element.row) === row).map((element) => element.symbol);
}

const rowTexts = [
  'The first shell has space for only two electrons. The first row therefore contains only two elements.',
  'The second shell is filled with eight electrons from lithium to neon.',
  'Eight electrons are added to the third shell from sodium to argon.',
  'An inner shell is filled in this row as well. This creates the middle block with ten metals.',
  'This row repeats the pattern of row 4 and also contains 18 elements.',
  'An even deeper shell is filled in this row. The additional elements are shown in the first row at the bottom.',
  'All elements in the last row are radioactive. The row was completed in 2010 with the discovery of tennessine.',
];

export const rows: LessonGroup[] = rowTexts.map((text, index) => ({ name: `Row ${index + 1}`, text, symbols: byRow(index + 1) }));

export const families: LessonGroup[] = [
  { name: 'Alkali metals', symbols: byCategory('alkali metal'), text: 'Alkali metals have one outer electron and lose it easily. They are soft and light and react strongly with water.' },
  { name: 'Alkaline earth metals', symbols: byCategory('alkaline earth metal'), text: 'Alkaline earth metals have two outer electrons. They are less reactive than the alkali metals but they are never found as pure metals in nature.' },
  { name: 'Transition metals', symbols: byCategory('transition metal'), text: 'The transition metals include iron, copper and gold. Their inner electrons can make them hard or magnetic. They also give many of their compounds bright colours.' },
  { name: 'Halogens', symbols: ['F', 'Cl', 'Br', 'I', 'At', 'Ts'], text: 'Halogens need one more electron to fill their outer shell. This makes them very reactive. They form salts with metals.' },
  { name: 'Noble gases', symbols: byCategory('noble gas'), text: 'The outer shell of the noble gases is full. They therefore react with almost no other element.' },
  { name: 'Lanthanides', symbols: byCategory('lanthanide'), text: 'The lanthanides are so similar that chemists needed more than a century to separate them all. They are used in strong magnets and in screens.' },
  { name: 'Actinides', symbols: byCategory('actinide'), text: 'All actinides are radioactive. Uranium is the heaviest element that is found in nature in large amounts.' },
];

export const surprises: LessonGroup[] = [
  { name: 'The empty places', symbols: ['Sc', 'Ga', 'Ge'], text: 'Dmitri Mendeleev published his table in 1869 and left gaps for unknown elements. He later predicted their properties. Gallium, scandium and germanium were discovered by 1886 and matched his predictions closely.' },
  { name: 'The wrong order', symbols: ['Ar', 'K', 'Co', 'Ni', 'Te', 'I'], text: 'These pairs would have to swap places if the elements were ordered by weight. In 1913 Henry Moseley used X-rays to show that the charge of the nucleus determines the order.' },
  { name: 'Made by people', symbols: elements.filter((element) => element.number > 92 || element.symbol === 'Tc').map((element) => element.symbol), text: 'Technetium and nearly all elements after uranium were first produced artificially. Small traces of some of them also exist in nature.' },
  { name: 'What you are made of', symbols: ['O', 'C', 'H', 'N', 'Ca', 'P'], text: 'Six elements make up almost 99% of your body.' },
];
