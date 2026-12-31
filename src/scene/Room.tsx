import { useMemo, useRef, useState } from 'react';
import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { DirectionalLight, DoubleSide, LatheGeometry, MeshPhysicalMaterial, Object3D, RepeatWrapping, SpotLight, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { quality, tableShadows } from './quality';
import { Sunlight } from './sunlight';

export const WALL_Z = -0.2;
export const WALL_COLOR = '#b3bcb1';
const BENCH_Y = -6.35;

type Profile = [number, number][]; 

const flask: Profile = [[0, 0], [0.92, 0], [1, 0.08], [0.97, 0.2], [0.34, 1.75], [0.3, 1.95], [0.3, 2.5], [0.38, 2.58]];
const flaskLiquid: Profile = [[0, 0.04], [0.9, 0.05], [0.95, 0.12], [0.92, 0.22], [0.66, 0.85], [0, 0.85]];
const roundFlask: Profile = [[0, 0], [0.4, 0.06], [0.8, 0.38], [0.93, 0.92], [0.78, 1.42], [0.4, 1.76], [0.26, 1.95], [0.25, 2.9], [0.33, 2.97]];
const roundLiquid: Profile = [[0, 0.04], [0.38, 0.1], [0.76, 0.42], [0.88, 0.8], [0, 0.8]];
const weight: Profile = [[0, 0], [0.2, 0], [0.21, 0.02], [0.21, 0.34], [0.19, 0.37], [0.07, 0.39], [0.06, 0.46], [0.12, 0.52], [0.11, 0.6], [0, 0.62]];

function turnOnLathe(profile: Profile) {
  return new LatheGeometry(profile.map(([radius, height]) => new Vector2(radius, height)), 48);
}

export function Room() {
  const plaster = useTexture(`${import.meta.env.BASE_URL}surfaces/plaster-normal.webp`, (texture) => {
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(9, 5);
  });
  const [sunlight] = useState(() => new Sunlight());
  const [target] = useState(() => new Object3D());
  const skyRef = useRef<DirectionalLight>(null);
  const sunRef = useRef<SpotLight>(null);
  const bench = useMemo(() => new RoundedBoxGeometry(60, 0.5, 5, 3, 0.07), []);
  const shapes = useMemo(
    () => ({
      flask: turnOnLathe(flask), flaskLiquid: turnOnLathe(flaskLiquid), roundFlask: turnOnLathe(roundFlask), roundLiquid: turnOnLathe(roundLiquid),
      weight: turnOnLathe(weight),
    }),
    [],
  );
  const glass = useMemo(
    () => new MeshPhysicalMaterial({ color: '#7f988b', roughness: 0.03, transparent: true, opacity: 0.27, side: DoubleSide, depthWrite: false, envMapIntensity: 1.8, specularIntensity: 1 }),
    [],
  );

  useFrame((state) => {
    sunlight.draw(state.clock.elapsedTime);
    if (tableShadows.isOutdated && skyRef.current && sunRef.current) {
      skyRef.current.shadow.needsUpdate = true;
      sunRef.current.shadow.needsUpdate = true;
      tableShadows.isOutdated = false;
    }
  });

  return (
    <group>
      <primitive object={target} position={[1.2, -0.9, 0]} />
      <hemisphereLight args={['#f4f8ff', '#c4c3b4', 1.55]} />
      <directionalLight
        ref={skyRef}
        shadow-autoUpdate={false}
        position={[-8, 9, 12]}
        intensity={0.95}
        color="#eef4ff"
        castShadow
        shadow-mapSize={[quality.shadowSize, quality.shadowSize]}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={10}
        shadow-camera-bottom={-11}
        shadow-camera-far={40}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-radius={9}
      />
      <spotLight
        ref={sunRef}
        shadow-autoUpdate={false}
        target={target}
        position={[-15, 10, 19]}
        angle={0.46}
        penumbra={0}
        decay={0}
        intensity={2.1}
        color="#ffe9c8"
        map={sunlight.texture}
        castShadow
        shadow-mapSize={[quality.shadowSize * 2, quality.shadowSize * 2]}
        shadow-camera-near={8}
        shadow-camera-far={48}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={2}
      />

      <mesh position={[0, 0, WALL_Z]} receiveShadow>
        <planeGeometry args={[90, 50]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.95} normalMap={plaster} normalScale={[0.15, 0.15]} envMapIntensity={0.25} />
      </mesh>
      <mesh geometry={bench} position={[0, BENCH_Y - 0.25, WALL_Z + 2.5]} receiveShadow castShadow>
        <meshStandardMaterial color="#1d2622" roughness={0.34} normalMap={plaster} normalScale={[0.06, 0.06]} envMapIntensity={0.55} />
      </mesh>

      <group position={[-8.55, BENCH_Y, 1.15]}>
        <mesh geometry={shapes.flask} material={glass} renderOrder={2} castShadow />
        <mesh geometry={shapes.flaskLiquid}>
          <meshPhysicalMaterial color="#0640a8" roughness={0.12} transparent opacity={0.93} envMapIntensity={0.5} />
        </mesh>
      </group>
      <group position={[9.05, BENCH_Y + 0.12, 0.95]}>
        <mesh geometry={shapes.roundFlask} material={glass} renderOrder={2} castShadow />
        <mesh geometry={shapes.roundLiquid}>
          <meshPhysicalMaterial color="#9a3a00" roughness={0.12} transparent opacity={0.93} envMapIntensity={0.5} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[0.5, 0.13, 16, 48]} />
          <meshStandardMaterial color="#a27a4c" roughness={0.95} />
        </mesh>
      </group>
      {[0.55, 0.75, 1, 1.25].map((size, index) => (
        <mesh key={size} geometry={shapes.weight} position={[5.2 + index * 0.52 + size * 0.1, BENCH_Y, 2.9 - (index % 2) * 0.12]} scale={size} castShadow receiveShadow>
          <meshStandardMaterial color="#c79a45" metalness={1} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );
}