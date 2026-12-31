import { useMemo, useRef } from 'react';
import { Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { ExtrudeGeometry, Group, MeshStandardMaterial } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import wordmark from '../data/wordmark.json';
import { tableShadows } from './quality';

const SIZE = 1.42;
const LINE = 1.36;
const LEFT = -6.7;
const TOP = 3.3;
const HANDWRITING = `${import.meta.env.BASE_URL}fonts/nanum-pen-script-latin-400-normal.woff`;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Wordmark({ wallZ }: { wallZ: number }) {
  const groupRef = useRef<Group>(null);
  const timeRef = useRef(reducedMotion ? 99 : 0);
  const material = useMemo(() => new MeshStandardMaterial({ color: '#24352d', roughness: 0.5, metalness: 0.1, envMapIntensity: 0.6 }), []);

  const letters = useMemo(() => {
    const loader = new SVGLoader();
    return wordmark.letters.map((letter) => {
      const paths = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${letter.path}"/></svg>`).paths;
      const shapes = paths.flatMap((path) => path.toShapes());
      const geometry = new ExtrudeGeometry(shapes, { depth: 0.13 * wordmark.em, bevelSize: 8, bevelThickness: 10, bevelSegments: 2, curveSegments: 8 });
      const scale = SIZE / wordmark.em;
      geometry.scale(scale, scale, scale);
      return { geometry, x: LEFT + letter.x * SIZE, y: TOP - letter.line * LINE };
    });
  }, []);

  useFrame((_state, delta) => {
    if (timeRef.current > 100) {
      return;
    }
    timeRef.current += Math.min(delta, 0.5);
    if (timeRef.current < 6) {
      tableShadows.isOutdated = true;
    }
    groupRef.current?.children.forEach((letter, index) => {
      const time = Math.min(Math.max((timeRef.current - 2.5 - index * 0.055) / 0.5, 0), 1);
      const left = Math.pow(1 - time, 3);
      letter.visible = time > 0;
      letter.position.z = wallZ + left * 2.6;
      letter.rotation.z = left * (index % 2 === 0 ? 0.35 : -0.35);
    });
  });

  return (
    <group>
      <group ref={groupRef}>
        {letters.map((letter, index) => (
          <mesh key={index} geometry={letter.geometry} material={material} position={[letter.x, letter.y, wallZ]} castShadow receiveShadow />
        ))}
      </group>
      <Text font={HANDWRITING} fontSize={0.46} lineHeight={0.92} color="#2b3b34" anchorX="left" anchorY="middle" rotation={[0, 0, 0.05]} position={[0.75, 3.45, wallZ + 0.01]}>
        {'just click one\nto pick it up'}
      </Text>
    </group>
  );
}