import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Group, Mesh, PointLight, Vector3 } from 'three';
import type { Look } from '../data/looks';
import type { Reaction } from '../data/reactions';
import { verbs } from '../data/verbs';
import { playSound } from '../sound';
import { useAppStore } from '../store';
import { setCursorLabel } from '../ui/cursorLabel';
import type { ChemicalElement } from '../types';
import { Ampoule } from './Ampoule';
import { Burst, bursts } from './Burst';
import type { BurstSettings } from './Burst';
import { Filings } from './Filings';
import { getGlow, getState } from './heat';
import { approach, pointer } from './pointer';
import { createShape } from './shapes';
import { addDent, SurfaceMaterial } from './surfaceMaterial';
import { Tracks } from './Tracks';

interface SpecimenProps {
  element: ChemicalElement;
  look: Look;
  reaction: Reaction;
  isVisible: boolean;
}

interface ActiveBurst {
  id: number;
  origin: Vector3;
}

function getBursts(reaction: Reaction): { settings: BurstSettings; color?: string }[] {
  switch (reaction.kind) {
    case 'sparks':
      return [{ settings: bursts.sparks }];
    case 'chips':
      return [{ settings: bursts.chips }];
    case 'flame':
      return [{ settings: bursts.flame, color: reaction.color }, { settings: bursts.smoke, color: '#8d8a86' }];
    case 'water':
      return [{ settings: bursts.flame, color: reaction.color }, { settings: bursts.spray }, { settings: { ...bursts.sparks, duration: 3, count: 260, spread: 0.95 }, color: reaction.color }, { settings: bursts.smoke, color: '#d9dcdf' }];
    case 'vapour':
      return [{ settings: bursts.vapour, color: reaction.color }];
    default:
      return [];
  }
}

