import { Suspense, useState } from 'react';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { NeutralToneMapping } from 'three';
import { findElement } from '../data/elements';
import { CameraRig } from './CameraRig';
import { Effects } from './Effects';
import { WALL_COLOR } from './Room';
import { Stage } from './Stage';
import { Studio } from './Studio';
import { Table } from './Table';

const MAX_SHARPNESS = Math.min(window.devicePixelRatio, 2);

export function Scene() {
  const [shown, setShown] = useState<string | null>(null);
  const [sharpness, setSharpness] = useState(MAX_SHARPNESS);

  return (
    <Canvas
      shadows="percentage"
      dpr={sharpness}
      camera={{ fov: 43.6, near: 0.05, far: 90, position: [0, 0, 2] }}
      gl={{ antialias: false, toneMapping: NeutralToneMapping, toneMappingExposure: 0.95 }}
      onCreated={({ gl }) => gl.domElement.setAttribute('aria-label', '3D view of the elements')}
    >
      <PerformanceMonitor onDecline={() => setSharpness((value) => Math.max(value * 0.8, Math.min(MAX_SHARPNESS, 0.85)))} />
      <color key={shown ?? 'table'} attach="background" args={[WALL_COLOR]} />
      {shown !== null && <fog key={shown} attach="fog" args={[WALL_COLOR, 8, 24]} />}
      <CameraRig onArrive={setShown} />
      <Studio />
      <Suspense fallback={null}>
        <group visible={shown === null}>
          <Table />
        </group>
        {shown !== null && <Stage key={shown} element={findElement(shown)} />}
      </Suspense>
      <Effects />
    </Canvas>
  );
}
