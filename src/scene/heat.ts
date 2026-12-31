import { Color } from 'three';

export function getGlow(temperature: number, target: Color): Color {
  if (temperature < 750) {
    return target.setRGB(0, 0, 0);
  }
  const t = temperature / 100;
  const red = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332;
  const green = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755;
  const blue = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  const clean = (value: number) => (Math.min(Math.max(value, 0), 255) / 255) ** 2.2;
  const power = Math.min(((temperature - 750) / 900) ** 1.9, 5.5);
  return target.setRGB(clean(red), clean(green), clean(blue)).multiplyScalar(power);
}

export type State = 'solid' | 'liquid' | 'gas';

export function getState(temperature: number, melt: number | null, boil: number | null): State {
  if (boil !== null && temperature >= boil) {
    return 'gas';
  }
  if (melt !== null && temperature >= melt) {
    return melt === boil ? 'gas' : 'liquid';
  }
  return 'solid';
}