export function Specimen({ element, look, reaction, isVisible }: SpecimenProps) {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const flashRef = useRef<PointLight>(null);
  const motion = useRef({ bounce: 0, flash: 0, dissolve: 1, warmth: 0, ripple: 0, dents: 0 });
  const [burstList, setBurstList] = useState<ActiveBurst[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  const touches = useAppStore((state) => state.touches);
  const touch = useAppStore((state) => state.touch);

  useEffect(() => {
    setCursorLabel(isHovered && isVisible ? verbs[reaction.kind] : '');
    return () => setCursorLabel('');
  }, [isHovered, isVisible, reaction.kind]);

  const isGas = look.holder === 'gas';
  const isTrace = look.holder === 'trace';
  const isLiquid = look.holder === 'puddle';
  const isInGlass = (look.holder === 'ampoule' && touches === 0) || look.holder === 'liquid' || isGas;
  const geometry = useMemo(() => createShape(look.form, element.number), [look.form, element.number]);
  const material = useMemo(() => new SurfaceMaterial(look, 0.62), [look]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  function handleClick(event: ThreeEvent<MouseEvent>) {
    if (event.delta > 18 || !isVisible) {
      return;
    }
    event.stopPropagation();
    touch();
    const state = motion.current;
    const origin = groupRef.current ? groupRef.current.worldToLocal(event.point.clone()) : event.point.clone();
    state.ripple = 1;
    playSound(reaction.kind, element);
    if (reaction.kind === 'dent') {
      state.bounce = 1;
      const local = meshRef.current ? meshRef.current.worldToLocal(event.point.clone()) : origin;
      addDent(material, state.dents, local);
      state.dents += 1;
    }
    if (reaction.kind === 'chips' || reaction.kind === 'sparks') {
      state.bounce = 0.7;
      state.flash = reaction.kind === 'sparks' ? 0.6 : 0;
    }
    if (reaction.kind === 'flame' || reaction.kind === 'water') {
      state.flash = 1;
      origin.set(0, -0.8, 0);
    }
    if (reaction.kind === 'vapour') {
      origin.set(0, -0.75, 0);
    }
    setBurstList((list) => [...list.slice(-1), { id: Date.now(), origin }]);
  }

  useFrame((frame, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const state = motion.current;
    const { temperature, sheet } = useAppStore.getState();
    const uniforms = material.uniforms;
    const time = frame.clock.elapsedTime;

    state.dissolve = approach(state.dissolve, isVisible ? 0 : 1.05, isVisible ? 2.6 : 3.4, delta);
    state.bounce = approach(state.bounce, 0, 5, delta);
    state.ripple = approach(state.ripple, 0, 1.4, delta);
    state.flash = approach(state.flash, 0, reaction.kind === 'sparks' ? 3 : 0.55, delta);
    uniforms.uDissolve.value = state.dissolve;
    uniforms.uTime.value = time;

    const isHeating = sheet === 'heat';
    const current = isHeating ? temperature : 293;
    getGlow(Math.max(current, state.flash > 0.3 && reaction.kind === 'flame' ? 1100 : 0), uniforms.uHeat.value);
    let melt = isLiquid || look.holder === 'liquid' ? 1 : 0;
    if (isHeating) {
      const matter = getState(temperature, element.melt, element.boil);
      melt = matter === 'solid' ? 0 : 1;
      state.dissolve = matter === 'gas' ? approach(state.dissolve, 1.05, 4, delta) : state.dissolve;
    }
    if (reaction.kind === 'ripple' && !isLiquid) {
      state.warmth = Math.min(Math.max(state.warmth + (isHovered ? 0.3 : -0.12) * delta, 0), 1);
      melt = Math.max(melt, state.warmth);
    }
    uniforms.uMelt.value = approach(uniforms.uMelt.value, melt, isLiquid ? 40 : 1.6, delta);
    if (pointer.isOnSpecimen) {
      uniforms.uRipple.value.set(pointer.onSpecimen.x, pointer.onSpecimen.y + 0.4, pointer.onSpecimen.z, Math.max(state.ripple, 0.12));
    } else {
      uniforms.uRipple.value.w = state.ripple;
    }

    if (groupRef.current) {
      groupRef.current.visible = state.dissolve < 1;
      groupRef.current.position.y = Math.sin(state.bounce * 9) * state.bounce * 0.05;
      groupRef.current.rotation.z = Math.sin(state.bounce * 14) * state.bounce * 0.03;
    }
    if (flashRef.current) {
      flashRef.current.intensity = state.flash * (18 + Math.sin(time * 31) * 5) * (isVisible ? 1 : 0);
    }
  });

  function rememberTouch(event: ThreeEvent<PointerEvent>) {
    if (meshRef.current) {
      pointer.onSpecimen.copy(meshRef.current.worldToLocal(event.point.clone()));
      pointer.isOnSpecimen = true;
    }
  }

  return (
    <group>
      <group ref={groupRef}>
        {!isGas && !isTrace && look.holder !== 'liquid' && (
          <mesh
            ref={meshRef}
            geometry={geometry}
            material={material}
            castShadow
            receiveShadow
            scale={isInGlass ? 0.42 : 1}
            position={isInGlass ? [0, -0.44, 0] : [0, 0, 0]}
            onClick={handleClick}
            onPointerMove={rememberTouch}
            onPointerOver={() => setIsHovered(true)}
            onPointerOut={() => {
              setIsHovered(false);
              pointer.isOnSpecimen = false;
            }}
          />
        )}
        {isInGlass && (
          <Ampoule
            kind={isGas ? 'gas' : look.holder === 'liquid' ? 'liquid' : 'solid'}
            color={isGas ? reaction.color : `rgb(${look.color.map((part) => Math.round(part ** 0.4545 * 255)).join(',')})`}
            canGlow={reaction.kind === 'discharge'}
            isColoured={element.symbol === 'F' || element.symbol === 'Cl'}
            isVisible={isVisible}
            onClick={handleClick}
            onHover={setIsHovered}
          />
        )}
        {isTrace && (
          <mesh position={[0, -0.05, 0]} onClick={handleClick} onPointerOver={() => setIsHovered(true)} onPointerOut={() => setIsHovered(false)}>
            <sphereGeometry args={[0.7, 16, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
      </group>
      <pointLight ref={flashRef} position={[0, 0.35, 0.5]} color={reaction.kind === 'sparks' ? '#ffd9a0' : reaction.color} intensity={0} distance={9} />
      {isVisible && reaction.kind === 'magnet' && <Filings />}
      {isVisible && (reaction.kind === 'decay' || element.symbol === 'U') && <Tracks isSingle={isTrace} color={reaction.color} />}
      {isVisible &&
        burstList.map((item) =>
          getBursts(reaction).map((burst, index) => (
            <Burst key={`${item.id}-${index}`} settings={burst.settings} color={burst.color} origin={item.origin} />
          )),
        )}
    </group>
  );
}
