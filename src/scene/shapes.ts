import { BoxGeometry, BufferGeometry, Euler, Float32BufferAttribute, Matrix4, OctahedronGeometry, Quaternion, Vector3 } from 'three';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Form } from '../data/looks';
import { quality } from './quality';


export const FLOOR_Y = -0.85;

type Random = () => number;

function createRandom(seed: number): Random {
  let state = seed * 7919 + 13;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function createBall(detail: number, getPoint: (direction: Vector3) => Vector3): BufferGeometry {
  const box = new BoxGeometry(1, 1, 1, detail, detail, detail);
  box.deleteAttribute('uv');
  box.deleteAttribute('normal');
  const ball = mergeVertices(box, 1e-5);
  const positions = ball.attributes.position;
  const direction = new Vector3();
  for (let i = 0; i < positions.count; i++) {
    direction.fromBufferAttribute(positions, i);
    direction.set(Math.tan(direction.x * 1.5), Math.tan(direction.y * 1.5), Math.tan(direction.z * 1.5)).normalize();
    const point = getPoint(direction);
    positions.setXYZ(i, point.x, point.y, point.z);
  }
  ball.computeVertexNormals();
  return ball;
}

interface Plane {
  normal: Vector3;
  distance: number;
}

function getPolyhedronRadius(planes: Plane[], direction: Vector3, sharpness: number): number {
  let sum = 0;
  for (const { normal, distance } of planes) {
    const dot = normal.dot(direction);
    if (dot > 0) {
      sum += (dot / distance) ** sharpness;
    }
  }
  return sum ** (-1 / sharpness);
}

function planesFrom(list: [number, number, number, number][]): Plane[] {
  return list.map(([x, y, z, distance]) => ({ normal: new Vector3(x, y, z).normalize(), distance }));
}

function getCubePlanes(size: number): Plane[] {
  return planesFrom([[1, 0, 0, size], [-1, 0, 0, size], [0, 1, 0, size], [0, -1, 0, size], [0, 0, 1, size], [0, 0, -1, size]]);
}

function getOctahedronPlanes(size: number, steepness: number): Plane[] {
  const planes: [number, number, number, number][] = [];
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) {
        planes.push([x, y * steepness, z, size]);
      }
    }
  }
  return planesFrom(planes);
}

function getPrismPlanes(radius: number, halfLength: number): Plane[] {
  const planes: [number, number, number, number][] = [[0, 1, 0, halfLength], [0, -1, 0, halfLength]];
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    planes.push([Math.cos(angle), 0, Math.sin(angle), radius]);
    planes.push([Math.cos(angle), 0.9, Math.sin(angle), halfLength * 0.78]);
  }
  return planesFrom(planes);
}

function createNugget(seed: number, isFlat: boolean): BufferGeometry {
  const random = createRandom(seed);
  const noise = new SimplexNoise({ random });
  const stretch = new Vector3(1.15 + random() * 0.2, isFlat ? 0.6 : 0.72 + random() * 0.15, 0.85 + random() * 0.15);
  return createBall(Math.round(110 * quality.shapeDetail), (d) => {
    const lumps = noise.noise3d(d.x * 1.3, d.y * 1.3, d.z * 1.3) * 0.22 + noise.noise3d(d.x * 3, d.y * 3, d.z * 3) * 0.09;
    const folds = (1 - Math.abs(noise.noise3d(d.x * 4.5 + 9, d.y * 4.5, d.z * 4.5))) ** 4 * -0.06;
    const small = noise.noise3d(d.x * 11, d.y * 11, d.z * 9) * 0.01;
    const amount = isFlat ? 0.35 : 1;
    return d.clone().multiplyScalar(0.92 * (1 + (lumps + folds + small) * amount)).multiply(stretch);
  });
}

