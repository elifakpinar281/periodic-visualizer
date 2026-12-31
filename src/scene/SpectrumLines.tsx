import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import { AdditiveBlending, Color, Group, ShaderMaterial } from 'three';
import { getWaveColor } from '../science/light';
import { approach, pointer } from './pointer';
import { SMALL_SCREEN } from './layout';

interface SpectrumLinesProps {
  lines: [number, number][];
  isVisible: boolean;
}

export function SpectrumLines({ lines, isVisible }: SpectrumLinesProps) {
  const groupRef = useRef<Group>(null);
  const presence = useRef(0);
  const materials = useRef<(ShaderMaterial | null)[]>([]);
  const isSmall = useThree((state) => state.size.width < SMALL_SCREEN);
  const width = isSmall ? 3.4 : 5.6;
  const items = useMemo(
    () => lines.map(([wave, strength]) => ({ wave, strength, uniforms: { uColor: { value: getWaveColor(wave, new Color()) }, uPower: { value: 0 } } })),
    [lines],
  );

  useFrame((state, delta) => {
    presence.current = approach(presence.current, isVisible ? 1 : 0, isVisible ? 1.4 : 6, Math.min(delta, 0.05));
    if (groupRef.current) {
      groupRef.current.visible = presence.current > 0.01;
    }
    items.forEach((item, index) => {
      const place = (item.wave - 385) / (785 - 385);
      const lit = Math.min(Math.max(presence.current * 2.2 - place * 1.1, 0), 1);
      const nearness = Math.exp(-(((pointer.screen.x * 0.5 + 0.62 - place) * 9) ** 2));
      const flicker = 1 + Math.sin(state.clock.elapsedTime * 13 + index * 5) * 0.05;
      const material = materials.current[index];
      if (material) {
        material.uniforms.uPower.value = lit * (0.25 + item.strength / 11) * flicker * (1 + nearness * 0.8);
      }
    });
  });

  return (
    <Billboard ref={groupRef} position={[0, 0.5, 0]}>
      <group position={[0, 0, -2.2]}>
        {items.map((item, index) => (
          <mesh key={item.wave} position={[((item.wave - 385) / 400 - 0.5) * width, 0, index * 0.001]}>
            <planeGeometry args={[0.5, 4.6]} />
            <shaderMaterial
              ref={(material) => {
                materials.current[index] = material;
              }}
              uniforms={item.uniforms}
              vertexShader={`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`}
              fragmentShader={`uniform vec3 uColor; uniform float uPower; varying vec2 vUv;
                void main() {
                  float x = abs(vUv.x - 0.5) * 2.0;
                  float line = exp(-x * x * 900.0) * 3.2 + exp(-x * 9.0) * 0.2;
                  float ends = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
                  gl_FragColor = vec4(uColor * line * ends * uPower, 1.0);
                }`}
              transparent
              depthWrite={false}
              blending={AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </Billboard>
  );
}
