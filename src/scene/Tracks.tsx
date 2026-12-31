import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, Points, ShaderMaterial, Vector3 } from 'three';
import { useAppStore } from '../store';
import { playClick } from '../sound';

const TRACKS = 26;
const DROPS = 70; 

export function Tracks({ isSingle, color }: { isSingle: boolean; color: string }) {
  const pointsRef = useRef<Points>(null);
  const materialRef = useRef<ShaderMaterial>(null);
  const state = useRef({ next: 0.5, index: 0, lastTouch: 0, queue: 0 });
  const { positions, births, order } = useMemo(createDrops, []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uColor: { value: hexToVector(color) }, uHeight: { value: 800 } }), [color]);
  const touches = useAppStore((store) => store.touches);

  useFrame((frame) => {
    const points = pointsRef.current;
    const material = materialRef.current;
    if (!points || !material) {
      return;
    }
    const time = frame.clock.elapsedTime;
    const current = state.current;
    material.uniforms.uTime.value = time;
    material.uniforms.uHeight.value = frame.size.height * frame.gl.getPixelRatio();
    if (current.lastTouch !== touches) {
      current.lastTouch = touches;
      current.queue = touches === 0 ? 0 : isSingle ? 1 : 16;
      current.next = 0;
    }
    if (time < current.next) {
      return;
    }
    const isBusy = current.queue > 0;
    current.queue = Math.max(current.queue - 1, 0);
    current.next = time - Math.log(1 - Math.random()) * (isSingle ? 4 : isBusy ? 0.07 : 0.55);
    playClick();

    const direction = new Vector3().randomDirection();
    direction.y = direction.y * 0.45 + 0.08;
    direction.normalize();
    const start = isSingle ? new Vector3(0, -0.05, 0) : direction.clone().multiplyScalar(0.85);
    const length = isSingle ? 1.9 : 0.8 + Math.random() * 1.1;
    for (let i = 0; i < DROPS; i++) {
      const slot = current.index * DROPS + i;
      const share = i / DROPS;
      const spread = 0.012 + share * 0.012;
      positions[slot * 3] = start.x + direction.x * length * share + (Math.random() - 0.5) * spread;
      positions[slot * 3 + 1] = start.y + direction.y * length * share + (Math.random() - 0.5) * spread;
      positions[slot * 3 + 2] = start.z + direction.z * length * share + (Math.random() - 0.5) * spread;
      births[slot] = time;
    }
    current.index = (current.index + 1) % TRACKS;
    (points.geometry.attributes.position as BufferAttribute).needsUpdate = true;
    (points.geometry.attributes.aBirth as BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aBirth" args={[births, 1]} />
        <bufferAttribute attach="attributes-aOrder" args={[order, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={materialRef} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthWrite={false} />
    </points>
  );
}

function createDrops() {
  const count = TRACKS * DROPS;
  const order = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    order[i] = (i % DROPS) / DROPS;
  }
  return { positions: new Float32Array(count * 3), births: new Float32Array(count).fill(-100), order };
}

function hexToVector(hex: string): Vector3 {
  const part = (start: number) => parseInt(hex.slice(start, start + 2), 16) / 255;
  return new Vector3(part(1), part(3), part(5));
}

const vertexShader = /* glsl */ `
  attribute float aBirth;
  attribute float aOrder;
  uniform float uTime;
  uniform float uHeight;
  varying float vAlpha;
  void main() {
    float age = uTime - aBirth - aOrder * 0.06;
    vAlpha = step(0.0, age) * exp(-age * 1.1) * (1.0 - aOrder * 0.5);
    vec3 p = position;
    p.y -= max(age, 0.0) * 0.05;
    p.x += sin(p.y * 9.0 + age) * age * 0.012;
    vec4 seen = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * seen;
    gl_PointSize = (0.022 + max(age, 0.0) * 0.03) * uHeight / -seen.z;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float soft = smoothstep(0.5, 0.05, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(uColor * 1.5, soft * vAlpha * 0.75);
  }
`;
