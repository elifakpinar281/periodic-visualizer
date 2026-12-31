import type { Isotope } from '../data/details';

interface Decay {
  text: string;
  protons: number;
  mass: number;
}

const decays: Record<string, Decay | undefined> = {
  A: { text: 'The nucleus releases an alpha particle, which consists of two protons and two neutrons.', protons: -2, mass: -4 },
  'B-': { text: 'One neutron turns into a proton. The nucleus emits an electron and an antineutrino, which is very hard to detect.', protons: 1, mass: 0 },
  'B+': { text: 'One proton turns into a neutron. The nucleus emits a neutrino and a positron, which is the antiparticle of the electron.', protons: -1, mass: 0 },
  EC: { text: 'The nucleus captures one of the inner electrons of the atom. A proton then turns into a neutron.', protons: -1, mass: 0 },
  '2B-': { text: 'Two neutrons turn into protons at the same time. This is one of the slowest processes that have ever been measured.', protons: 2, mass: 0 },
};

export function getDecay(isotope: Isotope): Decay | null {
  return isotope.decay ? (decays[isotope.decay] ?? null) : null;
}

const units: [string, number][] = [
  ['years', 31556952], ['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1], ['milliseconds', 1e-3], ['microseconds', 1e-6], ['nanoseconds', 1e-9],
];

export function formatDuration(seconds: number): string {
  if (seconds === 0) {
    return '0 seconds';
  }
  const [name, size] = units.find((unit) => seconds >= unit[1] * 0.995) ?? units[units.length - 1];
  const value = seconds / size;
  if (value >= 1e15) {
    const power = Math.floor(Math.log10(value));
    return `${(value / 10 ** power).toPrecision(2)} × 10${[...String(power)].map((digit) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)]).join('')} years`;
  }
  for (const [word, amount] of [['trillion', 1e12], ['billion', 1e9], ['million', 1e6]] as const) {
    if (value >= amount) {
      return `${Number((value / amount).toPrecision(3))} ${word} ${name}`;
    }
  }
  const rounded = Number(value.toPrecision(3));
  return `${rounded.toLocaleString('en')} ${rounded === 1 ? name.slice(0, -1) : name}`;
}
