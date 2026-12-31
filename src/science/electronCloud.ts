import type { Position } from '../types';

export interface Subshell {
  n: number;
  type: string;
  electrons: number;
}

export interface CloudPoint {
  position: Position;
  shell: number;
}

export function parseConfiguration(configuration: string): Subshell[] {
  const subshells: Subshell[] = [];
  for (const part of configuration.split(' ')) {
    subshells.push({ n: Number(part[0]), type: part[1], electrons: Number(part.slice(2)) });
  }
  return subshells;
}

function isSOrP(subshell: Subshell): boolean {
  return subshell.type === 's' || subshell.type === 'p';
}

export function getEffectiveCharge(protons: number, target: Subshell, subshells: Subshell[]): number {
  let shielding = 0;
  for (const other of subshells) {
    const isSameGroup =
      other.n === target.n && (other.type === target.type || (isSOrP(other) && isSOrP(target)));
    const electrons = other === target ? other.electrons - 1 : other.electrons;

    if (isSameGroup) {
      shielding += electrons * (target.n === 1 ? 0.3 : 0.35);
    } else if (isSOrP(target)) {
      if (other.n === target.n - 1) {
        shielding += electrons * 0.85;
      } else if (other.n < target.n - 1) {
        shielding += electrons;
      }
    } else if (other.n < target.n || (other.n === target.n && 'spdf'.indexOf(other.type) < 'spdf'.indexOf(target.type))) {
      shielding += electrons;
    }
  }
  return protons - shielding;
}

function getRandomDistance(n: number, zeta: number): number {
  let sum = 0;
  for (let i = 0; i < 2 * n + 1; i++) {
    sum -= Math.log(1 - Math.random());
  }
  return sum / (2 * zeta);
}

function getRandomDirection(): Position {
  const y = Math.random() * 2 - 1;
  const angle = Math.random() * Math.PI * 2;
  const radius = Math.sqrt(1 - y * y);
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
}

export function createElectronCloud(protons: number, configuration: string, pointCount: number): CloudPoint[] {
  const subshells = parseConfiguration(configuration);
  const points: CloudPoint[] = [];
  for (const subshell of subshells) {
    const zeta = getEffectiveCharge(protons, subshell, subshells) / subshell.n;
    const count = Math.round(pointCount * (0.3 / subshells.length + (0.7 * subshell.electrons) / protons));
    for (let i = 0; i < count; i++) {
      const distance = getRandomDistance(subshell.n, zeta);
      const [x, y, z] = getRandomDirection();
      points.push({ position: [x * distance, y * distance, z * distance], shell: subshell.n });
    }
  }
  return points;
}

export function getCloudRadius(points: CloudPoint[], share: number): number {
  const distances: number[] = [];
  for (const { position } of points) {
    distances.push(Math.hypot(position[0], position[1], position[2]));
  }
  distances.sort((a, b) => a - b);
  return distances[Math.floor(distances.length * share)];
}
