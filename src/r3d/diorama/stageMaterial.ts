/** The one material of the stage: every triangle says what it is (paint, card edge, shadow, sunbeam, grass, sky), so all of it is one draw, painted back to front with no depth test. */

import {
  CustomBlending,
  AddEquation,
  DoubleSide,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  type Texture,
} from 'three';

import { AIR } from './diorama.data';

export const KIND = { paint: 0, plain: 1, cast: 2, blob: 3, ray: 4, grass: 5 } as const;

const VERTEX = /* glsl */ `
attribute vec4 tint;
attribute vec2 what;
varying vec2 vUv;
varying vec4 vTint;
varying vec2 vWhat;
void main() {
  vUv = uv;
  vTint = tint;
  vWhat = what;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uAtlas;
uniform sampler2D uGrass;
uniform vec3 uHaze;
uniform vec3 uShadow;
varying vec2 vUv;
varying vec4 vTint;
varying vec2 vWhat;
void main() {
  float kind = vWhat.x;
  vec4 c;
  if (kind < 0.5) {
    c = texture2D(uAtlas, vUv);
    c = vec4(min(c.rgb * vTint.rgb, 1.0), c.a * vTint.a);
  } else if (kind < 1.5) {
    c = vTint;
  } else if (kind < 2.5) {
    float a = texture2D(uAtlas, vUv, 1.4).a;
    c = vec4(uShadow, smoothstep(0.1, 0.9, a) * vTint.a);
  } else if (kind < 3.5) {
    float r = clamp(1.0 - length(vUv), 0.0, 1.0);
    c = vec4(uShadow, r * r * (3.0 - 2.0 * r) * vTint.a);
  } else if (kind < 4.5) {
    float side = 1.0 - abs(vUv.x);
    gl_FragColor = vec4(vTint.rgb * vTint.a * side * side * vUv.y, 0.0);
    return;
  } else {
    // Two sizes of the same tile, so the lawn never shows its repeat; the stripes come from the first.
    vec3 g = texture2D(uGrass, vUv).rgb;
    float wide = texture2D(uGrass, vUv.yx * 0.23 + 0.31).g;
    c = vec4(g * vTint.rgb * (0.9 + 0.2 * wide), 1.0);
  }
  c.rgb = mix(c.rgb, uHaze, vWhat.y);
  gl_FragColor = vec4(c.rgb * c.a, c.a);
}`;

export function stageMaterial(atlas: Texture, grass: Texture): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uAtlas: { value: atlas },
      uGrass: { value: grass },
      uHaze: { value: AIR.haze },
      uShadow: { value: AIR.shadow },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: DoubleSide,
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });
}
