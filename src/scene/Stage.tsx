import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Fog, Mesh, MeshStandardMaterial, Object3D, SpotLight } from 'three';
import { findIsotope } from '../data/details';
import { getLook } from '../data/looks';
import { getReaction } from '../data/reactions';
import { recipes } from '../data/recipes';
import { spectra } from '../data/spectra';
import { findStructure, getElementStructure } from '../data/structures';
import { useAppStore } from '../store';
import type { ChemicalElement } from '../types';
import { AtomLattice } from './AtomLattice';
import { isDarkScene } from './darkness';
import { ElectronCloud } from './ElectronCloud';
import { STAGE_Z } from './layout';
import { Nucleus } from './Nucleus';
import { approach, pointer } from './pointer';
import { quality } from './quality';
import { WALL_COLOR } from './Room';
import { FLOOR_Y } from './shapes';
import { Specimen } from './Specimen';
import { SpectrumLines } from './SpectrumLines';
import { Sunlight } from './sunlight';

export function Stage({ element }: { element: ChemicalElement }) {
  const sheet = useAppStore((state) => state.sheet);
  const recipeName = useAppStore((state) => state.recipeName);
  const look = useMemo(() => getLook(element), [element]);
  const reaction = useMemo(() => getReaction(element), [element]);
  const own = useMemo(() => getElementStructure(element.symbol), [element.symbol]);
  const recipe = recipes.find((item) => item.name === recipeName);
  const mixed = useMemo(() => (recipe ? findStructure(recipe.structureId) : null), [recipe]);
  const isotopeMass = useAppStore((state) => state.isotope);
  const isotope = findIsotope(element.symbol, isotopeMass);
  const lines = spectra[element.symbol];

  const isCombined = sheet === 'combine' && mixed !== null;
  const isMicro = (sheet === 'crystal' && own !== null) || sheet === 'electrons' || sheet === 'nucleus' || isCombined;
  const isDark = isDarkScene(element, sheet);

  return (
    <group position={[0, 0, STAGE_Z]}>
      <Backdrop element={element} isDark={isDark} isFlying={isMicro} />
      <Specimen element={element} look={look} reaction={reaction} isVisible={!isMicro} />
      {own && <AtomLattice structure={own.structure} look="real" entrance="grow" isVisible={sheet === 'crystal'} isLoose={own.isGas} />}
      {(sheet === 'electrons' || sheet === 'crystal' || sheet === 'light') && <ElectronCloud element={element} isVisible={sheet === 'electrons'} />}
      <Nucleus key={isotope.mass} element={element} isotope={isotope} isVisible={sheet === 'nucleus'} />
      {lines && <SpectrumLines lines={lines} isVisible={sheet === 'light'} />}
      {mixed && recipe && <AtomLattice key={recipe.name} structure={mixed} look="kit" entrance="collide" isVisible={isCombined} isLoose={false} />}
    </group>
  );
}

function Backdrop({ element, isDark, isFlying }: { element: ChemicalElement; isDark: boolean; isFlying: boolean }) {
  const floorRef = useRef<Mesh>(null);
  const keyRef = useRef<SpotLight>(null);
  const isEmpty = getLook(element).holder === 'trace'; 
  const [target] = useState(() => new Object3D()); 
  const [sunTarget] = useState(() => new Object3D());
  const sunRef = useRef<SpotLight>(null);
  const [sunlight] = useState(() => new Sunlight());
  const tint = useMemo(() => new Color(WALL_COLOR).multiplyScalar(0.95), []);
  const night = useMemo(() => {
    const reaction = getReaction(element);
    const look = getLook(element);
    const hasColour = ['flame', 'water', 'discharge', 'vapour'].includes(reaction.kind);
    const hue = { h: 0, s: 0, l: 0 };
    (hasColour ? new Color(reaction.color) : new Color(...look.color)).getHSL(hue);
    return new Color().setHSL(hue.h, Math.min(hue.s, 0.4) * 0.8, 0.075);
  }, [element]);
  const current = useMemo(() => tint.clone(), [tint]);
  const frameRef = useRef(0);

  useFrame(({ scene, clock }, delta) => {
    sunlight.draw(clock.elapsedTime);
    frameRef.current += 1;
    if (sunRef.current) {
      sunRef.current.shadow.needsUpdate = frameRef.current % 3 === 1;
      sunRef.current.intensity = approach(sunRef.current.intensity, isDark ? 0 : 1.15, 2.6, delta);
    }
    current.lerp(isDark ? night : tint, 1 - Math.exp(-2.6 * delta));
    if (scene.background instanceof Color) {
      scene.background.copy(current);
    }
    if (scene.fog instanceof Fog) {
      scene.fog.color.copy(current);
    }
    if (floorRef.current) {
      (floorRef.current.material as MeshStandardMaterial).color.copy(current).multiplyScalar(1.6);
    }
    const key = keyRef.current;
    if (key) {
      key.shadow.needsUpdate = frameRef.current % 2 === 1;
      key.position.x = approach(key.position.x, pointer.screen.x * 3.5 - 2.6, 4, delta);
      key.position.y = approach(key.position.y, 3.6 + pointer.screen.y * 1.4, 4, delta);
      key.intensity = approach(key.intensity, isDark ? 6 : 17, 3, delta);
    }
  });

  return (
    <group>
      <mesh ref={floorRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, 0]} receiveShadow>
        <circleGeometry args={[26, 64]} />
        <meshStandardMaterial roughness={0.82} envMapIntensity={0.3} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y + 0.003, 0]} scale={isFlying ? 2.2 : 2.9}>
        <planeGeometry />
        <shaderMaterial
          transparent
          depthWrite={false}
          vertexShader="varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
          fragmentShader={`varying vec2 vUv; void main() { float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(0.0, 0.0, 0.0, ${isEmpty ? '0.0' : isFlying ? '0.35' : '0.93'} * pow(smoothstep(1.0, 0.12, d), 1.5)); }`}
          key={String(isFlying)}
        />
      </mesh>
      <primitive object={target} position={[0, -0.25, 0]} />
      <primitive object={sunTarget} position={[0.4, FLOOR_Y, -1]} />
      <spotLight
        ref={sunRef}
        target={sunTarget}
        position={[-8, 7.5, -5]}
        angle={0.52}
        penumbra={0}
        decay={0}
        intensity={0}
        color="#ffe6c0"
        map={sunlight.texture}
        castShadow
        shadow-autoUpdate={false}
        shadow-mapSize={[quality.shadowSize, quality.shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={3}
      />
      <spotLight ref={keyRef} target={target} position={[1, 3, 4]} angle={0.5} penumbra={1} intensity={0} color="#fff2e2" castShadow shadow-autoUpdate={false} shadow-mapSize={[quality.shadowSize, quality.shadowSize]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={4} />
    </group>
  );
}