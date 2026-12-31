import { getEffectiveCharge, parseConfiguration } from './electronCloud';
import type { Subshell } from './electronCloud';

function laguerre(k: number, alpha: number, x: number): number {
  let previous = 1;
  let current = 1 + alpha - x;
  if (k === 0) {
    return previous;
  }
  for (let i = 1; i < k; i++) {
    const next = ((2 * i + 1 + alpha - x) * current - (i + alpha) * previous) / (i + 1);
    previous = current;
    current = next;
  }
  return current;
}

function getRadialChance(n: number, l: number, charge: number, r: number): number {
  const rho = (2 * charge * r) / n;
  const wave = Math.exp(-rho / 2) * rho ** l * laguerre(n - l - 1, 2 * l + 1, rho);
  return wave * wave * r * r;
}

function getAngularChance(l: number, cosine: number): number {
  const c = cosine;
  if (l === 0) return 1;
  if (l === 1) return c * c;
  if (l === 2) return (3 * c * c - 1) ** 2 / 4;
  return (5 * c * c * c - 3 * c) ** 2 / 4;
}

function sampleSubshell(subshell: Subshell, charge: number, count: number, isAverage: boolean): Float32Array {
  const l = 'spdf'.indexOf(subshell.type);
  const maxRadius = ((subshell.n * subshell.n * 3.2 + 6) / charge) * (l === 0 ? 1.15 : 1);
  const steps = 900;
  const sums: number[] = [];
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    sum += getRadialChance(subshell.n, l, charge, ((i + 0.5) / steps) * maxRadius);
    sums.push(sum);
  }
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const goal = Math.random() * sum;
    let low = 0;
    let high = steps - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (sums[middle] < goal) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    const r = ((low + Math.random()) / steps) * maxRadius;
    let cosine = Math.random() * 2 - 1;
    while (!isAverage && Math.random() > getAngularChance(l, cosine)) {
      cosine = Math.random() * 2 - 1;
    }
    const sine = Math.sqrt(1 - cosine * cosine);
    const turn = Math.random() * Math.PI * 2;
    points.set([Math.cos(turn) * sine * r, cosine * r, Math.sin(turn) * sine * r], i * 3);
  }
  return points;
}

export interface Cloud {
  points: Float32Array;
  shells: Float32Array;
  radius: number;
}

function getRadius(points: Float32Array, share: number): number {
  const distances: number[] = [];
  for (let i = 0; i < points.length; i += 3) {
    distances.push(Math.hypot(points[i], points[i + 1], points[i + 2]));
  }
  distances.sort((a, b) => a - b);
  return distances[Math.floor(distances.length * share)];
}

export function createCloud(protons: number, configuration: string, only: string | null, count: number): Cloud {
  const subshells = parseConfiguration(configuration);
  const parts: Float32Array[] = [];
  const shells: number[] = [];
  for (const subshell of subshells) {
    if (only && `${subshell.n}${subshell.type}` !== only) {
      continue;
    }
    const share = only ? 1 : 0.45 / subshells.length + (0.55 * subshell.electrons) / protons;
    const part = sampleSubshell(subshell, getEffectiveCharge(protons, subshell, subshells), Math.round(count * share), !only);
    parts.push(part);
    for (let i = 0; i < part.length / 3; i++) {
      shells.push(subshell.n);
    }
  }
  const points = new Float32Array(shells.length * 3);
  let position = 0;
  for (const part of parts) {
    points.set(part, position);
    position += part.length;
  }
  return { points, shells: new Float32Array(shells), radius: getRadius(points, only ? 0.96 : 0.92) };
}