function createChunk(seed: number, isBlock: boolean): BufferGeometry {
  const random = createRandom(seed);
  const noise = new SimplexNoise({ random });
  const planes: Plane[] = isBlock ? getCubePlanes(0.72) : [];
  if (isBlock) {
    planes[0].distance = 0.95;
    planes[1].distance = 0.9;
    planes.forEach((plane) => plane.normal.add(new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(0.12)).normalize());
  } else {
    for (let i = 0; i < 13; i++) {
      const y = 1 - (2 * (i + 0.5)) / 13;
      const angle = i * 2.39996 + random() * 0.9;
      const radius = Math.sqrt(1 - y * y);
      planes.push({ normal: new Vector3(Math.cos(angle) * radius, y + (random() - 0.5) * 0.3, Math.sin(angle) * radius).normalize(), distance: 0.66 + random() * 0.3 });
    }
  }
  const ball = createBall(Math.round(120 * quality.shapeDetail), (d) => {
    const radius = getPolyhedronRadius(planes, d, isBlock ? 60 : 90);
    const p = d.clone().multiplyScalar(radius);
    const wear = noise.noise3d(p.x * 3, p.y * 3, p.z * 3) * 0.02 + noise.noise3d(p.x * 9, p.y * 9, p.z * 9) * 0.008;
    return p.multiplyScalar(1 + wear * (isBlock ? 0.35 : 0.7)).multiply(new Vector3(1.12, 0.95, 1));
  });
  const bottom = planes[isBlock ? 3 : planes.length - 2].normal.clone().divide(new Vector3(1.12, 0.95, 1)).normalize();
  ball.applyQuaternion(new Quaternion().setFromUnitVectors(bottom, new Vector3(0, -1, 0)));
  return ball;
}

function createCluster(seed: number, count: number, getPlanes: (random: Random) => Plane[], layout: 'pile' | 'bar' | 'fan'): BufferGeometry {
  const random = createRandom(seed);
  const parts: BufferGeometry[] = [];
  for (let i = 0; i < count; i++) {
    const planes = getPlanes(random);
    const crystal = createBall(20, (d) => d.clone().multiplyScalar(getPolyhedronRadius(planes, d, 90)));
    const position = new Vector3();
    const rotation = new Quaternion();
    if (layout === 'bar') {
      const along = (i / (count - 1)) * 2 - 1;
      const angle = i * 2.4;
      position.set(along * 1.15, Math.cos(angle) * 0.3, Math.sin(angle) * 0.3);
      rotation.setFromEuler(new Euler(random() * 6, random() * 6, random() * 6));
    } else if (layout === 'fan') {
      const direction = new Vector3(random() - 0.5, 0.35 + random() * 0.6, random() - 0.5).normalize();
      rotation.setFromUnitVectors(new Vector3(0, 1, 0), direction);
      position.copy(direction).multiplyScalar(0.42).add(new Vector3((random() - 0.5) * 0.7, -0.55, (random() - 0.5) * 0.7));
    } else {
      const angle = i * 2.4;
      const distance = Math.sqrt(i / count) * 0.72;
      position.set(Math.cos(angle) * distance, (1 - distance) * 0.55 * random() - 0.2, Math.sin(angle) * distance);
      rotation.setFromEuler(new Euler(random() * 6, random() * 6, random() * 6));
    }
    crystal.applyMatrix4(new Matrix4().compose(position, rotation, new Vector3(1, 1, 1)));
    parts.push(crystal);
  }
  return mergeGeometries(parts);
}

function createHopper(seed: number): BufferGeometry {
  const random = createRandom(seed);
  const parts: BufferGeometry[] = [];
  const addCrystal = (center: Vector3, size: number, rotation: Quaternion) => {
    const matrix = new Matrix4().compose(center, rotation, new Vector3(size, size, size));
    const levels = 9;
    for (const [axis, turn] of [[0, new Euler(0, 0, 0)], [1, new Euler(Math.PI / 2, 0, 0)], [2, new Euler(0, 0, Math.PI / 2)], [3, new Euler(-Math.PI / 2, 0, 0)], [4, new Euler(0, 0, -Math.PI / 2)]] as [number, Euler][]) {
      const turnMatrix = new Matrix4().makeRotationFromEuler(turn);
      for (let level = 0; level < levels; level++) {
        const outer = 1 - level * 0.105;
        const bar = 0.075;
        const height = 1 - level * 0.085 - random() * 0.012;
        for (let side = 0; side < 4; side++) {
          if (level > 3 && (side + axis + level) % 7 === 0) {
            continue;
          }
          const piece = new BoxGeometry(outer * 2 - bar * (side % 2) * 2, 0.16, bar);
          piece.translate(0, height - 0.08, outer - bar / 2);
          piece.rotateY((side * Math.PI) / 2);
          piece.applyMatrix4(turnMatrix).applyMatrix4(matrix);
          parts.push(piece);
        }
      }
    }
  };
  addCrystal(new Vector3(0, -0.12, 0), 0.62, new Quaternion().setFromEuler(new Euler(0.25, 0.5, 0.12)));
  addCrystal(new Vector3(0.78, -0.38, 0.32), 0.36, new Quaternion().setFromEuler(new Euler(0.1, 1.1, -0.3)));
  addCrystal(new Vector3(-0.74, -0.42, 0.3), 0.33, new Quaternion().setFromEuler(new Euler(-0.2, 0.2, 0.35)));
  addCrystal(new Vector3(0.1, 0.5, -0.42), 0.3, new Quaternion().setFromEuler(new Euler(0.5, 0.8, 0.1)));
  const merged = mergeGeometries(parts);
  merged.deleteAttribute('uv');
  return merged;
}

