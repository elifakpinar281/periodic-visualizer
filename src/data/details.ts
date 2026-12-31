import rawDetails from './details.json';

export interface Isotope {
  mass: number;
  share: number | null;
  halfLife: number | null;
  decay: string | null;
}

export interface Details {
  ionisation: number[];
  radius: number;
  affinity: number | null;
  charges: number[];
  specificHeat: number | null;
  sea: number | null;
  isotopes: Isotope[];
}

type RawIsotope = (number | string | null)[];

function readIsotope([mass, share, halfLife, decay]: RawIsotope): Isotope {
  return { mass: Number(mass), share: share === null ? null : Number(share), halfLife: halfLife === null ? null : Number(halfLife), decay: decay === null ? null : String(decay) };
}

const details: Record<string, Details> = {};
for (const [symbol, raw] of Object.entries(rawDetails)) {
  details[symbol] = { ...raw, isotopes: raw.isotopes.map(readIsotope) };
}

export function getDetails(symbol: string): Details {
  return details[symbol];
}

export function getMainIsotope(symbol: string): Isotope {
  let best = details[symbol].isotopes[0];
  for (const isotope of details[symbol].isotopes) {
    const isMoreCommon = (isotope.share ?? 0) > (best.share ?? 0);
    const isLongerLived = isotope.share === null && best.share === null && (isotope.halfLife ?? 0) > (best.halfLife ?? 0);
    if (isMoreCommon || isLongerLived) {
      best = isotope;
    }
  }
  return best;
}

export function findIsotope(symbol: string, mass: number | null): Isotope {
  return details[symbol].isotopes.find((isotope) => isotope.mass === mass) ?? getMainIsotope(symbol);
}
