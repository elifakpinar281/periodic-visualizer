import { useState } from 'react';
import type { PointerEvent } from 'react';
import { background } from '../data/background';
import { findCrystal } from '../data/crystals';
import { getLook } from '../data/looks';
import { getDetails, findIsotope } from '../data/details';
import { getReaction } from '../data/reactions';
import { getRank, properties } from '../data/properties';
import { recipes } from '../data/recipes';
import { shellColors } from '../data/shellColors';
import { spectra } from '../data/spectra';
import { stories } from '../data/stories';
import { getElementStructure } from '../data/structures';
import { elements, findElement } from '../data/elements';
import { getState } from '../scene/heat';
import { formatDuration, getDecay } from '../science/decay';
import { getWaveHue } from '../science/light';
import { useAppStore } from '../store';
import type { ChemicalElement, LatticeType, RecipeKind } from '../types';
import { Bars } from './Bars';
import { formatCelsius, formatNumber, joinWords } from './format';
import { HalfLife } from './HalfLife';

interface Props {
  element: ChemicalElement;
}

export function IntroSheet({ element }: Props) {
  const look = getLook(element);
  const [use] = stories[element.symbol];
  return (
    <>
      <header className="title">
        <span className="number">{element.number}</span>
        <span className="symbol">{element.symbol}</span>
      </header>
      <h1>{element.name}</h1>
      <p>{use}</p>
      <p>
        {look.sample}
        {look.isMeasured && !look.hasRainbow && ' The colour of the metal is calculated from the light that a real sample reflects at each wavelength.'}
      </p>
      <p className="small">{getPlace(element)}</p>
    </>
  );
}

function getPlace(element: ChemicalElement): string {
  let kind = element.category;
  let verb = 'is';
  if (kind.startsWith('unknown, probably ')) {
    kind = kind.replace('unknown, probably ', '');
    verb = 'is probably';
  } else if (kind.startsWith('unknown, predicted to be ')) {
    kind = kind.replace('unknown, predicted to be ', '');
    verb = 'is predicted to be';
  }
  const article = kind.startsWith('a') ? 'an' : 'a';
  const start = `${element.name} ${verb} ${article} ${kind}`;
  if (element.row > 7) {
    return `${start} in period ${element.row - 3}.`; 
  }
  return `${start} in group ${element.column} and period ${element.row}.`;
}

export function StorySheet({ element }: Props) {
  const [name, origin, nature] = background[element.symbol];
  return (
    <>
      <h3>Discovery and name</h3>
      <p>{name}</p>
      <h3>Where it comes from</h3>
      <p>{origin}</p>
      <h3>In nature and in us</h3>
      <p>{nature}</p>
    </>
  );
}

export function TouchSheet({ element }: Props) {
  const reaction = getReaction(element);
  const touches = useAppStore((state) => state.touches);
  const [, fact] = stories[element.symbol];
  const isShown = touches > 0 || reaction.kind === 'magnet' || reaction.kind === 'ripple';
  return (
    <>
      <p>{fact}</p>
      <h2 className="action">{reaction.action}.</h2>
      <p className={isShown ? 'reveal is-shown' : 'reveal'}>{reaction.text}</p>
    </>
  );
}

const STATE_TEXT = { solid: 'solid', liquid: 'liquid', gas: 'gaseous' };

