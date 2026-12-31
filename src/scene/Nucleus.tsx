import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Group, InstancedMesh, Mesh, Object3D, Vector3 } from 'three';
import type { Isotope } from '../data/details';
import { useAppStore } from '../store';
import type { ChemicalElement } from '../types';
import { setCursorLabel } from '../ui/cursorLabel';
import { approach } from './pointer';

const PROTON = new Color('#8f2a22');
const NEUTRON = new Color('#d9d6ca');
const SECONDS = 3.2; 

function packBalls(count: number): Vector3[] {
  const balls: Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const height = 1 - (2 * (i + 0.5)) / count;
    const turn = i * 2.39996;
    const width = Math.sqrt(1 - height * height);
    const reach = Math.cbrt(count) * Math.cbrt(((i * 7919) % count) / count + 0.01) * 1.3;
    balls.push(new Vector3(Math.cos(turn) * width, height, Math.sin(turn) * width).multiplyScalar(reach));
  }
  const between = new Vector3();
  for (let round = 0; round < 70; round++) {
    for (const ball of balls) {
      ball.multiplyScalar(0.985);
    }
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        between.copy(balls[i]).sub(balls[j]);
        const distance = between.length();
        if (distance < 1.86) {
          between.multiplyScalar((1.86 - distance) / (2 * Math.max(distance, 0.001)));
          balls[i].add(between);
          balls[j].sub(between);
        }
      }
    }
  }
  return balls.sort((a, b) => a.length() - b.length()); 
}

