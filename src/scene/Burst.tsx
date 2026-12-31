import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Color, NormalBlending, ShaderMaterial, Vector3 } from 'three';
import { FLOOR_Y } from './shapes';

export interface BurstSettings {
  count: number;
  speed: number;
  gravity: number; 
  drag: number;
  life: number; 
  duration: number;
  size: number;
  spread: number; 
  up: number;
  turbulence: number;
  isGlowing: boolean;
  isFlake: boolean;
  colors: [string, string]; 
  power: number;
}

export const bursts: Record<'sparks' | 'chips' | 'flame' | 'smoke' | 'spray' | 'vapour', BurstSettings> = {
  sparks: { count: 420, speed: 5.5, gravity: -5, drag: 1.1, life: 0.9, duration: 0.7, size: 0.05, spread: 0.03, up: 0.35, turbulence: 0, isGlowing: true, isFlake: true, colors: ['#fff6df', '#ff6a1a'], power: 5 },
  chips: { count: 150, speed: 2.6, gravity: -7, drag: 0.5, life: 1.7, duration: 0.04, size: 0.05, spread: 0.08, up: 0.5, turbulence: 0, isGlowing: false, isFlake: true, colors: ['#f2f4f7', '#8a8d92'], power: 1 },
  flame: { count: 2400, speed: 0.8, gravity: 5.2, drag: 1.4, life: 1.05, duration: 4.2, size: 0.62, spread: 1.02, up: 0.9, turbulence: 0.55, isGlowing: true, isFlake: false, colors: ['#ffffff', '#ffffff'], power: 0.85 },
  smoke: { count: 260, speed: 0.6, gravity: 1.1, drag: 0.8, life: 3, duration: 3.8, size: 1, spread: 0.8, up: 0.95, turbulence: 0.7, isGlowing: false, isFlake: false, colors: ['#ffffff', '#ffffff'], power: 0.1 },
  spray: { count: 360, speed: 2.4, gravity: -6, drag: 0.6, life: 0.8, duration: 3, size: 0.03, spread: 0.95, up: 0.7, turbulence: 0, isGlowing: false, isFlake: true, colors: ['#ffffff', '#cfe3ff'], power: 1 },
  vapour: { count: 520, speed: 0.4, gravity: 0.8, drag: 1.1, life: 3.4, duration: 4.5, size: 0.8, spread: 1, up: 0.7, turbulence: 0.8, isGlowing: false, isFlake: false, colors: ['#ffffff', '#ffffff'], power: 0.3 },
};

interface BurstProps {
  settings: BurstSettings;
  color?: string;
  origin: Vector3;
}

export function Burst({ settings, color, origin }: BurstProps) {
  const materialRef = useRef<ShaderMaterial>(null);
  const startRef = useRef<number | null>(null);

  const { seeds, positions } = useMemo(() => createSeeds(settings.count), [settings.count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOrigin: { value: origin.clone() },
      uSpeed: { value: settings.speed },
      uGravity: { value: settings.gravity },
      uDrag: { value: settings.drag },
      uLife: { value: settings.life },
      uDuration: { value: settings.duration },
      uSize: { value: settings.size },
      uSpread: { value: settings.spread },
      uUp: { value: settings.up },
      uTurbulence: { value: settings.turbulence },
      uFlake: { value: settings.isFlake ? 1 : 0 },
      uStart: { value: new Color(color ?? settings.colors[0]) },
      uEnd: { value: new Color(color ?? settings.colors[1]) },
      uPower: { value: settings.power },
      uHeight: { value: 800 },
    }),
    [settings, color, origin],
  );

  useEffect(() => {
    startRef.current = null;
  }, [uniforms]);

  useFrame((state) => {
    const material = materialRef.current;
    if (!material) {
      return;
    }
    startRef.current ??= state.clock.elapsedTime;
    material.uniforms.uTime.value = state.clock.elapsedTime - startRef.current;
    material.uniforms.uHeight.value = state.size.height * state.gl.getPixelRatio();
    material.visible = material.uniforms.uTime.value < settings.duration + settings.life;
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 4]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={settings.isGlowing ? AdditiveBlending : NormalBlending}
      />
    </points>
  );
}