export function HeatSheet({ element }: Props) {
  const temperature = useAppStore((state) => state.temperature);
  const setTemperature = useAppStore((state) => state.setTemperature);
  const { melt, boil } = element;
  const state = getState(temperature, melt, boil);
  const max = Math.max(1200, Math.ceil(((boil ?? melt ?? 3000) * 1.12) / 100) * 100);
  const isSkipping = melt !== null && melt === boil;
  const marks = [
    { name: 'Room', value: 293 },
    ...(melt !== null && !isSkipping ? [{ name: 'Melts', value: melt }] : []),
    ...(boil !== null ? [{ name: isSkipping ? 'Turns to gas' : 'Boils', value: boil }] : []),
  ];

  const higher = elements.filter((other) => other.melt !== null && melt !== null && other.number < 100 && other.melt > melt).length;
  const { specificHeat } = getDetails(element.symbol);

  function getText(): string {
    if (state === 'gas') {
      return 'The atoms or molecules have separated from each other and move around freely.';
    }
    if (state === 'liquid') {
      return 'The particles are still close together but they can slide past each other. Surface tension pulls the liquid into a rounded drop.';
    }
    if (temperature > 1300) {
      return 'Hot objects glow in a colour that depends mainly on their temperature. Astronomers use this effect to measure the temperature of stars.';
    }
    if (temperature > 800) {
      return 'The material has started to glow. The human eye can see the first dark red light at about 525 °C in a dark room.';
    }
    if (temperature < 150) {
      return 'The atoms move very little at this low temperature.';
    }
    return 'The atoms vibrate around fixed positions. A higher temperature means that they vibrate more strongly.';
  }

  return (
    <>
      <h2 className="big">
        {element.name} is {STATE_TEXT[state]} at {formatCelsius(temperature)}
      </h2>
      <div className="thermometer">
        <input
          id="temperature"
          type="range"
          min={0}
          max={max}
          step={1}
          value={temperature}
          aria-label="Temperature"
          aria-valuetext={`${formatCelsius(temperature)}, ${STATE_TEXT[state]}`}
          onChange={(event) => setTemperature(Number(event.target.value))}
        />
      </div>
      <ul className="points">
        {marks.map((mark) => (
          <li key={mark.name}>
            <button onClick={() => setTemperature(mark.value + (mark.name === 'Room' ? 0 : 6))}>
              {mark.name} <strong>{formatCelsius(mark.value)}</strong>
            </button>
          </li>
        ))}
      </ul>
      <p>{getText()}</p>
      {melt !== null && melt < 293 && (
        <p>{element.name} is a {boil !== null && boil < 293 ? 'gas' : 'liquid'} at room temperature. You can move the slider to the left to freeze it.</p>
      )}
      {isSkipping && <p>{element.name} does not become liquid at normal pressure. It changes directly from a solid into a gas, just as dry ice does.</p>}
      <p>
        {higher === 0 ? 'No other element melts at a higher temperature.' : higher === 1 ? 'Only one other element melts at a higher temperature.' : `${higher} other elements melt at a higher temperature.`}
        {specificHeat !== null && ` It takes ${formatNumber(specificHeat * 1000)} joules to heat one kilogram of ${element.name.toLowerCase()} by one degree. The same amount of water needs about 4,180 joules.`}
      </p>
    </>
  );
}

const latticeTexts: Record<LatticeType, [string, string]> = {
  fcc: ['Face-centred cubic', 'The atoms are located at every corner of a cube and in the middle of every face. The layers can slide easily, so metals with this structure can usually be bent and hammered.'],
  bcc: ['Body-centred cubic', 'The atoms are located at every corner of a cube and one more atom is in the middle. This structure is packed less closely than the other metal structures.'],
  hcp: ['Hexagonal close-packed', 'The atoms form flat hexagonal layers that are stacked on top of each other in an alternating order. Equal spheres cannot be packed more closely than this.'],
  diamond: ['Diamond pattern', 'Every atom is bonded to exactly four neighbours. The bonds are strong and point in fixed directions, which makes the crystal hard and brittle.'],
};

