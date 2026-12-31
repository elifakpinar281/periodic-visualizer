import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh, Object3D, Vector3 } from 'three';
import { pointer } from './pointer';
import { FLOOR_Y } from './shapes';
import { STAGE_Z } from './layout';

const COUNT = 1500;

interface Filing {
  place: Vector3;
  size: number;
  direction: Vector3;
}

export function Filings() {
  const meshRef = useRef<InstancedMesh>(null);
  const axis = useRef(new Vector3(1, 0.1, 0));
  const helper = useMemo(() => new Object3D(), []);
  const filings = useMemo(() => {
    const list: Filing[] = [];
    for (let i = 0; i < COUNT; i++) {
      const angle = i * 2.39996;
      const distance = 1.02 + Math.sqrt(i / COUNT) * 1.9;
      list.push({
        place: new Vector3(Math.cos(angle) * distance, FLOOR_Y + 0.012, Math.sin(angle) * distance),
        size: 0.6 + ((i * 37) % 100) / 120,
        direction: new Vector3(1, 0, 0),
      });
    }
    return list;
  }, []);

  useFrame((_state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }
    const steps = (FLOOR_Y - pointer.rayStart.y) / Math.min(pointer.rayDirection.y, -0.05);
    const goal = new Vector3(pointer.rayStart.x + pointer.rayDirection.x * steps, 0, pointer.rayStart.z - STAGE_Z + pointer.rayDirection.z * steps);
    if (goal.lengthSq() > 0.01) {
      axis.current.lerp(goal.normalize(), 1 - Math.exp(-2.5 * delta)).normalize();
    }
    const field = new Vector3();
    filings.forEach((filing, index) => {
      const outward = filing.place.clone().setY(0).normalize();
      field.copy(outward).multiplyScalar(3 * axis.current.dot(outward)).sub(axis.current);
      const distance = filing.place.length();
      field.y = Math.abs(axis.current.dot(outward)) * 2.2 * Math.max(1.75 - distance, 0); // they stand up near the poles
      filing.direction.lerp(field.normalize(), 1 - Math.exp(-7 * delta)).normalize();
      helper.position.copy(filing.place);
      helper.position.y += filing.direction.y * 0.045 * filing.size;
      helper.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), filing.direction);
      helper.scale.set(1, filing.size, 1);
      helper.updateMatrix();
      mesh.setMatrixAt(index, helper.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]} castShadow frustumCulled={false}>
      <cylinderGeometry args={[0.0035, 0.0075, 0.1, 5]} />
      <meshStandardMaterial color="#6d6a66" metalness={1} roughness={0.45} />
    </instancedMesh>
  );
}
