import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { HalfFloatType, Vector2, WebGLRenderTarget } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { curtain } from './pointer';
import { useAppStore } from '../store';
import { quality, speed } from './quality';

const lensShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uCurtain: { value: 1 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uCurtain;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453); }
    void main() {
      vec2 fromMiddle = vUv - 0.5;
      float split = dot(fromMiddle, fromMiddle) * 0.0035;
      vec3 color = vec3(
        texture2D(tDiffuse, vUv + fromMiddle * split).r,
        texture2D(tDiffuse, vUv).g,
        texture2D(tDiffuse, vUv - fromMiddle * split).b);
      color *= 1.0 - dot(fromMiddle, fromMiddle) * 0.26;
      color += (hash(vUv * 900.0) - 0.5) * 0.018;
      color = mix(color, vec3(0.702, 0.737, 0.694), uCurtain);
      gl_FragColor = vec4(color, 1.0);
    }
  `,
};

export function Effects() {
  const { gl, scene, camera, size } = useThree();

  const { composer, bloom, lens } = useMemo(() => {
    const target = new WebGLRenderTarget(size.width, size.height, { type: HalfFloatType, samples: quality.edgeSamples });
    const newComposer = new EffectComposer(gl, target);
    newComposer.addPass(new RenderPass(scene, camera));
    const newBloom = new UnrealBloomPass(new Vector2(size.width / 2, size.height / 2), 0.2, 0.5, 2.4);
    newComposer.addPass(newBloom);
    newComposer.addPass(new OutputPass());
    const newLens = new ShaderPass(lensShader);
    newComposer.addPass(newLens);
    return { composer: newComposer, bloom: newBloom, lens: newLens };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera]);

  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio());
    composer.setSize(size.width, size.height);
    bloom.setSize((size.width * gl.getPixelRatio()) / 2, (size.height * gl.getPixelRatio()) / 2);
  }, [composer, bloom, gl, size]);

  useEffect(() => () => composer.dispose(), [composer]);

  useFrame((state, delta) => {
    if (composer.renderer.getPixelRatio() !== state.gl.getPixelRatio()) {
      composer.setPixelRatio(state.gl.getPixelRatio());
      bloom.setSize((size.width * state.gl.getPixelRatio()) / 2, (size.height * state.gl.getPixelRatio()) / 2);
    }
    bloom.enabled = !speed.isSlow || useAppStore.getState().selected !== null;
    lens.uniforms.uTime.value = state.clock.elapsedTime % 10;
    lens.uniforms.uCurtain.value = curtain.value;
    composer.render(delta);
  }, 1);

  return null;
}