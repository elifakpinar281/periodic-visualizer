import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { AdditiveBlending, Color, LatheGeometry, Mesh, ShaderMaterial, Vector2, Vector3 } from 'three';
import { useAppStore } from '../store';
import { approach, pointer } from './pointer';

interface AmpouleProps {
  kind: 'gas' | 'liquid' | 'solid';
  color: string;
  canGlow: boolean;
  isColoured: boolean;
  isVisible: boolean;
  onClick: (event: ThreeEvent<MouseEvent>) => void;
  onHover: (isHovered: boolean) => void;
}

const LENGTH = 2.5;
const RADIUS = 0.5;

function createGlass(): LatheGeometry {
  const outline: Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const angle = (i / 14) * (Math.PI / 2);
    outline.push(new Vector2(Math.sin(angle) * RADIUS, -LENGTH / 2 - Math.cos(angle) * RADIUS * 0.7));
  }
  for (let i = 1; i <= 22; i++) {
    const share = i / 22;
    const shoulder = 1 - share * share * (3 - 2 * share);
    outline.push(new Vector2(RADIUS * (0.09 + 0.91 * shoulder), LENGTH / 2 - 0.25 + share * 0.75));
  }
  outline.push(new Vector2(0.06, LENGTH / 2 + 0.62), new Vector2(0, LENGTH / 2 + 0.68));
  return new LatheGeometry(outline, 72);
}

export function Ampoule({ kind, color, canGlow, isColoured, isVisible, onClick, onHover }: AmpouleProps) {
  const glass = useMemo(createGlass, []);
  const glassRef = useRef<Mesh>(null);
  const plasmaRef = useRef<ShaderMaterial>(null);
  const power = useRef(0);
  const touches = useAppStore((state) => state.touches);
  const lastTouch = useRef(0);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPower: { value: 0 }, uColor: { value: new Color(color) }, uTouch: { value: new Vector3() }, uNear: { value: 0 } }),
    [color],
  );

  useFrame((state, delta) => {
    if (lastTouch.current !== touches) {
      lastTouch.current = touches;
      power.current = touches > 0 ? 2.4 : 0;
    }
    const plasma = plasmaRef.current;
    if (plasma) {
      const idle = pointer.isOnSpecimen ? 1.5 : 0.95;
      power.current = approach(power.current, isVisible ? idle : 0, 1.3, delta);
      plasma.uniforms.uTime.value = state.clock.elapsedTime;
      plasma.uniforms.uPower.value = power.current;
      plasma.uniforms.uTouch.value.lerp(pointer.onSpecimen, 1 - Math.exp(-12 * delta));
      plasma.uniforms.uNear.value = approach(plasma.uniforms.uNear.value, pointer.isOnSpecimen ? 1 : 0, 6, delta);
    }
  });

  return (
    <group position={[-0.1, -0.35, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <mesh
        ref={glassRef}
        geometry={glass}
        castShadow={kind !== 'gas'}
        onClick={onClick}
        onPointerMove={(event) => {
          if (glassRef.current) {
            pointer.onSpecimen.copy(glassRef.current.worldToLocal(event.point.clone()));
            pointer.isOnSpecimen = true;
          }
        }}
        onPointerOver={() => onHover(true)}
        onPointerOut={() => {
          onHover(false);
          pointer.isOnSpecimen = false;
        }}
      >
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.13} roughness={0.02} metalness={0} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={1.7} specularIntensity={1} depthWrite={false} />
      </mesh>
      {canGlow && (
        <mesh>
          <capsuleGeometry args={[RADIUS * 0.9, LENGTH * 0.82, 12, 48]} />
          <shaderMaterial ref={plasmaRef} uniforms={uniforms} vertexShader={plasmaVertex} fragmentShader={plasmaFragment} transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
        </mesh>
      )}
      {canGlow &&
        [-1, 1].map((end) => (
          <mesh key={end} position={[0, end * LENGTH * 0.47, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.16, 32]} />
            <meshStandardMaterial color="#b9b2a6" metalness={1} roughness={0.35} />
          </mesh>
        ))}
      {isColoured && (
        <mesh>
          <capsuleGeometry args={[RADIUS * 0.93, LENGTH * 0.85, 12, 48]} />
          <meshBasicMaterial color={color} transparent opacity={0.34} depthWrite={false} />
        </mesh>
      )}
      {kind === 'liquid' && <LiquidFill color={color} />}
    </group>
  );
}

function LiquidFill({ color }: { color: string }) {
  return (
    <group>
      <mesh castShadow>
        <cylinderGeometry args={[RADIUS * 0.95, RADIUS * 0.95, LENGTH * 0.96, 64, 1, false, 0, Math.PI]} />
        <meshPhysicalMaterial color={color} roughness={0.04} clearcoat={1} side={2} />
      </mesh>
      <mesh rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[RADIUS * 1.9, LENGTH * 0.96]} />
        <meshPhysicalMaterial color={color} roughness={0.03} clearcoat={1} side={2} />
      </mesh>
      <mesh>
        <capsuleGeometry args={[RADIUS * 0.94, LENGTH * 0.84, 12, 48]} />
        <meshBasicMaterial color="#8a2f0a" transparent opacity={0.36} depthWrite={false} />
      </mesh>
    </group>
  );
}

const plasmaVertex = /* glsl */ `
  varying vec3 vPlace;
  varying vec3 vNormalView;
  varying vec3 vToEye;
  void main() {
    vPlace = position;
    vec4 seen = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vToEye = normalize(-seen.xyz);
    gl_Position = projectionMatrix * seen;
  }
`;

const plasmaFragment = /* glsl */ `
  uniform float uTime, uPower, uNear;
  uniform vec3 uColor, uTouch;
  varying vec3 vPlace;
  varying vec3 vNormalView;
  varying vec3 vToEye;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  float noise(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(hash(i), hash(i + 1.0), f) * 2.0 - 1.0; }
  float wander(float x, float seed) {
    return noise(x * 2.3 + uTime * 1.3 + seed) * 0.5 + noise(x * 6.1 - uTime * 2.7 + seed * 3.0) * 0.28 + noise(x * 15.0 + uTime * 7.0 + seed * 7.0) * 0.09;
  }
  void main() {
    float facing = max(dot(normalize(vNormalView), vToEye), 0.0);
    vec3 axis = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
    float across = dot(vNormalView, normalize(cross(axis, vToEye)));
    float along = vPlace.y;
    float body = pow(facing, 0.7) * (0.5 + 0.12 * noise(along * 3.0 - uTime * 3.0));
    float ends = smoothstep(1.32, 0.95, abs(along));
    float pull = exp(-pow((along - uTouch.y) * 2.2, 2.0)) * uNear;
    float touchSide = clamp(-uTouch.x * 2.0, -1.0, 1.0);
    float threads = 0.0;
    for (int i = 0; i < 4; i++) {
      float seed = float(i) * 17.3;
      float path = mix(wander(along, seed) * 0.62 * ends, touchSide * 0.8, pull * 0.85);
      float gap = abs(across - path);
      threads += 0.012 / (gap * gap * 14.0 + 0.0035) * 0.16 * (0.7 + 0.3 * noise(uTime * 19.0 + seed));
    }
    vec3 color = uColor * body * 0.8 + mix(uColor, vec3(1.0), 0.35) * threads * ends * (0.35 + uNear * 0.5);
    gl_FragColor = vec4(color * uPower * 1.6, 1.0);
  }
`;
