import type { ChemicalElement } from '../types';
import { formatCelsius, formatNumber } from '../ui/format';
import { getDetails } from './details';
import { elements } from './elements';

export interface Property {
  name: string;
  isLog: boolean; 
  getValue: (element: ChemicalElement) => number | null;
  format: (value: number) => string;
  text: string;
}

const small = (value: number, unit: string) => `${value >= 0.0001 ? formatNumber(value) : value.toExponential(1).replace('e-', ' × 10⁻').replace(/⁻(\d+)/, (_all, digits: string) => `⁻${[...digits].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('')}`)} ${unit}`;
const measured = (element: ChemicalElement, value: number | null) => (element.number <= 99 ? value : null);

export const properties: Property[] = [
  { name: 'Atomic mass', isLog: false, getValue: (e) => e.atomicMass, format: (v) => `${formatNumber(v, 5)} u`, text: 'One u is one twelfth of the mass of a carbon-12 atom. The value is an average over the natural isotopes and is therefore rarely a whole number.' },
  { name: 'Atomic radius', isLog: false, getValue: (e) => getDetails(e.symbol).radius, format: (v) => `${formatNumber(v)} pm`, text: 'A picometre is a trillionth of a metre. The peaks in the chart are the alkali metals because each of them starts a new shell. The radius decreases along a row because the growing nuclear charge attracts the electrons more strongly.' },
  { name: 'Density', isLog: false, getValue: (e) => measured(e, e.density), format: (v) => `${formatNumber(v)} g/cm³`, text: 'The density depends on the mass of the atoms and on how closely they are packed. The elements around osmium have the highest density because their atoms are heavy and strongly bonded.' },
  { name: 'Melting point', isLog: false, getValue: (e) => measured(e, e.melt), format: formatCelsius, text: 'The melting point shows how strongly the atoms are bonded to each other. Metals in the middle of the table use many electrons per atom for bonding and therefore have high melting points.' },
  { name: 'Boiling point', isLog: false, getValue: (e) => measured(e, e.boil), format: formatCelsius, text: 'The atoms have to separate completely when a substance boils. The boiling point is therefore usually much higher than the melting point. Helium boils at only 4 degrees above absolute zero.' },
  { name: 'Electronegativity', isLog: false, getValue: (e) => e.electronegativity, format: (v) => formatNumber(v), text: 'Electronegativity describes how strongly an atom attracts shared electrons. The scale was introduced by Linus Pauling. Atoms with a large difference form salts while atoms with a small difference share their electrons.' },
  { name: 'First ionisation energy', isLog: false, getValue: (e) => getDetails(e.symbol).ionisation[0] ?? null, format: (v) => `${formatNumber(v)} eV`, text: 'This is the energy that is needed to remove one electron from an atom. The noble gases have the highest values and the alkali metals have the lowest values.' },
  { name: 'Electron affinity', isLog: false, getValue: (e) => getDetails(e.symbol).affinity, format: (v) => `${formatNumber(v)} eV`, text: 'This is the energy that is released when an atom gains an extra electron. Chlorine has the highest value. A negative value means that the atom does not hold the extra electron.' },
  { name: 'Heat conductivity', isLog: true, getValue: (e) => measured(e, e.heatConductivity), format: (v) => `${small(v, 'W/(m K)')}`, text: 'Free electrons transport both heat and electric current. Good electrical conductors therefore usually conduct heat well. Each step up in the chart stands for a value that is ten times higher.' },
  { name: 'Specific heat', isLog: false, getValue: (e) => getDetails(e.symbol).specificHeat, format: (v) => `${formatNumber(v)} J/(g K)`, text: 'This is the energy that is needed to heat one gram by one degree. Water needs 4.18 joules. Light elements usually have higher values because one gram contains more atoms.' },
  { name: 'In the Earth’s crust', isLog: true, getValue: (e) => (e.crust && e.crust > 0 ? e.crust : null), format: (v) => small(v, 'mg/kg'), text: 'Elements with an even atomic number are usually more common than their neighbours because their nuclei are more stable. Gold and platinum are rare in the crust because most of them sank into the core of the Earth. Each step up in the chart stands for a value that is ten times higher.' },
  { name: 'In sea water', isLog: true, getValue: (e) => getDetails(e.symbol).sea || null, format: (v) => small(v, 'mg/l'), text: 'Rivers have carried weathered rock into the sea for billions of years. Elements that dissolve well stay in the water while the others sink into the mud. Each step up in the chart stands for a value that is ten times higher.' },
];

export function getRank(property: Property, element: ChemicalElement): string | null {
  const own = property.getValue(element);
  if (own === null) {
    return null;
  }
  let place = 1;
  let count = 0;
  for (const other of elements) {
    const value = property.getValue(other);
    if (value !== null) {
      count += 1;
      place += value > own ? 1 : 0;
    }
  }
  if (place === count) {
    return `has the lowest value of ${count} elements`;
  }
  return place === 1 ? `has the highest value of ${count} elements` : `has the ${addEnding(place)} highest value of ${count} elements`;
}

function addEnding(value: number): string {
  const lastTwo = value % 100;
  const last = value % 10;
  if (lastTwo >= 11 && lastTwo <= 13) {
    return `${value}th`;
  }
  return `${value}${last === 1 ? 'st' : last === 2 ? 'nd' : last === 3 ? 'rd' : 'th'}`;
}
