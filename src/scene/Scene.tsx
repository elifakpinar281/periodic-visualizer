import { Suspense, useEffect, useState } from 'react';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { NeutralToneMapping } from 'three';
import { findElement } from '../data/elements';
import { CameraRig } from './CameraRig';
import { Effects } from './Effects';
import { quality, speed } from './quality';
import { WALL_COLOR } from './Room';
import { Stage } from './Stage';
import { Studio } from './Studio';
import { Table } from './Table';

export function Scene() {
  const [shown, setShown] = useState<string | null>(null);
  const [sharpness, setSharpness] = useState(quality.maxSharpness);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoaded(true), 8000);
    return () => window.clearTimeout(timer);
  }, []);

  const saveWork = () => {
    speed.isSlow = true;
    setSharpness(quality.minSharpness);
  };

  return (
    <Canvas
      shadows="percentage"
      dpr={sharpness}
      camera={{ fov: 43.6, near: 0.05, far: 90, position: [0, 0, 2] }}
      gl={{ antialias: false, toneMapping: NeutralToneMapping, toneMappingExposure: 0.95 }}
      onCreated={({ gl }) => gl.domElement.setAttribute('aria-label', '3D view of the elements')}
    >
      {isLoaded && <PerformanceMonitor onDecline={saveWork} />}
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