import { Environment, Lightformer } from '@react-three/drei';

export function Studio() {
  return (
    <Environment resolution={512} frames={1}>
      <color attach="background" args={['#43474e']} />
      <Lightformer form="rect" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[7, 5, 1]} intensity={3.2} color="#fff8ef" />
      <Lightformer form="rect" position={[-6, 1.5, 2]} rotation-y={Math.PI / 2.4} scale={[2.2, 7, 1]} intensity={5} color="#ffffff" />
      <Lightformer form="rect" position={[-6.5, 1, -3]} rotation-y={Math.PI / 2} scale={[0.5, 6, 1]} intensity={7} color="#e8f0ff" />
      <Lightformer form="rect" position={[6, 2, 3]} rotation-y={-Math.PI / 2.2} scale={[4, 4, 1]} intensity={1.4} color="#ffe9d2" />
      <Lightformer form="rect" position={[4, 3, -6]} scale={[3, 5, 1]} intensity={2.4} color="#dfe9ff" />
      <Lightformer form="rect" position={[1, 2.6, 8]} rotation-y={Math.PI} scale={[10, 3.4, 1]} intensity={1.15} color="#ffffff" />
      <Lightformer form="rect" position={[-3, -2.4, 8]} rotation-y={Math.PI} scale={[7, 1.6, 1]} intensity={0.45} color="#ffe8cf" />
      <Lightformer form="rect" position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} intensity={1} color="#cfc8bc" />
    </Environment>
  );
}
