import { Color, MeshPhysicalMaterial, RepeatWrapping, TextureLoader, Vector3, Vector4 } from 'three';
import type { Texture } from 'three';
import type { Look, Surface } from '../data/looks';
import { quality } from './quality';

const loader = new TextureLoader();
const cache = new Map<string, Texture>();

function loadSurface(name: string): Texture {
  let texture = cache.get(name);
  if (!texture) {
    texture = loader.load(`${import.meta.env.BASE_URL}surfaces/${name}.webp`);
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.anisotropy = quality.textureSharpness;
    cache.set(name, texture);
  }
  return texture;
}

export function preloadSurface(surface: Surface) {
  loadSurface(`${surface}-normal`);
  loadSurface(`${surface}-detail`);
}

export const MAX_DENTS = 6;

export interface SurfaceUniforms {
  uNormalMap: { value: Texture };
  uDetailMap: { value: Texture };
  uScale: { value: number };
  uBump: { value: number };
  uRoughness: { value: number };
  uTarnish: { value: Color };
  uTarnishAmount: { value: number };
  uPaint: { value: Color };
  uPaintAmount: { value: number };
  uMelt: { value: number };
  uHeat: { value: Color };
  uDissolve: { value: number };
  uDents: { value: Vector4[] };
  uRainbow: { value: number };
  uRipple: { value: Vector4 };
  uTime: { value: number };
}

export class SurfaceMaterial extends MeshPhysicalMaterial {
  uniforms: SurfaceUniforms;

  constructor(look: Look, scale: number, isSimple = false) {
    super({
      color: new Color(look.color[0], look.color[1], look.color[2]),
      metalness: look.isMetal ? 1 : 0,
      roughness: 1,
      envMapIntensity: look.isMetal ? 1 : 0.8,
      ...(look.hasRainbow ? { iridescence: 1, iridescenceIOR: 2.1, iridescenceThicknessMinimum: 100, iridescenceThicknessMaximum: 400 } : {}),
      ...(look.isMetal ? {} : { clearcoat: look.surface === 'glassy' ? 0.7 : 0, clearcoatRoughness: 0.15 }),
    });
    const dents: Vector4[] = [];
    for (let i = 0; i < MAX_DENTS; i++) {
      dents.push(new Vector4(0, 0, 0, 0));
    }
    this.uniforms = {
      uNormalMap: { value: loadSurface(`${look.surface}-normal`) },
      uDetailMap: { value: loadSurface(`${look.surface}-detail`) },
      uScale: { value: scale },
      uBump: { value: look.bump },
      uRoughness: { value: look.roughness },
      uTarnish: { value: new Color(look.tarnish) },
      uTarnishAmount: { value: look.tarnishAmount },
      uPaint: { value: new Color('#ffffff') },
      uPaintAmount: { value: 0 },
      uMelt: { value: 0 },
      uHeat: { value: new Color(0, 0, 0) },
      uDissolve: { value: 0 },
      uDents: { value: dents },
      uRainbow: { value: look.hasRainbow ? 1 : 0 },
      uRipple: { value: new Vector4(0, 1, 0, 0) },
      uTime: { value: 0 },
    };
    this.customProgramCacheKey = () => `surface-${isSimple}-${look.hasRainbow}-${look.isMetal}-${look.surface === 'glassy'}`;
    this.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      const head = isSimple ? `#define SIMPLE\n${fragmentHead}` : fragmentHead;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${vertexHead}`)
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${vertexNormal}`)
        .replace('#include <begin_vertex>', `vec3 transformed = shapedPosition;\n vWaveNormal = shapedNormal;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${head}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n${fragmentColor}`)
        .replace('#include <roughnessmap_fragment>', fragmentRoughness)
        .replace('#include <normal_fragment_maps>', fragmentNormal)
        .replace('#include <emissivemap_fragment>', fragmentHeat)
        .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n${fragmentRainbow}`);
    };
  }
}

export function addDent(material: SurfaceMaterial, index: number, point: Vector3) {
  material.uniforms.uDents.value[index % MAX_DENTS].set(point.x, point.y, point.z, 0.09);
}

const vertexHead = /* glsl */ `
  uniform float uMelt;
  uniform vec4 uDents[${MAX_DENTS}];
  uniform vec4 uRipple;
  uniform float uTime;
  varying vec3 vRest;
  varying vec3 vRestNormal;
  varying vec3 vWaveNormal;
  varying float vLiquid;
`;

const vertexNormal = /* glsl */ `
  vec3 shapedPosition = position;
  vec3 shapedNormal = objectNormal;
  vRest = position;
  vRestNormal = objectNormal;

  for (int i = 0; i < ${MAX_DENTS}; i++) {
    vec3 away = position - uDents[i].xyz;
    float distance2 = dot(away, away) / 0.035;
    float push = uDents[i].w * exp(-distance2);
    shapedPosition -= normal * push;
    shapedNormal = normalize(shapedNormal - (away - normal * dot(away, normal)) * push * 55.0);
  }