const ownCrystalTexts: Record<string, string | undefined> = {
  C: 'This is the structure of graphite. The atoms within a layer are bonded very strongly. The layers are only weakly attracted to each other, so they rub off when you write with a pencil.',
  P: 'This is black phosphorus, which is the most stable form. It consists of folded layers. Red phosphorus consists of irregular chains.',
  S: 'Eight sulfur atoms form a ring that has the shape of a crown. Many of these rings are packed together in a crystal.',
  Se: 'The selenium atoms form long spiral chains that lie next to each other.', Te: 'The tellurium atoms form long spiral chains that lie next to each other.',
  Mn: 'One repeating cell of manganese contains 58 atoms in four different positions. This is an unusually complicated structure for a metal.',
  Ga: 'The atoms in solid gallium form pairs that are similar to molecules. The bonds between these pairs are weak, which is one reason why gallium melts so easily.',
  Po: 'The atoms are located only at the corners of a cube. Polonium is the only element with this structure under normal conditions.',
  I: 'Iodine consists of pairs of atoms that are packed closely together. Only weak forces act between these pairs, so they can easily escape as vapour.',
  Hg: 'This is the structure of solid mercury below -39 °C.',
  Sn: 'This is white tin. Below 13 °C it can change into grey tin, which has the same structure as diamond. The metal expands by about a quarter during this change and crumbles.',
  Bi: 'Bismuth consists of folded layers. The solid takes up more space than the liquid, so bismuth expands when it freezes. Water behaves in the same way.',
};

export function CrystalSheet({ element }: Props) {
  const crystal = findCrystal(element.symbol);
  const own = getElementStructure(element.symbol);
  const isPair = ['H', 'N', 'O', 'F', 'Cl', 'Br'].includes(element.symbol);
  const [title, text] = crystal
    ? latticeTexts[crystal.lattice]
    : [
        element.symbol === 'S' ? 'Rings of eight' : own?.isGas ? (isPair ? 'Always in pairs' : 'Every atom alone') : 'A pattern of its own',
        ownCrystalTexts[element.symbol] ??
          (isPair
            ? 'Two atoms share electrons and form a molecule. These molecules hardly attract each other.'
            : own?.isGas
              ? 'The outer shell of these atoms is full. They therefore do not form bonds with each other.'
              : 'The arrangement of the atoms is more complicated than in simple metals. The pattern repeats only after several layers.'),
      ];
  const perGram = 6.022e23 / element.atomicMass;
  const power = Math.floor(Math.log10(perGram));
  return (
    <>
      <h2 className="big">{title}</h2>
      <p>{text}</p>
      <p>
        One gram of {element.name.toLowerCase()} contains about {formatNumber(perGram / 10 ** power, 2)} × 10<sup>{power}</sup> atoms.
        {crystal && ` The repeating cell of the crystal is ${formatNumber(crystal.a / 10)} nanometres wide. About ${formatNumber(80000 / (crystal.a / 10), 2)} of these cells would fit across a human hair.`}
      </p>
      <p>You can push the atoms in this model with your cursor. They return to their places as if they were connected by springs. The forces between real atoms in a solid have a similar effect.</p>
      <p className="small">The atoms are drawn at about half of their real size so that the inside of the structure is visible.</p>
    </>
  );
}

const orbitalTexts: Record<string, string> = {
  s: 'An s orbital has the shape of a sphere. The s orbitals of higher shells also contain smaller spheres inside with empty gaps between them.',
  p: 'A p orbital has two lobes. There are three p orbitals in a shell and each of them points in a different direction.',
  d: 'Most d orbitals have four lobes while one of them has two lobes and a ring. Electrons in d orbitals are responsible for the magnetism of iron and for the colours of many metal compounds.',
  f: 'An f orbital has a complicated shape with several lobes. It lies deep inside the atom. Elements that differ only in their f electrons therefore behave almost identically.',
};

