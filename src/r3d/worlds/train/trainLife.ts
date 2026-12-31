/**
 * What moves in the carriage: the country going by behind the glass (three strips at their own speeds, telegraph poles nearest, a tunnel now
 * and then), the windows' light sliding over the carpet under the passing trees, and the lamps, which flare when a bomb lands and shine alone
 * in the tunnel. Two draws; scenery only, no hit and no aim.
 */

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  ShaderMaterial,
  type PerspectiveCamera,
  type Scene,
  type Texture,
} from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import { GRADE } from '../../look/air/air.data';
import { gradeFor } from '../../look/air/gradeRules';
import type { AmbientLike } from '../placeStages';
import { BAY, COUNTRY, LIGHT } from './train.data';
import { TRAIN_LIGHT } from './train.light.data';
import { bayNow, bakeCountry } from './trainBake';
import { baysOf, tunnelAt } from './trainRules';

const VERTEX = /* glsl */ `
attribute vec4 what;
varying vec2 vUv;
varying vec4 vWhat;
void main() {
  vUv = uv;
  vWhat = what;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/** The glass: `vUv` is where on the bay's picture, `vWhat.xy` where on the country (bays along, 0 at the sill to 1). */
const GLASS = /* glsl */ `
uniform sampler2D uBay;
uniform sampler2D uFar;
uniform sampler2D uMid;
uniform sampler2D uNear;
uniform vec3 uGo;
uniform vec3 uEye;
uniform float uTunnel;
uniform vec3 uSky;
uniform vec4 uGrade;
uniform vec3 uGradeLight;
uniform vec3 uGradeDark;
varying vec2 vUv;
varying vec4 vWhat;
vec4 strip(sampler2D art, float go, float eye) {
  return texture2D(art, vec2((vWhat.x - eye) / ${COUNTRY.long.toFixed(3)} + go, 1.0 - vWhat.y));
}
void main() {
  vec3 c = strip(uFar, uGo.x, uEye.x).rgb;
  vec4 m = strip(uMid, uGo.y, uEye.y);
  c = mix(c, m.rgb, m.a);
  vec4 n = strip(uNear, uGo.z, uEye.z);
  c = mix(c, n.rgb, n.a);
  // In the tunnel: dark brick, and its lamps going by as streaks.
  float lamp = smoothstep(0.93, 1.0, sin((vWhat.x + uGo.z * 2.0) * 7.0)) * smoothstep(0.16, 0.0, abs(vWhat.y - 0.62));
  c = mix(c, vec3(0.13, 0.09, 0.17) + vec3(1.0, 0.7, 0.35) * lamp, uTunnel);
  vec4 f = texture2D(uBay, vUv);
  c = min(mix(c, f.rgb, f.a) * uSky, 1.0);
  if (uGrade.x > 0.0) {
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(c, c * c * (3.0 - 2.0 * c), ${GRADE.contrast.toFixed(2)});
    c = mix(vec3(l), c, uGrade.y) * mix(uGradeDark, uGradeLight, smoothstep(uGrade.z, uGrade.w, l));
  }
  gl_FragColor = vec4(c, 1.0);
}`;

/** The light: `vWhat.z` 0 a window's patch on the carpet (`vWhat.x` its bays along), 1 a lamp's glow. */
const GLOW = /* glsl */ `
uniform sampler2D uNear;
uniform float uGo;
uniform float uTunnel;
uniform float uFlare;
uniform float uTime;
varying vec2 vUv;
varying vec4 vWhat;
void main() {
  if (vWhat.z > 0.5) {
    float r = clamp(1.0 - length(vUv), 0.0, 1.0);
    float a = mix(${LIGHT.lamp.alpha.toFixed(2)}, ${LIGHT.lamp.tunnel.toFixed(2)}, uTunnel) + uFlare;
    a *= 0.94 + 0.06 * sin(uTime * 3.1 + vWhat.x);
    gl_FragColor = vec4(vec3(${LIGHT.lamp.rgb.join(', ')}) * r * r * a, 1.0);
    return;
  }
  vec2 e = smoothstep(vec2(0.0), vec2(0.1, 0.16), vUv) * smoothstep(vec2(0.0), vec2(0.1, 0.16), 1.0 - vUv);
  float bar = smoothstep(0.0, 0.035, abs(vUv.x - 0.5));
  // The trees and poles going by cut the light: the same strip as in the glass, blurred.
  float shade = texture2D(uNear, vec2(vWhat.x / ${COUNTRY.long.toFixed(3)} + uGo, 0.12 + 0.62 * vUv.y), 3.5).a;
  float a = e.x * e.y * (0.35 + 0.65 * bar) * (1.0 - 0.8 * shade) * (1.0 - uTunnel) * mix(0.55, 1.0, 1.0 - vUv.y);
  gl_FragColor = vec4(vec3(${LIGHT.patch.rgb.join(', ')}) * a * ${LIGHT.patch.alpha.toFixed(2)}, 1.0);
}`;

/** Loose quads: four points a time, each with a uv and four numbers of its own. */
class Quads {
  private readonly _at: number[] = [];
  private readonly _uv: number[] = [];
  private readonly _what: number[] = [];
  private _n = 0;

  /** Corners in order round the quad: [x, y, z, u, v, ...what]. */
  add(corners: readonly (readonly number[])[]): void {
    for (const [x = 0, y = 0, z = 0, u = 0, v = 0, a = 0, b = 0, c = 0] of corners) {
      this._at.push(x, y, z);
      this._uv.push(u, v);
      this._what.push(a, b, c, 0);
    }
    this._n++;
  }

  done(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this._at), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(this._uv), 2));
    g.setAttribute('what', new BufferAttribute(new Float32Array(this._what), 4));
    g.setIndex([...Array(this._n).keys()].flatMap((i) => [0, 1, 2, 0, 2, 3].map((k) => k + i * 4)));
    return g;
  }
}

/** The glass of every bay. */
function glassOf(s: Stage): BufferGeometry {
  const { at, unit, z } = baysOf(s);
  const q = new Quads();
  const { x0, x1, y0, y1 } = BAY.glass;
  const pad = 0.004;
  for (const x of at) {
    const p = (u: number, y: number): number[] => {
      const wx = x + (u - 0.5) * unit;
      return [wx, s.floorY + y * unit, z, u, 1 - y / BAY.high, wx / unit, (y - y0) / (y1 - y0)];
    };
    q.add([p(x0 - pad, y1 + pad), p(x1 + pad, y1 + pad), p(x1 + pad, y0 - pad), p(x0 - pad, y0 - pad)]);
  }
  return q.done();
}

/** The windows' light on the carpet and the lamps' glow on the wall. */
function lightOf(s: Stage): BufferGeometry {
  const { at, unit, z } = baysOf(s);
  const q = new Quads();
  const L = LIGHT.patch;
  const half = ((BAY.glass.x1 - BAY.glass.x0) / 2) * unit;
  for (const x of at) {
    const p = (u: number, v: number): number[] => {
      const zs = L.from + (L.to - L.from) * v;
      const wx = x + (u * 2 - 1) * half * 1.15 + (zs * s.d - z) * L.lean;
      return [wx, s.floorY + 1, zs * s.d, u, v, x / unit + u * 0.5];
    };
    q.add([p(0, 0), p(1, 0), p(1, 1), p(0, 1)]);
    const r = LIGHT.lamp.size * unit;
    const ly = s.floorY + LIGHT.lamp.y * unit;
    const g = (u: number, v: number): number[] => [x + unit / 2 + u * r, ly + v * r, z, u, v, x / unit, 0, 1];
    q.add([g(-1, 1), g(1, 1), g(1, -1), g(-1, -1)]);
  }
  return q.done();
}

export function trainLife(scene: Scene): AmbientLike {
  const strips = bakeCountry();
  const grade = gradeFor(undefined, 'train');
  const flat = { transparent: true, depthWrite: false, depthTest: false, side: DoubleSide } as const;
  const glass = new ShaderMaterial({
    ...flat,
    vertexShader: VERTEX,
    fragmentShader: GLASS,
    uniforms: {
      uBay: { value: bayNow() },
      uFar: { value: strips.far },
      uMid: { value: strips.mid },
      uNear: { value: strips.near },
      uGo: { value: [0, 0, 0] },
      uEye: { value: [0, 0, 0] },
      uTunnel: { value: 0 },
      uSky: { value: TRAIN_LIGHT.stage.sky },
      uGrade: { value: grade.on },
      uGradeLight: { value: grade.light },
      uGradeDark: { value: grade.dark },
    },
  });
  const glow = new ShaderMaterial({
    ...flat,
    blending: AdditiveBlending,
    vertexShader: VERTEX,
    fragmentShader: GLOW,
    uniforms: {
      uNear: { value: strips.near },
      uGo: { value: 0 },
      uTunnel: { value: 0 },
      uFlare: { value: 0 },
      uTime: { value: 0 },
    },
  });
  const windows = new Mesh(undefined, glass);
  const lights = new Mesh(undefined, glow);
  windows.renderOrder = 0.4;
  lights.renderOrder = 0.6;
  for (const m of [windows, lights]) {
    m.frustumCulled = false;
    scene.add(m);
  }
  let unit = 1;
  // What is far off slides with the eye, as it does behind a real window.
  windows.onBeforeRender = (_r, _s, camera): void => {
    const x = (camera as PerspectiveCamera).position.x / unit;
    const by = (off: number): number => x * (1 - 1 / off);
    glass.uniforms.uEye = { value: [by(COUNTRY.far.off), by(COUNTRY.mid.off), by(COUNTRY.near.off)] };
  };
  const set = (m: ShaderMaterial, id: string, v: unknown): void => {
    const u = m.uniforms[id];
    if (u) u.value = v;
  };
  let key = '';
  let flare = 0;
  return {
    scare(): void {
      flare = LIGHT.lamp.flare;
    },
    step(s: Stage, dt: number, t: number): void {
      const now = `${s.width},${s.height},${s.d},${s.floorY}`;
      if (now !== key) {
        key = now;
        unit = baysOf(s).unit;
        for (const [m, made] of [[windows, glassOf(s)], [lights, lightOf(s)]] as const) {
          m.geometry.dispose();
          m.geometry = made;
        }
      }
      const go = [COUNTRY.far, COUNTRY.mid, COUNTRY.near].map((c) => ((c.speed * t) / COUNTRY.long) % 1);
      const dark = tunnelAt(t);
      flare = Math.max(0, flare - dt * 1.6);
      set(glass, 'uGo', go);
      set(glass, 'uTunnel', dark);
      set(glow, 'uGo', go[2]);
      set(glow, 'uTunnel', dark);
      set(glow, 'uFlare', flare);
      set(glow, 'uTime', t);
    },
    destroy(): void {
      for (const m of [windows, lights]) {
        scene.remove(m);
        m.geometry.dispose();
      }
      glass.dispose();
      glow.dispose();
      for (const t of Object.values(strips) as Texture[]) t.dispose();
    },
  };
}
