import { useEffect, useMemo, useRef, useState } from 'react';
import { Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Color, Group, MeshBasicMaterial, MeshPhysicalMaterial, PointLight } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { elements } from '../data/elements';
import { getLook } from '../data/looks';
import { getReaction } from '../data/reactions';
import { getPaint } from '../data/tableColors';
import { useAppStore } from '../store';
import type { ChemicalElement } from '../types';
import { setCursorLabel } from '../ui/cursorLabel';
import { getTilePosition } from './layout';
import { approach, pointer } from './pointer';
import { tableShadows } from './quality';
import { Room, WALL_Z } from './Room';
import { SurfaceMaterial } from './surfaceMaterial';
import { Wordmark } from './Wordmark';

const FONT = `${import.meta.env.BASE_URL}fonts/heros-bold.woff`;
const DEPTH = 0.34;
const MAX_SLIP = 18; 
const block = new RoundedBoxGeometry(0.93, 0.93, DEPTH, 4, 0.035);

export function Table() {
  const lightRef = useRef<PointLight>(null);

  useFrame((_state, delta) => {
    const light = lightRef.current;
    if (light && Math.abs(pointer.rayDirection.z) > 0.01) {
      const steps = (1.5 - pointer.rayStart.z) / pointer.rayDirection.z;
      light.position.x = approach(light.position.x, pointer.rayStart.x + pointer.rayDirection.x * steps, 9, delta);
      light.position.y = approach(light.position.y, pointer.rayStart.y + pointer.rayDirection.y * steps, 9, delta);
    }
  });

  return (
    <group>
      <pointLight ref={lightRef} position={[0, 0, 1.5]} intensity={0.7} distance={4} color="#fff3e0" />
      <Room />
      <Wordmark wallZ={WALL_Z} />
      {elements.map((element) => (
        <Tile key={element.symbol} element={element} />
      ))}
    </group>
  );
}

function getLetterColor(brightness: number) {
  return brightness > 0.3 ? '#131c17' : '#f2efe6';
}

function getBrightness(red: number, green: number, blue: number) {
  return red * 0.3 + green * 0.6 + blue * 0.1;
}