export function ElectronSheet({ element }: Props) {
  const subshell = useAppStore((state) => state.subshell);
  const setSubshell = useAppStore((state) => state.setSubshell);
  const parts = element.fullConfiguration.split(' ');
  const { ionisation, charges } = getDetails(element.symbol);
  const outer = element.shells[element.shells.length - 1];
  return (
    <>
      <h2 className="big">{element.name} has {element.number} electron{element.number === 1 ? '' : 's'}</h2>
      <p>
        {subshell
          ? orbitalTexts[subshell[1]]
          : 'Each dot marks a place where an electron could be found. The probability is high where there are many dots. Quantum mechanics describes these probabilities but not an exact path.'}
      </p>
      <ul className="orbitals">
        <li>
          <button aria-pressed={subshell === null} onClick={() => setSubshell(null)}>
            all
          </button>
        </li>
        {parts.map((part) => {
          const name = part.slice(0, 2);
          return (
            <li key={part}>
              <button aria-pressed={subshell === name} onClick={() => setSubshell(name)}>
                <i style={{ background: shellColors[Number(part[0]) - 1] }} />
                {name}
                <sup>{part.slice(2)}</sup>
              </button>
            </li>
          );
        })}
      </ul>
      <p>
        {element.shells.length === 1 ? 'There is only one electron shell.' : `The electrons are arranged in ${element.shells.length} shells with ${joinWords(element.shells.map(String), 'and')} electrons.`} The outermost shell contains {outer} electron{outer === 1 ? '' : 's'}. The outer electrons have the greatest influence on how the atom forms bonds.
        {charges.length > 0 && ` ${element.name} usually has a charge of ${joinWords(charges.map((charge) => (charge > 0 ? `+${charge}` : String(charge))), 'or')} in its compounds. This number is called the oxidation state.`}
      </p>
      {ionisation.length > 1 && (
        <>
          <h3>Removing the electrons</h3>
          <Bars
            values={ionisation}
            own={0}
            isLog
            label="Energy to remove each electron"
            describe={(index) => `It takes ${formatNumber(ionisation[index])} eV to remove electron ${index + 1}.`}
          />
          <p>More energy is needed for every further electron because the remaining electrons are attracted more strongly. A sudden jump shows that an electron was removed from a full inner shell.</p>
        </>
      )}
      <p className="small">The electron cloud is calculated from the hydrogen solutions of the Schrödinger equation. The effect of the inner electrons is estimated with Slater’s rules.</p>
    </>
  );
}

const colorNames: [number, string][] = [[450, 'violet'], [485, 'blue'], [500, 'blue-green'], [565, 'green'], [590, 'yellow'], [625, 'orange'], [700, 'red'], [Infinity, 'very deep red']];

export function LightSheet({ element }: Props) {
  const lines = spectra[element.symbol] ?? [];
  const strongest = [...lines].sort((a, b) => b[1] - a[1])[0][0];
  const [chosen, setChosen] = useState(strongest);
  const color = colorNames.find(([limit]) => chosen < limit)?.[1];

  function choose(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const wave = 385 + ((event.clientX - box.left) / box.width) * 400;
    let nearest = strongest;
    for (const [other] of lines) {
      if (Math.abs(other - wave) < Math.abs(nearest - wave)) {
        nearest = other;
      }
    }
    setChosen(nearest);
  }

  return (
    <>
      <h2>The light spectrum of {element.name.toLowerCase()}</h2>
      <p>Heat or an electric current can move electrons to a higher energy level. They emit light of an exact wavelength when they return to a lower level. Every element therefore has its own pattern of lines.</p>
      <div className="spectrum" onPointerMove={choose} onPointerDown={choose} role="img" aria-label={`Lines at ${lines.map(([wave]) => `${wave} nanometres`).join(', ')}`}>
        {lines.map(([wave, strength]) => (
          <i key={wave} className={wave === chosen ? 'is-chosen' : undefined} style={{ left: `${((wave - 385) / 400) * 100}%`, background: `hsl(${getWaveHue(wave)} 95% 60%)`, opacity: wave === chosen ? 1 : 0.45 + strength / 18 }} />
        ))}
      </div>
      <p>
        This line has a wavelength of {chosen} nm and its colour is {color}. One photon of this light carries an energy of {formatNumber(1239.84 / chosen)} eV.
      </p>
      <p className="gap">The same lines appear dark in starlight because the cooler outer gas of a star absorbs exactly these wavelengths. This is how scientists found out what the Sun is made of.</p>
    </>
  );
}