  float corner = length(position * vec3(0.8, 1.0, 0.8));
  float melted = smoothstep(0.0, 1.0, clamp(uMelt * 1.7 - (1.25 - corner) * 0.7, 0.0, 1.0));
  vec3 direction = normalize(position + vec3(0.0, 0.12, 0.0));
  vec3 drop = direction * vec3(1.12, 0.62, 1.12);
  drop.y += -0.85 + 0.6;
  drop.y = max(drop.y, -0.85);
  vec3 dropNormal = normalize(direction / vec3(1.12, 0.62, 1.12));
  float ring = distance(direction, normalize(uRipple.xyz + 0.0001));
  float wave = uRipple.w * sin(ring * 22.0 - uTime * 14.0) * exp(-ring * 2.2);
  float calm = 0.012 * sin(direction.x * 7.0 + uTime * 1.3) * sin(direction.z * 6.0 + uTime);
  drop += dropNormal * (wave * 0.05 + calm);
  dropNormal = normalize(dropNormal + cross(dropNormal, vec3(0.3, 1.0, 0.2)) * wave * 0.9);
  shapedPosition = mix(shapedPosition, drop, melted);
  shapedNormal = normalize(mix(shapedNormal, dropNormal, melted));
  vLiquid = melted;
  objectNormal = shapedNormal;
`;

const fragmentHead = /* glsl */ `
  uniform sampler2D uNormalMap;
  uniform sampler2D uDetailMap;
  uniform float uScale;
  uniform float uBump;
  uniform float uRoughness;
  uniform vec3 uTarnish;
  uniform float uTarnishAmount;
  uniform vec3 uPaint;
  uniform float uPaintAmount;
  uniform vec3 uHeat;
  uniform float uDissolve;
  uniform float uRainbow;
  uniform mat3 normalMatrix;
  varying vec3 vRest;
  varying vec3 vRestNormal;
  varying vec3 vWaveNormal;
  varying float vLiquid;

  vec3 sideWeights(vec3 n) {
    vec3 w = pow(abs(n), vec3(7.0));
    return w / (w.x + w.y + w.z);
  }
  vec3 lookUp(sampler2D map, vec3 p, vec3 w) {
    return texture2D(map, p.zy).rgb * w.x + texture2D(map, p.xz).rgb * w.y + texture2D(map, p.xy).rgb * w.z;
  }
  vec3 lookUpNormal(vec3 p, vec3 w) {
    vec2 a = texture2D(uNormalMap, p.zy).rg * 2.0 - 1.0;
    vec2 b = texture2D(uNormalMap, p.xz).rg * 2.0 - 1.0;
    vec2 c = texture2D(uNormalMap, p.xy).rg * 2.0 - 1.0;
    return vec3(0.0, a.y, a.x) * w.x + vec3(b.x, 0.0, b.y) * w.y + vec3(c.x, c.y, 0.0) * w.z;
  }
`;

const fragmentColor = /* glsl */ `
  vec3 sides = sideWeights(normalize(vRestNormal));
  vec3 spot = vRest * uScale;
  vec3 detail = lookUp(uDetailMap, spot, sides);
  #ifdef SIMPLE
    vec3 micro = detail;
  #else
    vec3 micro = lookUp(uDetailMap, spot * 5.7 + 0.37, sides);
  #endif
  if (uDissolve > 0.001) {
    float threshold = detail.r * 0.55 + micro.r * 0.45;
    if (threshold < uDissolve * 1.15 - 0.05) discard;
  }
  float solid = 1.0 - vLiquid;
  float hollow = smoothstep(0.62, 0.12, detail.r * 0.7 + micro.r * 0.3) * uTarnishAmount * solid;
  diffuseColor.rgb *= mix(1.0, mix(0.72, 1.05, detail.b) * mix(0.9, 1.05, micro.b), solid);
  diffuseColor.rgb = mix(diffuseColor.rgb, uTarnish, hollow);
  diffuseColor.rgb = mix(diffuseColor.rgb, uPaint, uPaintAmount);
`;

const fragmentRoughness = /* glsl */ `
  float roughnessFactor = roughness * uRoughness * mix(detail.g, micro.g, 0.4) * mix(1.0, 0.62, metalness);
  roughnessFactor = mix(roughnessFactor, 0.8, hollow * 0.9);
  roughnessFactor = mix(roughnessFactor, 0.05, vLiquid * 0.95);
  roughnessFactor = mix(roughnessFactor, 0.6, uPaintAmount);
`;

const fragmentNormal = /* glsl */ `
  #ifdef SIMPLE
    vec3 bend = lookUpNormal(spot, sides) * 1.12;
  #else
    vec3 bend = lookUpNormal(spot, sides) + lookUpNormal(spot * 5.7 + 0.37, sides) * 0.5;
  #endif
  vec3 shaped = normalize(normalize(vWaveNormal) + bend * uBump * 0.62 * solid * (1.0 - uPaintAmount * 0.75));
  normal = normalize(normalMatrix * shaped) * faceDirection;
`;

const fragmentHeat = /* glsl */ `
  totalEmissiveRadiance += uHeat * mix(mix(0.45, 1.15, detail.r), 0.9, vLiquid);
  if (uDissolve > 0.001) {
    float rim = smoothstep(0.1, 0.0, detail.r * 0.55 + micro.r * 0.45 - (uDissolve * 1.15 - 0.05));
    totalEmissiveRadiance += diffuseColor.rgb * rim * 2.5;
  }
`;

const fragmentRainbow = /* glsl */ `
  #ifdef USE_IRIDESCENCE
    material.iridescence = uRainbow * solid * (1.0 - uPaintAmount);
    material.iridescenceThickness = 160.0 + 330.0 * (0.5 + 0.5 * sin(vRest.x * 2.6 + vRest.y * 4.3 + sin(vRest.z * 3.1) * 1.3)) + detail.r * 40.0;
  #endif
`;