export function Nucleus({ element, isotope, isVisible }: { element: ChemicalElement; isotope: Isotope; isVisible: boolean }) {
  const groupRef = useRef<Group>(null);
  const ballsRef = useRef<InstancedMesh>(null);
  const particleRef = useRef<Mesh>(null);
  const helper = useMemo(() => new Object3D(), []);
  const presence = useRef(0);
  const since = useRef(99);
  const [isHovered, setIsHovered] = useState(false);
  const decays = useAppStore((state) => state.decays);
  const letDecay = useAppStore((state) => state.letDecay);
  const count = isotope.mass;
  const isStable = isotope.halfLife === null;

  const { balls, isProton, changing } = useMemo(() => {
    const newBalls = packBalls(count);
    const newIsProton: boolean[] = [];
    let used = 0;
    for (let i = 0; i < count; i++) {
      const isNext = Math.floor(((i + 1) * element.number) / count) > used;
      newIsProton.push(isNext);
      used += isNext ? 1 : 0;
    }
    if (isotope.decay === 'A' && count > 4) {
      const wanted = [true, false, true, false];
      for (let k = 0; k < 4; k++) {
        const place = count - 4 + k;
        if (newIsProton[place] !== wanted[k]) {
          const other = newIsProton.findIndex((value, index) => index < count - 4 && value === wanted[k]);
          newIsProton[other] = !wanted[k];
          newIsProton[place] = wanted[k];
        }
      }
    }
    const isLosingNeutron = isotope.decay === 'B-' || isotope.decay === '2B-';
    return { balls: newBalls, isProton: newIsProton, changing: isStable ? -1 : newIsProton.lastIndexOf(!isLosingNeutron) };
  }, [count, element.number, isotope.decay, isStable]);

  const size = Math.min(0.92 / (Math.cbrt(count) * 1.12), 0.26);
  const reach = Math.cbrt(count) * 1.12;

  useEffect(() => {
    if (decays > 0) {
      since.current = 0;
    }
  }, [decays]);

  useEffect(() => {
    setCursorLabel(isHovered && isVisible ? (isStable ? 'shake it' : 'let it decay') : '');
    return () => setCursorLabel('');
  }, [isHovered, isVisible, isStable]);

  useFrame((state, delta) => {
    const mesh = ballsRef.current;
    const group = groupRef.current;
    if (!mesh || !group) {
      return;
    }
    presence.current = approach(presence.current, isVisible ? 1 : 0, isVisible ? 3 : 8, delta);
    group.visible = presence.current > 0.02;
    if (!group.visible) {
      return;
    }
    since.current += Math.min(delta, 0.05);
    const time = since.current;
    const isDecaying = !isStable && time < SECONDS;
    const back = Math.min(Math.max((time - SECONDS + 0.6) / 0.6, 0), 1); // everything returns at the end
    const shake = Math.max(1 - time / 0.9, 0) * (isStable ? 0.5 : 0.25);
    const clock = state.clock.elapsedTime;
    const color = new Color();

    for (let i = 0; i < count; i++) {
      helper.position.copy(balls[i]);
      const tremble = 0.045 + shake;
      helper.position.x += Math.sin(clock * 17 + i * 1.7) * tremble;
      helper.position.y += Math.sin(clock * 19 + i * 2.9) * tremble;
      helper.position.z += Math.sin(clock * 21 + i * 4.1) * tremble;
      let ballSize = presence.current;
      if (isDecaying && isotope.decay === 'A' && i >= count - 4) {
        const corner = i - (count - 4);
        const path = time * time * 9 + time * 6;
        helper.position.set(reach * 0.6 + path + (corner % 2) * 1.7, reach * 0.7 + path * 0.35 + (corner > 1 ? 1.7 : 0), corner === 1 || corner === 2 ? 0.9 : -0.6);
        if (time > SECONDS - 0.6) {
          helper.position.copy(balls[i]);
          ballSize = back;
        }
      }
      if (isDecaying && isotope.decay === 'SF') {
        const apart = Math.min(time * 1.2, 1) * (1 - back) * reach * 0.75;
        helper.position.x += helper.position.x > 0 ? apart : -apart;
      }
      helper.scale.setScalar(ballSize);
      helper.updateMatrix();
      mesh.setMatrixAt(i, helper.matrix);
      color.copy(isProton[i] ? PROTON : NEUTRON);
      if (i === changing && isDecaying && ['B-', '2B-', 'B+', 'EC'].includes(isotope.decay ?? '')) {
        color.lerp(isProton[i] ? NEUTRON : PROTON, Math.min(time * 3, 1) * (1 - back));
        color.multiplyScalar(1 + Math.max(1 - time * 1.5, 0) * 3);
      }
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    const particle = particleRef.current;
    if (particle) {
      const mode = isotope.decay ?? '';
      particle.visible = isDecaying && changing >= 0 && ['B-', '2B-', 'B+', 'EC'].includes(mode);
      if (particle.visible) {
        const way = mode === 'EC' ? Math.max(1 - time * 1.4, 0) * 3 : time * 7; // caught or thrown out
        particle.position.copy(balls[changing]).normalize().multiplyScalar(reach * (1 + way * 0.45));
        particle.visible = mode !== 'EC' || time < 0.72;
      }
    }
  });

  return (
    <group ref={groupRef} scale={size} position={[0, 0.1, 0]}>
      <instancedMesh key={count} ref={ballsRef} args={[undefined, undefined, count]} castShadow receiveShadow frustumCulled={false}>
        <sphereGeometry args={[1, 28, 20]} />
        <meshPhysicalMaterial roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.3} envMapIntensity={0.8} />
      </instancedMesh>
      <mesh ref={particleRef} visible={false}>
        <sphereGeometry args={[0.45, 20, 14]} />
        <meshStandardMaterial color="#1d3f9c" emissive="#2f63ff" emissiveIntensity={1.6} />
      </mesh>
      {isVisible && (
        <mesh
          onClick={(event) => {
            if (event.delta < 18) {
              event.stopPropagation();
              letDecay();
            }
          }}
          onPointerOver={() => setIsHovered(true)}
          onPointerOut={() => setIsHovered(false)}
        >
          <sphereGeometry args={[reach * 1.15, 16, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