const things: [number, string][] = [
  [0.0001, 'a drop of water'], [0.003, 'a sheet of paper'], [0.03, 'a mouse'], [0.18, 'an apple'], [1, 'a litre of milk'], [4.5, 'a cat'], [14, 'a bicycle'], [35, 'a big dog'],
  [75, 'an adult'], [190, 'a lion'], [600, 'a cow'], [1400, 'a car'], [5000, 'an elephant'], [12000, 'a city bus'], [40000, 'a loaded truck'],
];

export function WeightSheet({ element }: Props) {
  const { density, crust, heatConductivity } = element;
  const [edge, setEdge] = useState(10); // cm
  const mass = density === null ? null : (density * edge ** 3) / 1000; // kg
  const similar = [...things].sort((a, b) => Math.abs(Math.log(a[0] / (mass ?? 1))) - Math.abs(Math.log(b[0] / (mass ?? 1))))[0][1];
  return (
    <>
      <h2 className="big">{mass === null ? 'Weight' : mass >= 1000 ? `${formatNumber(mass / 1000)} tonnes` : mass >= 1 ? `${formatNumber(mass)} kg` : `${formatNumber(mass * 1000)} g`}</h2>
      {mass !== null && (
        <>
          <p>
            A cube of {element.name.toLowerCase()} with a side length of {edge} cm weighs about as much as {similar}.
          </p>
          <input className="edge" type="range" min={1} max={100} value={edge} aria-label="Side of the cube" aria-valuetext={`${edge} centimetres`} onChange={(event) => setEdge(Number(event.target.value))} />
          <h3>Weight at the same size</h3>
          <div className="scale-bars">
            {[
              { name: 'Water', value: 1 },
              { name: 'Iron', value: 7.874 },
              { name: element.name, value: density ?? 0 },
            ].map((bar, index) => (
              <div key={index} className={index === 2 ? 'own' : ''}>
                <span>{bar.name}</span>
                <i style={{ width: `${Math.max((bar.value / 22.6) * 100, 0.6)}%` }} />
              </div>
            ))}
          </div>
        </>
      )}
      {heatConductivity !== null && heatConductivity > 150 && <p>A block of {element.name.toLowerCase()} feels cold at room temperature because it quickly conducts the heat away from your hand.</p>}
      {crust !== null && crust > 0 && (
        <p>
          One tonne of average rock from the Earth’s crust contains {crust >= 1000 ? `${formatNumber(crust / 1000)} kg` : crust >= 1 ? `${formatNumber(crust)} g` : `${formatNumber(crust * 1000)} mg`} of {element.name.toLowerCase()}.
        </p>
      )}
      {element.number > 98 && <p className="small">This density is only a prediction because nobody has ever had enough of this element to measure it.</p>}
    </>
  );
}

export function NucleusSheet({ element }: Props) {
  const mass = useAppStore((state) => state.isotope);
  const setIsotope = useAppStore((state) => state.setIsotope);
  const decays = useAppStore((state) => state.decays);
  const letDecay = useAppStore((state) => state.letDecay);
  const select = useAppStore((state) => state.select);
  const { isotopes } = getDetails(element.symbol);
  const isotope = findIsotope(element.symbol, mass);
  const decay = getDecay(isotope);
  const daughter = decay ? elements[element.number - 1 + decay.protons] : undefined;
  const neutrons = isotope.mass - element.number;
  return (
    <>
      <h2 className="big">
        {element.name}-{isotope.mass}
      </h2>
      <p>
        This nucleus contains {element.number} proton{element.number === 1 ? '' : 's'} and {neutrons === 0 ? 'no neutrons' : `${neutrons} neutron${neutrons === 1 ? '' : 's'}`}.{' '}
        {isotope.share !== null && `This isotope makes up ${isotope.share < 100 && isotope.share > 99.9 ? 'more than 99.9' : formatNumber(isotope.share)}% of natural ${element.name.toLowerCase()}. `}
        {isotope.halfLife === null ? 'It is stable.' : `Its half-life is ${formatDuration(isotope.halfLife)}.`}
      </p>
      <ul className="choices isotopes">
        {isotopes.map((item) => (
          <li key={item.mass}>
            <button aria-pressed={item.mass === isotope.mass} onClick={() => setIsotope(item.mass)}>
              {item.mass}
            </button>
          </li>
        ))}
      </ul>
      <p>The number of protons determines the element. The number of neutrons can vary and atoms that differ only in this number are called isotopes. Neutrons help to hold the nucleus together because the protons repel each other.</p>
      {isotope.halfLife !== null && (
        <>
          <h3>Radioactive decay</h3>
          <p>
            {decay?.text ?? (isotope.decay === 'SF' ? 'The nucleus splits into two smaller ones and a few neutrons.' : 'The nucleus changes into a different nucleus.')}
            {daughter && decay && (
              <>
                {' '}
                The product is <button onClick={() => select(daughter.symbol)}>{daughter.name.toLowerCase()}-{isotope.mass + decay.mass}</button>.
              </>
            )}
          </p>
          <p>
            <button onClick={letDecay}>{decays === 0 ? 'Let it decay' : 'Once more'}</button>
          </p>
          <HalfLife key={isotope.mass} halfLife={isotope.halfLife} />
          <p>Nobody can predict when a single atom will decay. In a large group of atoms about half have decayed after one half-life.</p>
        </>
      )}
    </>
  );
}

