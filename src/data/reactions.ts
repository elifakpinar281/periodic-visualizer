import type { ChemicalElement } from '../types';
import { getLook } from './looks';

export type ReactionKind = 'dent' | 'chips' | 'sparks' | 'flame' | 'water' | 'discharge' | 'ripple' | 'vapour' | 'magnet' | 'decay';

export interface Reaction {
  kind: ReactionKind;
  color: string;
  action: string;
  text: string;
}

const water = (color: string, name: string, extra: string): Reaction => ({
  kind: 'water', color, action: 'Add a drop of water',
  text: `The metal reacts with the water and releases hydrogen. The hydrogen burns and the metal colours the flame ${name}. ${extra}`,
});
const flame = (color: string, text: string): Reaction => ({ kind: 'flame', color, action: 'Hold it in a flame', text });
const discharge = (color: string, name: string): Reaction => ({
  kind: 'discharge', color, action: 'Touch the tube',
  text: `The high voltage moves the electrons of the gas to higher energy levels. They emit ${name} light when they return to a lower level. The bright threads follow your cursor as in a plasma ball.`,
});
const magnet: Reaction = { kind: 'magnet', color: '#aab3bd', action: 'Move around it', text: 'Iron filings line up along the magnetic field. Iron, cobalt, nickel and gadolinium are the only elements that are strongly magnetic near room temperature.' };

const reactions: Record<string, Reaction | undefined> = {
  H: discharge('#ff5fa8', 'pink-red'), He: discharge('#ffb59e', 'pale peach'), N: discharge('#b06cff', 'violet'), O: discharge('#bfd0ff', 'pale blue-white'),
  Ne: discharge('#ff4a14', 'red-orange'), Ar: discharge('#a06bff', 'lilac'), Kr: discharge('#e3e8ff', 'whitish'), Xe: discharge('#7da6ff', 'blue'), Rn: discharge('#9fffc0', 'greenish'),
  F: { kind: 'vapour', color: '#e6e27a', action: 'Stir the gas', text: 'Glass can only hold fluorine when it is completely dry. Almost every other material reacts with fluorine immediately.' },
  Cl: { kind: 'vapour', color: '#c5dd4a', action: 'Stir the gas', text: 'Chlorine is named after its colour. The Greek word chloros means pale green.' },
  Li: water('#ff2440', 'crimson', 'Lithium reacts more slowly than the other metals of its group.'), Na: water('#ffa81f', 'bright yellow', 'The sodium melts into a ball and moves quickly over the surface.'),
  K: water('#c592ff', 'lilac', 'Potassium catches fire immediately.'), Rb: water('#ff4f8a', 'red-violet', 'Rubidium explodes when it touches water.'), Cs: water('#8f8dff', 'blue-violet', 'Caesium reacts so violently that even ice can start the reaction.'),
  Be: flame('#ffffff', 'Beryllium hardly changes in a flame because an oxide layer protects it. It does not colour the flame.'),
  Mg: flame('#f6faff', 'Magnesium burns with a white light that is bright enough to damage the eyes. Early photographers used it as a flash.'),
  Ca: flame('#ff7a33', 'The heat moves the outer electrons to higher energy levels. They emit orange-red light when they return.'), Sr: flame('#ff2d2d', 'Strontium colours a flame deep red. It is used for red fireworks and rescue flares.'), Ba: flame('#a5ff6b', 'Barium colours a flame apple green. It is used for green fireworks.'), Ra: flame('#ff2f55', 'Radium was named after the rays it emits. It also colours a flame carmine red.'),
  B: flame('#5bff73', 'Boron compounds colour a flame green. Chemists use this effect as a quick test.'), Cu: flame('#33e2a4', 'Copper colours the flame blue-green. The metal itself does not burn but starts to glow.'),
  Tl: flame('#3dff66', 'Thallium was discovered in 1861 through this bright green light. Its name comes from the Greek word for a green twig.'), In: flame('#6d78ff', 'Indium is named after this indigo-blue line.'),
  S: flame('#5877ff', 'Sulfur melts first and then burns with a small blue flame. It forms sulfur dioxide, which is a toxic gas with a sharp smell.'), P: flame('#fff1b8', 'Phosphorus burns with a very bright flame. The thick white smoke consists of phosphorus oxide.'), C: flame('#ff8a3d', 'Graphite glows in the flame but hardly burns. Without oxygen it stays solid at temperatures that melt every metal.'),
  Fe: magnet, Co: magnet, Ni: magnet, Gd: magnet,
  Ti: { kind: 'sparks', color: '#fff4e0', action: 'Grind it', text: 'Titanium produces bright white sparks. Scrap dealers can recognise the metal by them.' },
  Zr: { kind: 'sparks', color: '#fff1d0', action: 'Grind it', text: 'Fine pieces of zirconium burn in air. Old camera flash cubes were filled with this metal.' }, Hf: { kind: 'sparks', color: '#fff1d0', action: 'Grind it', text: 'Small hot particles of hafnium burn while they fly through the air.' },
  Ce: { kind: 'sparks', color: '#ffb45c', action: 'Scratch it', text: 'The small pieces that are scratched off catch fire in the air. The flint of a lighter works in the same way.' }, U: { kind: 'sparks', color: '#ffb45c', action: 'Scratch it', text: 'Small pieces of uranium burn in air. The white tracks show that uranium is also weakly radioactive.' },
  Ga: { kind: 'ripple', color: '#dfe3ea', action: 'Warm it with your cursor', text: 'Gallium melts at 29.8 °C, which is below body temperature. It slowly becomes solid again when you move the cursor away.' },
  Hg: { kind: 'ripple', color: '#e6e8ec', action: 'Tap the drop', text: 'Mercury forms a rounded drop because its atoms attract each other much more strongly than they attract the table.' },
  Br: { kind: 'vapour', color: '#a3340f', action: 'Stir the vapour', text: 'Bromine evaporates easily at room temperature. The brown gas is heavier than air and damages the lungs.' },
  I: { kind: 'vapour', color: '#8a3fd0', action: 'Warm it', text: 'Iodine forms a violet vapour well below its melting point. The vapour forms crystals again on a cold surface.' },
  As: { kind: 'vapour', color: '#c9c7bd', action: 'Heat it', text: 'Arsenic changes directly from a solid into a gas at normal pressure. The fumes smell of garlic and are very toxic.' },
};