function createDendrite(seed: number): BufferGeometry {
  const random = createRandom(seed);
  const parts: BufferGeometry[] = [];
  const grow = (start: Vector3, direction: Vector3, side: Vector3, length: number, size: number, depth: number) => {
    const steps = Math.max(Math.round(length / (size * 0.72)), 2);
    for (let i = 0; i <= steps; i++) {
      const share = i / steps;
      const point = start.clone().addScaledVector(direction, share * length);
      const leaf = new OctahedronGeometry(size * (1.15 - share * 0.75) * (0.85 + random() * 0.3), 0);
      leaf.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction));
      leaf.translate(point.x, point.y, point.z);
      parts.push(leaf);
      if (depth > 0 && i > 0 && i % 3 === 0) {
        for (const sign of [-1, 1]) {
          const branch = direction.clone().multiplyScalar(0.5).addScaledVector(side, sign * 0.87).normalize();
          grow(point, branch, direction, length * (1 - share) * 0.5 + size, size * 0.62, depth - 1);
        }
      }
    }
  };
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4;
    const lean = 0.2 + (i / 9) * 1.1;
    const direction = new Vector3(Math.cos(angle) * lean, 1, Math.sin(angle) * lean).normalize();
    const side = new Vector3(-Math.sin(angle), random() * 0.4, Math.cos(angle)).cross(direction).normalize();
    grow(new Vector3(Math.cos(angle) * 0.12, -0.8, Math.sin(angle) * 0.12), direction, side, 1.25 + random() * 0.45, 0.085, 2);
  }
  const merged = mergeGeometries(parts);
  merged.deleteAttribute('uv');
  return merged;
}

export function createShape(form: Form, seed: number): BufferGeometry {
  const shape = createRawShape(form, seed);
  shape.computeBoundingSphere();
  const size = 1.18 / (shape.boundingSphere?.radius ?? 1);
  shape.scale(size, size, size);
  const sink = form === 'chunk' || form === 'cube' ? 0.012 : form === 'nugget' || form === 'bead' ? 0.09 : 0.14;
  shape.computeBoundingBox();
  const box = shape.boundingBox;
  if (box) {
    shape.translate(-(box.min.x + box.max.x) / 2, FLOOR_Y - sink - box.min.y, -(box.min.z + box.max.z) / 2);
  }
  if (!shape.attributes.normal) {
    shape.setAttribute('normal', new Float32BufferAttribute([], 3));
  }
  return shape;
}

function createRawShape(form: Form, seed: number): BufferGeometry {
  switch (form) {
    case 'nugget':
      return createNugget(seed, false);
    case 'bead':
      return createNugget(seed, true);
    case 'chunk':
      return createChunk(seed, false);
    case 'cube':
      return createChunk(seed, true);
    case 'cubes':
      return createCluster(seed, 15, (r) => getCubePlanes(0.2 + r() * 0.2), 'pile');
    case 'octahedra':
      return createCluster(seed, 17, (r) => [...getOctahedronPlanes(0.24 + r() * 0.14, 1), ...getCubePlanes(0.32 + r() * 0.1)], 'pile');
    case 'bipyramids':
      return createCluster(seed, 14, (r) => getOctahedronPlanes(0.2 + r() * 0.16, 0.62), 'pile');
    case 'prisms':
      return createCluster(seed, 13, (r) => getPrismPlanes(0.14 + r() * 0.1, 0.5 + r() * 0.35), 'fan');
    case 'needles':
      return createCluster(seed, 34, (r) => getPrismPlanes(0.045 + r() * 0.04, 0.6 + r() * 0.5), 'fan');
    case 'plates':
      return createCluster(seed, 26, (r) => getPrismPlanes(0.3 + r() * 0.28, 0.05 + r() * 0.05), 'pile');
    case 'bar':
      return createCluster(seed, 34, (r) => [...getOctahedronPlanes(0.3 + r() * 0.1, 1), ...getCubePlanes(0.3 + r() * 0.08)], 'bar');
    case 'hopper':
      return createHopper(seed);
    case 'dendrite':
      return createDendrite(seed);
  }
}