export function NumberSheet({ element }: Props) {
  const select = useAppStore((state) => state.select);
  const [name, setName] = useState('Atomic radius');
  const property = properties.find((item) => item.name === name) ?? properties[0];
  const rank = getRank(property, element);
  return (
    <>
      <h2 className="big">{property.name}</h2>
      <Bars
        values={elements.map(property.getValue)}
        own={element.number - 1}
        isLog={property.isLog}
        label={`${property.name} of all elements`}
        describe={(index) => {
          const value = property.getValue(elements[index]);
          return value === null ? `The value of ${elements[index].name.toLowerCase()} is not known.` : `The value of ${elements[index].name.toLowerCase()} is ${property.format(value)}.`;
        }}
        onPick={(index) => select(elements[index].symbol)}
      />
      <p>
        {rank && `${element.name} ${rank}. `}
        {property.text}
      </p>
      <table>
        <tbody>
          {properties.map((item) => {
            const value = item.getValue(element);
            return (
              <tr key={item.name}>
                <th scope="row">
                  <button aria-pressed={item.name === property.name} onClick={() => setName(item.name)}>
                    {item.name}
                  </button>
                </th>
                <td>{value === null ? 'not known' : item.format(value)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

const kindTexts: Record<RecipeKind, string> = {
  molecule: 'This substance consists of molecules. A molecule is a fixed group of atoms that share electrons.',
  crystal: 'This substance forms a crystal. Its pattern of atoms repeats in every direction.',
  alloy: 'This material is an alloy. The atoms of different elements share one crystal structure.',
};

export function CombineSheet({ element }: Props) {
  const recipeName = useAppStore((state) => state.recipeName);
  const setRecipe = useAppStore((state) => state.setRecipe);
  const own = recipes.filter((recipe) => recipe.elements.includes(element.symbol));
  const recipe = own.find((item) => item.name === recipeName);
  return (
    <>
      <h2>What {element.name.toLowerCase()} forms with other elements</h2>
      <ul className="partners">
        {own.map((item) => (
          <li key={item.name}>
            <button aria-pressed={item.name === recipeName} onClick={() => setRecipe(item.name)}>
              + {item.elements.filter((symbol) => symbol !== element.symbol).map((symbol) => findElement(symbol).name.toLowerCase()).join(' + ')}
              {own.filter((other) => other.elements.join() === item.elements.join()).length > 1 && ` (${item.formula})`}
            </button>
          </li>
        ))}
      </ul>
      {recipe && (
        <div className="result" key={recipe.name}>
          <h3>
            {recipe.name} ({recipe.formula})
          </h3>
          <p>{recipe.fact}</p>
          <p>{kindTexts[recipe.kind]}</p>
        </div>
      )}
    </>
  );
}