function createSeeds(count: number) {
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < seeds.length; i++) {
    seeds[i] = Math.random();
  }
  return { seeds, positions: new Float32Array(count * 3) };
}

const vertexShader = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime, uSpeed, uGravity, uDrag, uLife, uDuration, uSize, uSpread, uUp, uTurbulence, uFlake, uHeight;
  uniform vec3 uOrigin;
  varying float vAge;
  varying float vSeed;
  void main() {
    float life = uLife * (0.55 + aSeed.w * 0.6);
    float age = uTime - aSeed.z * uDuration;
    vAge = age / life;
    vSeed = aSeed.w;
    float turn = aSeed.x * 6.2832;
    float rise = mix(aSeed.y * 2.0 - 1.0, 0.35 + aSeed.y * 0.65, uUp);
    vec3 direction = vec3(cos(turn) * sqrt(max(1.0 - rise * rise, 0.0)), rise, sin(turn) * sqrt(max(1.0 - rise * rise, 0.0)));
    float t = max(age, 0.0);
    vec3 p = uOrigin;
    float across = sqrt(fract(aSeed.x * 91.7 + aSeed.w));
    if (uSpread > 0.7) across = 0.55 + 0.45 * across; // around an object, not inside it
    p.xz += vec2(cos(turn * 7.0), sin(turn * 7.0)) * uSpread * across;
    p += direction * uSpeed * (0.35 + aSeed.w * 0.9) * (1.0 - exp(-uDrag * t)) / uDrag;
    p.y += 0.5 * uGravity * t * t * (uGravity > 0.0 ? 0.6 : 1.0);
    p.x += sin(p.y * 4.0 + uTime * 3.0 + aSeed.x * 20.0) * uTurbulence * t * 0.25;
    p.z += cos(p.y * 3.4 + uTime * 2.6 + aSeed.y * 20.0) * uTurbulence * t * 0.25;
    if (uGravity > 0.0 && uFlake < 0.5) p.xz = mix(p.xz, uOrigin.xz, clamp(vAge, 0.0, 1.0) * 0.45 * (1.0 - uTurbulence * 0.8));
    if (uGravity < 0.0 && p.y < ${FLOOR_Y.toFixed(2)}) p.y = ${FLOOR_Y.toFixed(2)} + 0.01;
    vec4 seen = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * seen;
    float grow = uFlake > 0.5 ? 1.0 - vAge * 0.5 : 0.35 + vAge * 0.9;
    float shown = step(0.0, vAge) * step(vAge, 1.0);
    gl_PointSize = shown * uSize * grow * (0.6 + aSeed.y * 0.8) * uHeight / -seen.z;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uStart, uEnd;
  uniform float uPower, uFlake, uTime;
  varying float vAge;
  varying float vSeed;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float fade = (1.0 - vAge) * smoothstep(0.0, 0.12, vAge);
    vec3 color = mix(uStart, uEnd, vAge);
    if (uFlake > 0.5) {
      float a = vSeed * 40.0 + uTime * (6.0 + vSeed * 12.0);
      vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
      if (abs(q.x) + abs(q.y) * (1.6 + vSeed * 2.0) > 0.42) discard;
      float glint = 0.45 + 0.9 * pow(abs(sin(a * 1.7)), 5.0);
      gl_FragColor = vec4(color * uPower * glint, 1.0 - vAge * vAge);
    } else {
      float soft = smoothstep(0.5, 0.0, length(p));
      gl_FragColor = vec4(color * max(uPower, 0.35), soft * soft * fade * (uPower < 0.4 ? uPower : 0.24));
    }
  }
`;