export function getReaction(element: ChemicalElement): Reaction {
  const special = reactions[element.symbol];
  if (special) {
    return special;
  }
  if (getLook(element).holder === 'trace') {
    return { kind: 'decay', color: '#cfe7ff', action: 'Make one atom', text: 'A single atom appears and decays after a short time. The detector only registers the particles that are released.' };
  }
  if (element.radioactive && element.symbol !== 'Bi') {
    return { kind: 'decay', color: '#d5ecff', action: 'Bring a cloud chamber close', text: 'Each white track shows the decay of one atom. The released particle leaves a trail of tiny droplets in the cold vapour.' };
  }
  const isBrittle = ['Si', 'Ge', 'Se', 'Sb', 'Te', 'Bi', 'Mn', 'Cr', 'Ru', 'Os', 'Ir', 'W'].includes(element.symbol);
  if (isBrittle) {
    return { kind: 'chips', color: '#dfe2e6', action: 'Strike it', text: 'This element is brittle. Its atoms cannot slide past each other easily, so it breaks instead of bending.' };
  }
  const extra: Record<string, string | undefined> = {
    Au: 'Gold is the easiest metal to shape. One gram can be drawn into a wire that is more than two kilometres long.',
    Sn: 'Tin makes a crackling sound when it is bent because its crystals change their orientation.',
    Pb: 'Lead is so soft that it makes only a dull sound.',
    Al: 'A new oxide layer forms on the damaged surface in less than a second.',
    Pt: 'Platinum does not react with air even when it is red-hot.',
  };
  return { kind: 'dent', color: '#ffffff', action: 'Hit it with a hammer', text: `The metal is dented but does not break. Its atoms share their electrons, so whole layers can slide without separating. ${extra[element.symbol] ?? ''}`.trim() };
}
