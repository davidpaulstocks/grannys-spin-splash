/** The one material of the stage: every triangle says what it is (paint, card edge, shadow, sunbeam, grass, prop, blade, speck, leaf, cloud), so all of it is one draw, painted back to front with no depth test. The wind, the drifting specks and the clouds are all the shader's, driven by one time. */

import {
  CustomBlending,
  AddEquation,
  DoubleSide,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  type Texture,
} from 'three';

import { PLAIN_STAGE } from '../light/lightRules';
import type { StageLight } from '../light/lightRows.data';
import { GRADE } from '../look/air/air.data';
import { NO_GRADE, type StageGrade } from '../look/air/gradeRules';
import { PAPER } from '../theatre/theatre.data';

export const KIND = {
  paint: 0,
  plain: 1,
  cast: 2,
  blob: 3,
  ray: 4,
  grass: 5,
  prop: 6,
  blade: 7,
  mote: 8,
  leaf: 9,
  cloud: 10,
  /** The ground look's baked sheet (plants, stones, fence weathering, decals): src/r3d/look/ground/. */
  look: 11,
} as const;

const VERTEX = /* glsl */ `
attribute vec4 tint;
attribute vec4 what;
uniform float uTime;
uniform float uAmp;
uniform float uSway;
uniform vec4 uBox;
varying vec2 vUv;
varying vec4 vTint;
varying vec4 vWhat;
varying float vFade;
void main() {
  vUv = uv;
  vTint = tint;
  vWhat = what;
  vFade = 1.0;
  vec3 p = position;
  int k = int(what.x + 0.5);
  float gust = 0.65 + 0.35 * sin(uTime * 0.43 + p.x * 0.0021) + 0.2 * sin(uTime * 1.3 + p.x * 0.006);
  if (k == 6) {
    p.x += sin(uTime * 1.05 + what.w + p.y * 0.003) * what.z * uAmp * gust;
  } else if (k == 7) {
    p.x += sin(uTime * 1.8 + what.w + p.x * 0.004) * what.z * uAmp * 1.6 * gust;
    p.y -= abs(sin(uTime * 1.8 + what.w)) * what.z * uAmp * 0.12;
  } else if (k == 11) {
    p.x += sin(uTime * 1.35 + what.w + p.x * 0.005) * what.z * uAmp * gust;
  } else if (k == 4) {
    p.x += sin(uTime * 0.17 + what.w) * uAmp * 2.4;
  } else if (k == 8 || k == 9) {
    // uBox: floor y, the field's height, its half width (all as seen on the play plane) and the eye's distance. 'what.z' is the size, 'what.w' the seed's angle.
    float k0 = 1.0 / (1.0 - p.z / uBox.w);
    float sd = what.w / 6.2832;
    float life = (k == 8) ? 0.012 + 0.02 * fract(sd * 7.1) : 0.02 + 0.03 * fract(sd * 5.3);
    float t = fract(sd * 3.7 + uTime * life);
    float y = (k == 8) ? t : 1.0 - t;
    p.y = uBox.x + y * uBox.y / k0;
    float hw = uBox.z / k0;
    p.x += sin(uTime * (0.25 + 0.4 * fract(sd * 13.0)) + what.w) * hw * 0.07 + uTime * uAmp * 0.45 * (0.5 + gust) * (k == 9 ? 1.0 : 0.4);
    p.x = mod(p.x + hw, 2.0 * hw) - hw;
    vFade = smoothstep(0.0, 0.14, t) * smoothstep(1.0, 0.8, t);
    float a = (k == 9) ? uTime * (1.2 + fract(sd * 3.1)) + what.w : 0.0;
    float sq = (k == 9) ? 0.35 + 0.65 * abs(cos(a * 0.7)) : 1.0;
    vec2 c = vec2(uv.x * what.z, uv.y * what.z * (k == 9 ? 0.55 : 1.0) * sq);
    float ca = cos(a);
    float sa = sin(a);
    p.xy += vec2(c.x * ca - c.y * sa, c.x * sa + c.y * ca);
  }
  // Card on a stick: whatever stands leans a little about its foot, each depth in its own time. The sky (what.z below 0) and what lies on the ground do not.
  if (uSway > 0.0 && (k == 0 || k == 1 || k == 6) && what.z >= 0.0)
    p.x += sin(uTime * ${((Math.PI * 2) / PAPER.swayS).toFixed(4)} + p.z * 0.006) * uSway * (p.y - uBox.x) / uBox.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uAtlas;
uniform sampler2D uGrass;
uniform sampler2D uProps;
uniform sampler2D uLook;
uniform vec3 uHaze;
uniform vec3 uShadow;
uniform vec3 uSun;
uniform vec3 uSky;
uniform vec3 uRay;
uniform float uRim;
uniform float uTime;
// The film's colour (look/air): x is on (1) or off (0), y the saturation kept, z..w the luma the lights begin and end at.
uniform vec4 uGrade;
uniform vec3 uGradeLight;
uniform vec3 uGradeDark;
uniform vec3 uFar;
varying vec2 vUv;
varying vec4 vTint;
varying vec4 vWhat;
varying float vFade;

// The cut edge: where the picture, seen blurred, thins out.
vec3 cut(sampler2D art, vec3 c) {
  float a = texture2D(art, vUv, ${PAPER.rimBias.toFixed(2)}).a;
  return c * mix(vec3(1.0), vec3(${PAPER.rimInk.join(', ')}), uRim * smoothstep(0.97, 0.6, a));
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return s;
}

void main() {
  int k = int(vWhat.x + 0.5);
  vec4 c;
  if (k == 0) {
    bool open = vWhat.z < 0.0;
    c = texture2D(uAtlas, vUv);
    if (uRim > 0.0 && !open) c.rgb = cut(uAtlas, c.rgb);
    c = vec4(min(c.rgb * vTint.rgb * (open ? uSky : uSun), 1.0), c.a * vTint.a);
  } else if (k == 1) {
    c = vec4(vTint.rgb * uSun, vTint.a);
  } else if (k == 2) {
    float a = texture2D(uAtlas, vUv, 1.4).a;
    c = vec4(uShadow, smoothstep(0.1, 0.9, a) * vTint.a);
  } else if (k == 3) {
    float r = clamp(1.0 - length(vUv), 0.0, 1.0);
    c = vec4(uShadow, r * r * (3.0 - 2.0 * r) * vTint.a);
  } else if (k == 4) {
    float side = 1.0 - abs(vUv.x);
    float breathe = 0.78 + 0.22 * sin(uTime * 0.55 + vWhat.w * 3.0);
    gl_FragColor = vec4(vTint.rgb * uRay * vTint.a * side * side * vUv.y * breathe, 0.0);
    return;
  } else if (k == 5) {
    // Two sizes of the same tile, so the lawn never shows its repeat; the stripes come from the first.
    vec3 g = texture2D(uGrass, vUv).rgb;
    float wide = texture2D(uGrass, vUv.yx * 0.23 + 0.31).g;
    c = vec4(g * vTint.rgb * uSun * (0.9 + 0.2 * wide), 1.0);
  } else if (k == 6) {
    c = texture2D(uProps, vUv);
    if (uRim > 0.0) c.rgb = cut(uProps, c.rgb);
    c = vec4(min(c.rgb * vTint.rgb * uSun, 1.0), c.a * vTint.a);
  } else if (k == 7) {
    c = vec4(vTint.rgb * uSun, vTint.a);
  } else if (k == 8) {
    float r = clamp(1.0 - length(vUv), 0.0, 1.0);
    float tw = 0.65 + 0.35 * sin(uTime * 2.1 + vWhat.w * 9.0);
    c = vec4(vTint.rgb, r * r * vTint.a * vFade * tw);
  } else if (k == 9) {
    vec2 q = vec2(vUv.x, vUv.y * 1.9);
    float d = length(q);
    float vein = smoothstep(0.1, 0.0, abs(vUv.y * 1.2) - 0.02 * (1.0 - vUv.x));
    vec3 col = mix(vTint.rgb, vTint.rgb * 0.72, step(0.0, vUv.y));
    c = vec4(mix(col, vec3(0.2, 0.3, 0.28), smoothstep(0.78, 0.92, d)), smoothstep(1.0, 0.82, d) * vTint.a * vFade);
    c.rgb = mix(c.rgb, c.rgb * 0.8, vein * 0.5);
  } else if (k == 11) {
    c = texture2D(uLook, vUv);
    c = vec4(min(c.rgb * vTint.rgb * uSun, 1.0), c.a * vTint.a);
  } else {
    // Clouds: slow, soft towers with a shaded underside. 'what.w' is the deck's speed.
    vec2 q = vec2(vUv.x * 2.2 + uTime * vWhat.w * 0.004, vUv.y * 1.5);
    float band = 1.0 - abs(vUv.y - 0.55) * 2.3;
    float d = fbm(q) * 1.25 + band * 0.55 - 0.7;
    float lit = fbm(q + vec2(0.05, 0.09)) * 1.25 + band * 0.55 - 0.7;
    float a = smoothstep(0.0, 0.09, d) * vTint.a;
    vec3 col = mix(vec3(0.78, 0.86, 0.95), vec3(1.0, 0.99, 0.94), smoothstep(-0.02, 0.07, lit - d + 0.045));
    c = vec4(min(col * uSky, 1.0), a);
  }
  if (uGrade.x > 0.0 && k != 4 && k != 8) {
    float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    c.rgb = mix(c.rgb, c.rgb * c.rgb * (3.0 - 2.0 * c.rgb), ${GRADE.contrast.toFixed(2)});
    c.rgb = mix(vec3(l), c.rgb, uGrade.y) * mix(uGradeDark, uGradeLight, smoothstep(uGrade.z, uGrade.w, l));
  }
  c.rgb = mix(c.rgb, uHaze * uFar, vWhat.y);
  gl_FragColor = vec4(c.rgb * c.a, c.a);
}`;

export function stageMaterial(
  atlas: Texture,
  grass: Texture,
  props: Texture,
  light: StageLight = PLAIN_STAGE,
  grade: StageGrade = NO_GRADE,
  look: Texture = props,
): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uAtlas: { value: atlas },
      uGrass: { value: grass },
      uProps: { value: props },
      uLook: { value: look },
      uHaze: { value: light.haze },
      uShadow: { value: light.shadow },
      uSun: { value: light.sun },
      uSky: { value: light.sky },
      uRay: { value: light.ray },
      uGrade: { value: grade.on },
      uGradeLight: { value: grade.light },
      uGradeDark: { value: grade.dark },
      uFar: { value: grade.far },
      uRim: { value: 0 },
      uSway: { value: 0 },
      uTime: { value: 0 },
      uAmp: { value: 6 },
      uBox: { value: [0, 1, 1, 0] },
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
