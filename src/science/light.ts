import { Color } from 'three';

export function getWaveHue(wave: number): number {
  if (wave > 645) return 0; // red
  if (wave > 580) return ((645 - wave) / 65) * 58;
  if (wave > 490) return 60 + ((580 - wave) / 90) * 120;
  if (wave > 440) return 180 + ((490 - wave) / 50) * 60;
  return 240 + Math.min((440 - wave) / 50, 1) * 38;
}

export function getWaveColor(wave: number, target: Color): Color {
  return target.setHSL(getWaveHue(wave) / 360, 1, 0.52);
}
