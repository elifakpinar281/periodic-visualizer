import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Color, Group, ShaderMaterial, Vector3 } from 'three';
import { shellColors } from '../data/shellColors';
import { createCloud } from '../science/orbital';
import { useAppStore } from '../store';
import type { ChemicalElement } from '../types';
import { STAGE_Z } from './layout';
import { approach, pointer } from './pointer';
import { quality } from './quality';

export function ElectronCloud({ element, isVisible }: { element: ChemicalElement; isVisible: boolean }) {
  const subshell = useAppStore((state) => state.subshell);
  return <Dots key={`${element.symbol}-${subshell}`} element={element} only={subshell} isVisible={isVisible} />;
}

function Dots({ element, only, isVisible }: { element: ChemicalElement; only: string | null; isVisible: boolean }) {
  const groupRef = useRef<Group>(null);
  const materialRef = useRef<ShaderMaterial>(null);
  const presence = useRef(0);

  const { positions, colors } = useMemo(() => {
    const cloud = createCloud(element.number, element.fullConfiguration, only, quality.electronDots);
    const palette = shellColors.map((hex) => new Color(hex));
    const newColors = new Float32Array(cloud.points.length);
    cloud.shells.forEach((shell, index) => {
      const color = palette[shell - 1];
      newColors.set([color.r, color.g, color.b], index * 3);
    });
    return { positions: cloud.points.map((value) => (value / cloud.radius) * 1.2), colors: newColors };
  }, [element, only]);

  const uniforms = useMemo(
    () => ({ uPresence: { value: 0 }, uTime: { value: 0 }, uHeight: { value: 800 }, uRayStart: { value: new Vector3() }, uRay: { value: new Vector3() }, uSingle: { value: only ? 1 : 0 } }),
    [only],
  );

  useFrame((state, delta) => {
    const material = materialRef.current;
    if (!material) {
      return;
    }
    presence.current = approach(presence.current, isVisible ? 1 : 0, isVisible ? 2 : 6, Math.min(delta, 0.05));
    material.uniforms.uPresence.value = presence.current;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uHeight.value = state.size.height * state.gl.getPixelRatio();
    material.uniforms.uRayStart.value.copy(pointer.rayStart).sub(new Vector3(0, 0.12, STAGE_Z));
    material.uniforms.uRay.value.copy(pointer.rayDirection);
    if (groupRef.current) {
      groupRef.current.visible = presence.current > 0.01;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.12, 0]}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <shaderMaterial ref={materialRef} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} vertexColors transparent depthWrite={false} blending={AdditiveBlending} />
      </points>
      <mesh>
        <sphereGeometry args={[0.012, 16, 12]} />
        <meshBasicMaterial color={[4, 3.6, 3]} toneMapped={false} />
      </mesh>
    </group>
  );
}

const vertexShader = /* glsl */ `
  #define POWER ${quality.electronPower.toFixed(2)}
  uniform float uPresence, uTime, uHeight, uSingle;
  uniform vec3 uRayStart, uRay;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = color;
    float distance0 = length(position);
    float seed = fract(sin(dot(position, vec3(12.98, 78.23, 37.7))) * 43758.5);
    float blink = 0.55 + 0.45 * sin(uTime * (1.0 + seed * 2.5) + seed * 40.0);
    float arrive = smoothstep(0.0, 1.0, clamp(uPresence * 1.9 - distance0 * 0.55, 0.0, 1.0));
    vec3 p = position * mix(0.15, 1.0, arrive);
    vec3 away = p - uRayStart;
    away -= uRay * dot(away, uRay);
    float near = length(away);
    p += normalize(away + 0.0001) * 0.16 * exp(-near * near * 22.0);
    vec4 seen = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * seen;
    gl_PointSize = clamp((0.011 + seed * 0.008) * uHeight / -seen.z, 1.0, 26.0);
    vAlpha = arrive * blink * mix(clamp(distance0 * 1.5 + 0.12, 0.0, 1.0), 0.8, uSingle) * 0.62 * POWER;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float soft = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vColor, soft * vAlpha);
  }
`;