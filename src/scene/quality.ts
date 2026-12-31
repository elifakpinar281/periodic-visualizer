const isPhone = window.matchMedia('(pointer: coarse)').matches;

export const quality = {
  maxSharpness: Math.min(window.devicePixelRatio, 1.5),
  minSharpness: Math.min(window.devicePixelRatio, isPhone ? 0.9 : 0.7),
  edgeSamples: isPhone ? 2 : 4,
  shadowSize: isPhone ? 512 : 1024,
  shapeDetail: isPhone ? 0.5 : 0.7,
  electronDots: isPhone ? 24000 : 42000,
  electronPower: isPhone ? 1.35 : 1,
  textureSharpness: isPhone ? 2 : 4,
};

export const tableShadows = { isOutdated: true };