function Tile({ element }: { element: ChemicalElement }) {
  const groupRef = useRef<Group>(null);
  const labelRef = useRef<Group>(null);
  const [isHovered, setIsHovered] = useState(false);
  const select = useAppStore((state) => state.select);
  const position = getTilePosition(element);
  const look = useMemo(() => getLook(element), [element]);
  const isSolid = look.holder === 'none' || look.holder === 'ampoule' || look.holder === 'puddle';

  const paintColor = useAppStore((state) => getPaint(element, state.colorMode, state.tableTemperature, state.tableYear).color);
  const paintHeight = useAppStore((state) => getPaint(element, state.colorMode, state.tableTemperature, state.tableYear).height);
  const isDimmed = useAppStore((state) => state.highlight !== null && !state.highlight.includes(element.symbol));
  const isPointedAt = useAppStore((state) => state.focused === element.symbol || (state.highlight?.includes(element.symbol) ?? false));
  const shownColor = isDimmed ? '#94a392' : paintColor;
  const paint = useMemo(() => new Color(shownColor ?? '#ffffff'), [shownColor]);
  const isPainted = shownColor !== null;
  const isBareDark = look.holder === 'trace' || (isSolid && (look.hasRainbow || getBrightness(...look.color) < 0.3));
  const letterColor = getLetterColor(isPainted ? getBrightness(paint.r, paint.g, paint.b) : isBareDark ? 0 : 1);

  const material = useMemo(() => {
    if (isSolid) {
      const made = new SurfaceMaterial(look, 0.55, true);
      if (look.holder === 'puddle') {
        made.uniforms.uBump.value = 0.12;
        made.uniforms.uRoughness.value = 0.5;
      }
      made.envMapIntensity = look.isMetal ? 0.72 : 0.7;
      return made;
    }
    return new MeshPhysicalMaterial({
      color: look.holder === 'trace' ? '#26332d' : '#cfd8dc', roughness: look.holder === 'trace' ? 0.55 : 0.06,
      transparent: look.holder !== 'trace', opacity: look.holder === 'trace' ? 1 : 0.2, depthWrite: look.holder === 'trace',
      clearcoat: 1, clearcoatRoughness: 0.05,
    });
  }, [isSolid, look]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }
    const speed = 7 - (element.column + element.row) * 0.17;
    const height = isDimmed ? 0.35 : 1 + paintHeight * 5.5;
    const place = isHovered || isPointedAt ? 0.32 : 0;
    if (Math.abs(group.scale.z - height) > 0.003 || Math.abs(group.position.z - place) > 0.003) {
      tableShadows.isOutdated = true;
    }
    group.scale.z = approach(group.scale.z, height, speed, delta);
    group.position.z = approach(group.position.z, place, 10, delta);
    if (labelRef.current) {
      labelRef.current.position.z = (DEPTH / 2) * group.scale.z + group.position.z + (group.scale.z - 1) * (DEPTH / 2) + 0.006;
    }
    if (material instanceof SurfaceMaterial) {
      material.uniforms.uPaint.value.lerp(paint, 1 - Math.exp(-speed * delta));
      material.uniforms.uPaintAmount.value = approach(material.uniforms.uPaintAmount.value, isPainted ? 0.94 : 0, speed, delta);
      material.uniforms.uTime.value = state.clock.elapsedTime;
    } else {
      material.color.lerp(isPainted ? paint : new Color(look.holder === 'trace' ? '#26332d' : '#cfd8dc'), 1 - Math.exp(-speed * delta));
      if (look.holder !== 'trace') {
        material.opacity = approach(material.opacity, isPainted ? 0.96 : 0.2, speed, delta);
      }
    }
  });

  function handlePress(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation();
    const { clientX, clientY } = event;
    function handleRelease(release: PointerEvent) {
      const isDrag = Math.hypot(release.clientX - clientX, release.clientY - clientY) > MAX_SLIP;
      if (release.type === 'pointerup' && !isDrag && useAppStore.getState().openPaper === null) {
        setCursorLabel('');
        select(element.symbol);
      }
      window.removeEventListener('pointerup', handleRelease);
      window.removeEventListener('pointercancel', handleRelease);
    }
    window.addEventListener('pointerup', handleRelease);
    window.addEventListener('pointercancel', handleRelease);
  }

  return (
    <group position={position}>
      <group ref={groupRef}>
        <mesh
          geometry={block}
          material={material}
          position={[0, 0, DEPTH / 2]}
          castShadow={isSolid || look.holder === 'trace'}
          receiveShadow
          onPointerDown={handlePress}
          onPointerOver={(event) => {
            event.stopPropagation();
            setIsHovered(true);
            setCursorLabel(element.name);
          }}
          onPointerOut={() => {
            setIsHovered(false);
            setCursorLabel('');
          }}
        />
        {!isSolid && look.holder !== 'trace' && <TileGas element={element} isBright={isHovered || isPointedAt} isHidden={isPainted} />}
      </group>
      <group ref={labelRef}>
        <Text font={FONT} fontSize={0.36} letterSpacing={-0.01} color={letterColor} anchorX="left" anchorY="bottom" position={[-0.39, -0.42, DEPTH / 2]}>
          {element.symbol}
        </Text>
        <Text font={FONT} fontSize={0.15} color={letterColor} anchorX="left" anchorY="top" position={[-0.385, 0.385, DEPTH / 2]}>
          {element.number}
        </Text>
      </group>
    </group>
  );
}

function TileGas({ element, isBright, isHidden }: { element: ChemicalElement; isBright: boolean; isHidden: boolean }) {
  const materialRef = useRef<MeshBasicMaterial>(null);
  const color = useMemo(() => new Color(getReaction(element).color), [element]);
  useFrame((state, delta) => {
    if (materialRef.current) {
      const flicker = 1 + Math.sin(state.clock.elapsedTime * 23 + element.number) * 0.06;
      const goal = isHidden ? 0 : isBright ? 3.4 : 0.55;
      const power = approach(materialRef.current.userData.power ?? 0, goal, 8, delta);
      materialRef.current.userData.power = power;
      materialRef.current.color.copy(color).multiplyScalar(power * flicker);
      materialRef.current.opacity = Math.min(power + 0.15, 0.9);
    }
  });
  return (
    <mesh position={[0, 0.04, DEPTH / 2]} rotation={[0, 0, Math.PI / 2]}>
      <capsuleGeometry args={[0.055, 0.56, 6, 16]} />
      <meshBasicMaterial ref={materialRef} transparent toneMapped={false} />
    </mesh>
  );
}