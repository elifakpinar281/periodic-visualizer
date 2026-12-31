import type { Recipe } from '../types';

export const recipes: Recipe[] = [
  { elements: ['H', 'O'], name: 'Water', formula: 'H₂O', kind: 'molecule', structureId: 'water', fact: 'A water molecule is bent and one of its sides is slightly negative. This is why water dissolves so many substances.' },
  { elements: ['H', 'O'], name: 'Hydrogen peroxide', formula: 'H₂O₂', kind: 'molecule', structureId: 'hydrogen-peroxide', fact: 'Hydrogen peroxide contains one more oxygen atom than water. It is used as a bleach.' },
  { elements: ['C', 'O'], name: 'Carbon dioxide', formula: 'CO₂', kind: 'molecule', structureId: 'carbon-dioxide', fact: 'Humans and animals breathe out carbon dioxide. Plants need it for photosynthesis.' },
  { elements: ['C', 'O'], name: 'Carbon monoxide', formula: 'CO', kind: 'molecule', structureId: 'carbon-monoxide', fact: 'Carbon monoxide forms when carbon burns with too little oxygen. It is toxic and has no smell.' },
  { elements: ['C', 'H'], name: 'Methane', formula: 'CH₄', kind: 'molecule', structureId: 'methane', fact: 'Methane is the main component of natural gas. Its four hydrogen atoms form a tetrahedron.' },
  { elements: ['C', 'H'], name: 'Ethene', formula: 'C₂H₄', kind: 'molecule', structureId: 'ethene', fact: 'Ethene makes fruit ripen. It is also the starting material for the plastic polyethylene.' },
  { elements: ['C', 'H'], name: 'Benzene', formula: 'C₆H₆', kind: 'molecule', structureId: 'benzene', fact: 'Benzene is a flat ring of six carbon atoms. Some of the electrons are shared by the whole ring.' },
  { elements: ['H', 'N'], name: 'Ammonia', formula: 'NH₃', kind: 'molecule', structureId: 'ammonia', fact: 'Most ammonia is used to make fertiliser.' },
  { elements: ['H', 'Cl'], name: 'Hydrogen chloride', formula: 'HCl', kind: 'molecule', structureId: 'hydrogen-chloride', fact: 'Hydrogen chloride forms hydrochloric acid when it dissolves in water. This acid is also found in the stomach.' },
  { elements: ['H', 'F'], name: 'Hydrogen fluoride', formula: 'HF', kind: 'molecule', structureId: 'hydrogen-fluoride', fact: 'A solution of hydrogen fluoride in water can dissolve glass.' },
  { elements: ['H', 'S'], name: 'Hydrogen sulfide', formula: 'H₂S', kind: 'molecule', structureId: 'hydrogen-sulfide', fact: 'Hydrogen sulfide smells of rotten eggs. Its molecule is bent in the same way as a water molecule.' },
  { elements: ['S', 'O'], name: 'Sulfur dioxide', formula: 'SO₂', kind: 'molecule', structureId: 'sulfur-dioxide', fact: 'Volcanoes release sulfur dioxide. It is also used to preserve dried fruit.' },
  { elements: ['N', 'O'], name: 'Nitrogen dioxide', formula: 'NO₂', kind: 'molecule', structureId: 'nitrogen-dioxide', fact: 'Nitrogen dioxide is a red-brown gas. It gives smog its colour.' },
  { elements: ['N', 'O'], name: 'Nitrous oxide', formula: 'N₂O', kind: 'molecule', structureId: 'nitrous-oxide', fact: 'Nitrous oxide is also called laughing gas. Dentists use it to relieve pain.' },
  { elements: ['C', 'F'], name: 'Carbon tetrafluoride', formula: 'CF₄', kind: 'molecule', structureId: 'carbon-tetrafluoride', fact: 'Carbon tetrafluoride is very stable. It is also a strong greenhouse gas.' },
  { elements: ['C', 'H', 'O'], name: 'Ethanol', formula: 'C₂H₅OH', kind: 'molecule', structureId: 'ethanol', fact: 'Ethanol is the alcohol in drinks and hand sanitiser.' },
  { elements: ['C', 'H', 'O'], name: 'Acetic acid', formula: 'CH₃COOH', kind: 'molecule', structureId: 'acetic-acid', fact: 'Acetic acid gives vinegar its taste and smell.' },

  { elements: ['Na', 'Cl'], name: 'Table salt', formula: 'NaCl', kind: 'crystal', structureId: 'table-salt', fact: 'A reactive metal and a toxic gas form table salt, which is safe to eat.' },
  { elements: ['K', 'Cl'], name: 'Potassium chloride', formula: 'KCl', kind: 'crystal', structureId: 'potassium-chloride', fact: 'Potassium chloride is used as a fertiliser. It also replaces part of the sodium chloride in low-sodium salt.' },
  { elements: ['Mg', 'O'], name: 'Magnesium oxide', formula: 'MgO', kind: 'crystal', structureId: 'magnesium-oxide', fact: 'Magnesium oxide is the white powder that remains when magnesium burns.' },
  { elements: ['Ca', 'O'], name: 'Quicklime', formula: 'CaO', kind: 'crystal', structureId: 'calcium-oxide', fact: 'Quicklime glows brightly when it is very hot. Theatres once used this light on stage, which is the origin of the word limelight.' },
  { elements: ['Pb', 'S'], name: 'Galena', formula: 'PbS', kind: 'crystal', structureId: 'galena', fact: 'Galena is the most important lead ore. It was also used in early crystal radios.' },
  { elements: ['Ca', 'F'], name: 'Fluorite', formula: 'CaF₂', kind: 'crystal', structureId: 'fluorite', fact: 'Some pieces of fluorite glow under ultraviolet light. The word fluorescence comes from the name of this mineral.' },
  { elements: ['Zn', 'S'], name: 'Zinc sulfide', formula: 'ZnS', kind: 'crystal', structureId: 'zinc-sulfide', fact: 'Zinc sulfide glows in the dark when small amounts of other elements are added.' },
  { elements: ['Ga', 'As'], name: 'Gallium arsenide', formula: 'GaAs', kind: 'crystal', structureId: 'gallium-arsenide', fact: 'Gallium arsenide is a semiconductor. It is used in the solar cells of satellites.' },
  { elements: ['Ga', 'N'], name: 'Gallium nitride', formula: 'GaN', kind: 'crystal', structureId: 'gallium-nitride', fact: 'Gallium nitride is used in blue and white LEDs. It also makes small phone chargers possible.' },
  { elements: ['Si', 'C'], name: 'Silicon carbide', formula: 'SiC', kind: 'crystal', structureId: 'silicon-carbide', fact: 'Silicon carbide is almost as hard as diamond. Its atoms are arranged in a similar pattern.' },
  { elements: ['Si', 'O'], name: 'Quartz', formula: 'SiO₂', kind: 'crystal', structureId: 'quartz', fact: 'Most sand consists of quartz. A vibrating quartz crystal keeps the time in many watches.' },
  { elements: ['Zn', 'O'], name: 'Zinc oxide', formula: 'ZnO', kind: 'crystal', structureId: 'zinc-oxide', fact: 'Zinc oxide is the white pigment in mineral sunscreen.' },
  { elements: ['Fe', 'O'], name: 'Hematite', formula: 'Fe₂O₃', kind: 'crystal', structureId: 'rust', fact: 'Hematite is an important iron ore. Rust consists mostly of iron oxide with bound water.' },
  { elements: ['Al', 'O'], name: 'Corundum', formula: 'Al₂O₃', kind: 'crystal', structureId: 'corundum', fact: 'Corundum is colourless when it is pure. A small amount of chromium turns it into a red ruby. Iron and titanium turn it into a blue sapphire.' },
  { elements: ['Ti', 'O'], name: 'Rutile', formula: 'TiO₂', kind: 'crystal', structureId: 'rutile', fact: 'Titanium dioxide is the most widely used white pigment. It is found in paint and paper.' },
  { elements: ['Fe', 'S'], name: 'Pyrite', formula: 'FeS₂', kind: 'crystal', structureId: 'pyrite', fact: 'Pyrite is also called fool’s gold because many miners mistook it for gold.' },

  { elements: ['Cu', 'Zn'], name: 'Brass', formula: 'about 70% Cu and 30% Zn', kind: 'alloy', structureId: 'brass', fact: 'Zinc atoms replace some of the copper atoms in the crystal. Brass is used for trumpets and door handles.' },
  { elements: ['Cu', 'Sn'], name: 'Bronze', formula: 'about 90% Cu and 10% Sn by mass', kind: 'alloy', structureId: 'bronze', fact: 'Bronze is harder than pure copper. The Bronze Age is named after this alloy.' },
  { elements: ['Cu', 'Ni'], name: 'Cupronickel', formula: '75% Cu and 25% Ni', kind: 'alloy', structureId: 'cupronickel', fact: 'Cupronickel has a silver colour although it consists mostly of copper. Many coins are made of it.' },
  { elements: ['Fe', 'C'], name: 'Steel', formula: 'Fe with up to 2% C', kind: 'alloy', structureId: 'steel', fact: 'Small carbon atoms sit in the gaps between the iron atoms. They make it harder for the iron layers to slide.' },
  { elements: ['Fe', 'Cr', 'Ni'], name: 'Stainless steel', formula: 'about 18% Cr and 8% Ni', kind: 'alloy', structureId: 'stainless-steel', fact: 'Chromium forms a thin invisible oxide layer on the surface. This layer prevents rust.' },
  { elements: ['Au', 'Cu'], name: 'Rose gold', formula: '75% Au and 25% Cu by mass', kind: 'alloy', structureId: 'rose-gold', fact: 'The copper gives this alloy its pink colour. This mixture has 18 carats.' },
  { elements: ['Ag', 'Cu'], name: 'Sterling silver', formula: '92.5% Ag and 7.5% Cu', kind: 'alloy', structureId: 'sterling-silver', fact: 'Pure silver is too soft for cutlery. Copper is added to make it harder.' },
  { elements: ['Ag', 'Au'], name: 'Electrum', formula: 'Au and Ag in varying amounts', kind: 'alloy', structureId: 'electrum', fact: 'Electrum occurs in nature. Some of the first coins were made of it.' },
  { elements: ['Ni', 'Ti'], name: 'Nitinol', formula: 'NiTi', kind: 'alloy', structureId: 'nitinol', fact: 'Nitinol can be bent and returns to its original shape when it is heated.' },
];

export function findRecipes(symbols: string[]): Recipe[] {
  const result: Recipe[] = [];
  for (const recipe of recipes) {
    const hasSameLength = recipe.elements.length === symbols.length;
    if (hasSameLength && recipe.elements.every((symbol) => symbols.includes(symbol))) {
      result.push(recipe);
    }
  }
  return result;
}

export function findPartners(mix: string[]): Set<string> {
  const partners = new Set<string>();
  for (const recipe of recipes) {
    if (mix.every((symbol) => recipe.elements.includes(symbol))) {
      for (const symbol of recipe.elements) {
        partners.add(symbol);
      }
    }
  }
  return partners;
}
