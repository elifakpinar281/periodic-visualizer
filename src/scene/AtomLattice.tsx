import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, DoubleSide, Group, InstancedMesh, Object3D, Quaternion, Vector3 } from 'three';
import { findElement } from '../data/elements';
import { getLook } from '../data/looks';
import type { Structure } from '../types';
import { STAGE_Z } from './layout';
import { approach, pointer } from './pointer';

const MODEL_SIZE = 1.9;
const UP = new Vector3(0, 1, 0);

interface AtomLatticeProps {
  structure: Structure;
  look: 'real' | 'kit';
  entrance: 'grow' | 'collide';
  isVisible: boolean;
  isLoose: boolean;
}

export function AtomLattice({ structure, look, entrance, isVisible, isLoose }: AtomLatticeProps) {
  const groupRef = useRef<Group>(null);
  const atomsRef = useRef<InstancedMesh>(null);
  const bondsRef = useRef<InstancedMesh>(null);
  const helper = useMemo(() => new Object3D(), []);
  const presence = useRef(0);
  const { atoms, bonds, cell } = structure;

  const { rest, offsets, speeds, radii, scale, delays } = useMemo(() => {
    let reach = 0;
    for (const atom of atoms) {
      reach = Math.max(reach, Math.hypot(...atom.position));
    }
    const newScale = Math.min(MODEL_SIZE / 2 / (reach + 0.5), 0.62);
    const symbols = [...new Set(atoms.map((atom) => atom.symbol))];
    const newOffsets: Vector3[] = [];
    const newDelays: number[] = [];
    for (const atom of atoms) {
      const position = new Vector3(...atom.position);
      const group = symbols.indexOf(atom.symbol);
      const angle = Math.PI - (group / Math.max(symbols.length - 1, 1)) * Math.PI;
      newOffsets.push(entrance === 'collide' ? new Vector3(Math.cos(angle) * 5, Math.sin(angle) * 1.5 + (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 3).divideScalar(newScale * 1.4) : new Vector3());
      newDelays.push(position.length() / (reach + 0.01));
    }
    return {
      rest: atoms.map((atom) => new Vector3(...atom.position)),
      offsets: newOffsets,
      speeds: atoms.map(() => new Vector3()),
      radii: atoms.map((atom) => findElement(atom.symbol).covalentRadius * 0.52),
      scale: newScale,
      delays: newDelays,
    };
  }, [atoms, entrance]);

  useEffect(() => {
    const mesh = atomsRef.current;
    if (!mesh) {
      return;
    }
    atoms.forEach((atom, index) => {
      const element = findElement(atom.symbol);
      const own = getLook(element);
      const color = look === 'real' && own.isMetal ? new Color(own.color[0], own.color[1], own.color[2]) : new Color(element.color);
      mesh.setColorAt(index, color);
    });
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [atoms, look]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30);
    const atomMesh = atomsRef.current;
    const group = groupRef.current;
    if (!atomMesh || !group) {
      return;
    }
    presence.current = approach(presence.current, isVisible ? 1 : 0, isVisible ? 1.9 : 6, delta);
    group.visible = presence.current > 0.01;
    if (!group.visible) {
      return;
    }
    const time = state.clock.elapsedTime;
    const start = pointer.rayStart.clone().sub(new Vector3(0, group.position.y, STAGE_Z)).divideScalar(scale);
    const direction = pointer.rayDirection;
    const places: Vector3[] = [];
    const toAtom = new Vector3();
    for (let i = 0; i < rest.length; i++) {
      const offset = offsets[i];
      const speed = speeds[i];
      const place = rest[i].clone().add(offset);
      toAtom.copy(place).sub(start);
      const along = toAtom.dot(direction);
      toAtom.addScaledVector(direction, -along); 
      const distance = toAtom.length();
      const range = 0.42 / scale;
      if (isVisible && distance < range && presence.current > 0.6) {
        speed.addScaledVector(toAtom.normalize(), ((1 - distance / range) * 26 * delta) / scale);
      }
      const isWaiting = entrance === 'collide' && presence.current < 0.35;
      if (!isWaiting) {
        speed.addScaledVector(offset, -(isLoose ? 6 : 38) * delta);
      }
      speed.multiplyScalar(Math.exp(-(entrance === 'collide' ? 4.2 : 3.2) * delta));
      offset.addScaledVector(speed, delta);
      const tremble = (isLoose ? 0.12 : 0.012) / scale;
      place.x += Math.sin(time * (isLoose ? 0.9 : 9) + i * 1.7) * tremble;
      place.y += Math.sin(time * (isLoose ? 0.7 : 10) + i * 2.9) * tremble;
      place.z += Math.sin(time * (isLoose ? 0.8 : 11) + i * 4.1) * tremble;
      places.push(place);

      const grown = entrance === 'collide' ? Math.min(presence.current * 3, 1) : Math.min(Math.max(presence.current * 2 - delays[i], 0), 1);
      helper.position.copy(place);
      helper.quaternion.identity();
      helper.scale.setScalar(radii[i] * grown * (isVisible ? 1 : presence.current));
      helper.updateMatrix();
      atomMesh.setMatrixAt(i, helper.matrix);
    }
    atomMesh.instanceMatrix.needsUpdate = true;

    const bondMesh = bondsRef.current;
    if (bondMesh) {
      const turn = new Quaternion();
      bonds.forEach(([first, second], index) => {
        const a = places[first];
        const b = places[second];
        const between = b.clone().sub(a);
        const length = between.length();
        const normal = rest[first].distanceTo(rest[second]);
        helper.position.copy(a).add(b).multiplyScalar(0.5);
        helper.quaternion.copy(turn.setFromUnitVectors(UP, between.normalize()));
        const strength = Math.min(Math.max(1.9 - length / normal, 0), 1) * Math.min(Math.max(presence.current * 3 - 1.6, 0), 1);
        helper.scale.set(strength, length, strength);
        helper.updateMatrix();
        bondMesh.setMatrixAt(index, helper.matrix);
      });
      bondMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} scale={scale} position={[0, 0.12, 0]}>
      <instancedMesh key={atoms.length} ref={atomsRef} args={[undefined, undefined, atoms.length]} castShadow receiveShadow frustumCulled={false}>
        <sphereGeometry args={[1, 40, 28]} />
        <meshPhysicalMaterial metalness={look === 'real' ? 0.92 : 0.05} roughness={look === 'real' ? 0.22 : 0.32} clearcoat={0.6} clearcoatRoughness={0.2} />
      </instancedMesh>
      {bonds.length > 0 && (
        <instancedMesh key={`bonds-${bonds.length}`} ref={bondsRef} args={[undefined, undefined, bonds.length]} castShadow frustumCulled={false}>
          <cylinderGeometry args={[0.085, 0.085, 1, 14]} />
          <meshStandardMaterial color="#c9c4ba" roughness={0.4} side={DoubleSide} />
        </instancedMesh>
      )}
      {cell && (
        <mesh position={cell.center}>
          <boxGeometry args={cell.size} />
          <meshBasicMaterial color="#ffd27a" wireframe transparent opacity={0.0} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
