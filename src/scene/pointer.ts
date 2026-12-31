import { Vector2, Vector3 } from 'three';

export const pointer = {
  screen: new Vector2(0, 0),
  rayStart: new Vector3(),
  rayDirection: new Vector3(0, 0, -1),
  onSpecimen: new Vector3(0, 0.3, 0.8), 
  isOnSpecimen: false,
};

export const curtain = { value: 1 };

export function approach(current: number, goal: number, speed: number, delta: number): number {
  return goal + (current - goal) * Math.exp(-speed * delta);
}
