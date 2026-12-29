/** The shaders of the air: light (beams, sun glow, mist, dapple), floaters (pollen and petals) and the screen's edge. All premultiplied: an alpha of 0 adds light, the rest lays colour over. */

import { DAPPLE } from './air.data';

const HEAD = /* glsl */ `
attribute vec4 tint;
attribute vec4 what;
varying vec2 vUv;
varying vec4 vTint;
varying vec4 vWhat;
`;

export const LIGHT_VERTEX = /* glsl */ `${HEAD}
void main() {
  vUv = uv;
  vTint = tint;
  vWhat = what;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/** `what.x` is the kind: 0 beam, 1 sun glow, 2 mist, 3 dapple. */
export const LIGHT_FRAGMENT = /* glsl */ `
uniform sampler2D uTex;
uniform float uTime;
uniform vec3 uSun;
varying vec2 vUv;
varying vec4 vTint;
varying vec4 vWhat;
void main() {
  int k = int(vWhat.x + 0.5);
  if (k == 0) {
    float side = 1.0 - abs(vUv.x);
    float breathe = 0.74 + 0.26 * sin(uTime * 0.5 + vWhat.w * 3.0);
    float dust = 0.7 + 0.6 * texture2D(uTex, vec2(vUv.x * 0.9 + vWhat.w, vUv.y * 2.4 - uTime * 0.02)).r;
    float v = pow(vUv.y, 0.75) * smoothstep(0.0, 0.08, vUv.y);
    gl_FragColor = vec4(vTint.rgb * uSun * vTint.a * pow(side, 1.4) * v * breathe * dust, 0.0);
  } else if (k == 1) {
    float r = clamp(1.0 - length(vUv), 0.0, 1.0);
    float g = r * r * r + 0.35 * r * r * r * r * r * r;
    gl_FragColor = vec4(vTint.rgb * uSun * vTint.a * g * (0.94 + 0.06 * sin(uTime * 0.4)), 0.0);
  } else if (k == 2) {
    float n = texture2D(uTex, vec2(vUv.x * 1.3 + uTime * vWhat.z, vUv.y * 0.25 + vWhat.w)).r;
    float m = smoothstep(0.3, 0.8, n);
    float prof = smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.4, vUv.y);
    float edge = smoothstep(0.0, 0.14, vWhat.y) * smoothstep(1.0, 0.86, vWhat.y);
    float a = m * prof * edge * vTint.a;
    gl_FragColor = vec4(vTint.rgb * a, a * 0.8);
  } else {
    vec2 q = vUv + vec2(uTime * ${DAPPLE.drift[0].toFixed(4)}, uTime * ${DAPPLE.drift[1].toFixed(4)});
    float n = texture2D(uTex, q).g;
    float n2 = texture2D(uTex, q * 2.3 + 0.37).g;
    float leaf = smoothstep(0.5, 0.64, n * 0.7 + n2 * 0.3);
    float lit = smoothstep(0.42, 0.28, n * 0.7 + n2 * 0.3);
    float edge = smoothstep(0.0, 0.2, vWhat.z) * smoothstep(1.0, 0.8, vWhat.z);
    float away = smoothstep(vWhat.w, vWhat.w + 0.35, abs(vWhat.y));
    float a = leaf * vTint.a * edge * away;
    gl_FragColor = vec4(vTint.rgb * a + uSun * lit * edge * away * 0.05, a);
  }
}`;

export const FLOATER_VERTEX = /* glsl */ `${HEAD}
uniform float uTime;
uniform vec4 uBox;
uniform float uAmp;
varying float vFade;
void main() {
  vUv = uv;
  vTint = tint;
  vWhat = what;
  float sd = what.y;
  bool petal = what.x > 0.5;
  float z = (-0.5 + 0.85 * fract(sd * 5.77)) * uBox.w;
  float k0 = 1.0 / (1.0 - z / uBox.w);
  float life = petal ? 0.018 + 0.02 * fract(sd * 5.3) : 0.012 + 0.02 * fract(sd * 7.1);
  float t = fract(sd * 3.7 + uTime * life);
  float y = petal ? 1.0 - t : t;
  float hw = uBox.z / k0;
  float gust = 0.65 + 0.35 * sin(uTime * 0.43 + sd * 40.0);
  float x = (fract(sd * 9.13) * 2.0 - 1.0) * hw;
  x += sin(uTime * (0.3 + 0.4 * fract(sd * 13.0)) + sd * 30.0) * hw * 0.06 + uTime * uAmp * (petal ? 0.55 : 0.3) * (0.5 + gust);
  x = mod(x + hw, 2.0 * hw) - hw;
  vFade = smoothstep(0.0, 0.14, t) * smoothstep(1.0, 0.8, t);
  // The sun's side (left) catches more light.
  vFade *= 0.55 + 0.6 * smoothstep(0.7, -0.7, x / hw);
  float a = petal ? uTime * (1.2 + fract(sd * 3.1)) + sd * 6.2832 : 0.0;
  float sq = petal ? 0.35 + 0.65 * abs(cos(a * 0.7)) : 1.0;
  vec2 c = vec2(uv.x * what.z, uv.y * what.z * (petal ? 0.55 : 1.0) * sq);
  float ca = cos(a);
  float sa = sin(a);
  vec3 p = vec3(x + c.x * ca - c.y * sa, uBox.x + y * uBox.y / k0 + c.x * sa + c.y * ca, z);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

export const FLOATER_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform vec3 uSun;
varying vec2 vUv;
varying vec4 vTint;
varying vec4 vWhat;
varying float vFade;
void main() {
  if (vWhat.x < 0.5) {
    float r = clamp(1.0 - length(vUv), 0.0, 1.0);
    float tw = 0.5 + 0.5 * sin(uTime * (1.4 + 2.0 * fract(vWhat.y * 17.0)) + vWhat.y * 50.0);
    float a = r * r * (0.3 + 0.7 * tw * tw) * vFade * vTint.a;
    gl_FragColor = vec4(vTint.rgb * uSun * a, 0.0);
  } else {
    vec2 q = vec2(vUv.x, vUv.y * 1.9);
    float d = length(q);
    float notch = smoothstep(0.0, 0.25, vUv.x) + 0.5;
    vec3 col = mix(vTint.rgb, vTint.rgb * 0.78, step(0.0, vUv.y)) * mix(vec3(1.0), uSun, 0.35);
    float a = smoothstep(1.0, 0.8, d) * vFade * vTint.a * clamp(notch, 0.0, 1.0);
    gl_FragColor = vec4(col * a, a);
  }
}`;

/** One triangle over the whole screen, set in clip space so no camera can move it. */
export const SCREEN_VERTEX = /* glsl */ `
varying vec2 vP;
void main() {
  vP = position.xy;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

export const SCREEN_FRAGMENT = /* glsl */ `
uniform vec3 uShade;
uniform vec3 uWarm;
uniform vec3 uCool;
uniform vec4 uAmount;
uniform float uTime;
varying vec2 vP;
void main() {
  vec2 e = vP * vec2(0.92, 0.82);
  float edge = pow(clamp(length(e), 0.0, 1.5), 2.6) * uAmount.x;
  float cool = smoothstep(0.1, 1.5, dot(vP, vec2(0.62, -0.78))) * uAmount.z;
  float a = clamp(edge + cool, 0.0, 0.7);
  float warm = exp(-length(vP - vec2(-0.7, 0.9)) * 1.5) * uAmount.y;
  vec3 rgb = uShade * a + uWarm * warm;
  float g = 0.0;
  if (uAmount.w > 0.0) {
    float h = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 91.7, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    g = h * uAmount.w;
  }
  gl_FragColor = vec4(rgb + max(g, 0.0), clamp(a - min(g, 0.0), 0.0, 0.75));
}`;
