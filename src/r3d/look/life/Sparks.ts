/**
 * Every little bit of the Garden's life in one draw: seeds, sprinkler drops, a splash's droplets, glints, petals,
 * blades of grass and gold sparkles. A fixed number of slots; the first few are for the ambient things (written each
 * frame by their owners) and the rest are a ring of short-lived bits that the oldest gives way to, so it never grows.
 */

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  NormalBlending,
  Points,
  ShaderMaterial,
} from 'three';

export type Shape = 0 | 1 | 2;
/** 0 a soft round dot, 1 a four-point glint, 2 a flat flake (a petal or a blade, turning). */
export const DOT: Shape = 0;
export const GLINT: Shape = 1;
export const FLAKE: Shape = 2;

const VERT = /* glsl */ `
attribute float aSize;
attribute float aAlpha;
attribute float aShape;
attribute vec3 aColor;
uniform float uPx;
varying float vAlpha;
varying float vShape;
varying vec3 vColor;
void main() {
  vAlpha = aAlpha;
  vShape = aShape;
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  // aSize is the size seen on the play plane; a point nearer or farther is scaled by its distance from the eye.
  gl_PointSize = clamp(aSize * uPx * uEye / max(1.0, -mv.z), 0.0, 64.0 * uPx);
}`;

const FRAG = /* glsl */ `
varying float vAlpha;
varying float vShape;
varying vec3 vColor;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float r = length(p) * 2.0;
  float a;
  if (vShape < 0.5) a = smoothstep(1.0, 0.45, r);
  else if (vShape < 1.5) {
    float cross = exp(-abs(p.x) * 26.0) * (1.0 - abs(p.y) * 2.0) + exp(-abs(p.y) * 26.0) * (1.0 - abs(p.x) * 2.0);
    a = clamp(cross + smoothstep(0.5, 0.0, r) * 0.9, 0.0, 1.0);
  } else {
    a = smoothstep(1.0, 0.8, length(p * vec2(1.0, 2.4)) * 2.0);
  }
  if (a * vAlpha < 0.01) discard;
  vec3 col = vColor;
  // A painted rim on a dot or a flake keeps it readable on light grass.
  if (vShape != 1.0) col = mix(vColor, vColor * 0.62, smoothstep(0.5, 0.95, r));
  gl_FragColor = vec4(col, a * vAlpha);
}`;

interface Bit {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  g: number;
  age: number;
  life: number;
  s0: number;
  s1: number;
  rgb: number;
  shape: Shape;
  /** The lawn's height: a droplet that reaches it lands (and the owner is told). */
  floor: number;
  flutter: number;
  /** A steady sideways sway (px a second at its peak) that leaves the fall alone. */
  sway: number;
  /** The most it shows (0 to 1, a whole bit by default). */
  amax: number;
  on: boolean;
}

export type Landed = (x: number, z: number, y: number) => void;

export class Sparks {
  readonly points: Points;
  private readonly _geo = new BufferGeometry();
  private readonly _pos: Float32Array;
  private readonly _col: Float32Array;
  private readonly _size: Float32Array;
  private readonly _alpha: Float32Array;
  private readonly _shape: Float32Array;
  private readonly _bits: Bit[];
  private _next = 0;

  constructor(
    max: number,
    private readonly _ambient: number,
    glints = false,
  ) {
    const n = max;
    this._pos = new Float32Array(n * 3);
    this._col = new Float32Array(n * 3);
    this._size = new Float32Array(n);
    this._alpha = new Float32Array(n);
    this._shape = new Float32Array(n);
    this._bits = Array.from({ length: n - _ambient }, () => ({
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      g: 0,
      age: 0,
      life: 1,
      s0: 1,
      s1: 1,
      rgb: 0xffffff,
      shape: DOT,
      floor: -1e9,
      flutter: 0,
      sway: 0,
      amax: 1,
      on: false,
    }));
    this._geo.setAttribute('position', new BufferAttribute(this._pos, 3));
    this._geo.setAttribute('aColor', new BufferAttribute(this._col, 3));
    this._geo.setAttribute('aSize', new BufferAttribute(this._size, 1));
    this._geo.setAttribute('aAlpha', new BufferAttribute(this._alpha, 1));
    this._geo.setAttribute('aShape', new BufferAttribute(this._shape, 1));
    const mat = new ShaderMaterial({
      vertexShader: VERT.replace('uniform float uPx;', 'uniform float uPx;\nuniform float uEye;'),
      fragmentShader: FRAG,
      uniforms: { uPx: { value: 1 }, uEye: { value: 1000 } },
      transparent: true,
      depthWrite: false,
      blending: glints ? AdditiveBlending : NormalBlending,
    });
    this.points = new Points(this._geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 6;
  }

  /** Pixel ratio of the stage's canvas, and the eye's distance to the play plane (a point at the plane keeps its size). */
  setView(px: number, eye: number): void {
    const u = (this.points.material as ShaderMaterial).uniforms;
    if (u.uPx) u.uPx.value = px;
    if (u.uEye) u.uEye.value = eye;
  }

  /** An ambient slot (0 to `ambient - 1`) written by its owner this frame. */
  slot(
    i: number,
    x: number,
    y: number,
    z: number,
    size: number,
    alpha: number,
    rgb: number,
    shape: Shape,
  ): void {
    if (i >= this._ambient) return;
    this._write(i, x, y, z, size, alpha, rgb, shape);
  }

  private _write(
    i: number,
    x: number,
    y: number,
    z: number,
    size: number,
    alpha: number,
    rgb: number,
    shape: Shape,
  ): void {
    this._pos[i * 3] = x;
    this._pos[i * 3 + 1] = y;
    this._pos[i * 3 + 2] = z;
    // Raw sRGB: the shader writes straight to the canvas.
    this._col[i * 3] = ((rgb >> 16) & 255) / 255;
    this._col[i * 3 + 1] = ((rgb >> 8) & 255) / 255;
    this._col[i * 3 + 2] = (rgb & 255) / 255;
    this._size[i] = size;
    this._alpha[i] = alpha;
    this._shape[i] = shape;
  }

  /** Starts one short-lived bit, in the oldest slot when all are busy. */
  emit(
    b: Partial<Bit> & { x: number; y: number; z: number; life: number; rgb: number; s0: number },
  ): void {
    const bit = this._bits[this._next] as Bit;
    this._next = (this._next + 1) % this._bits.length;
    Object.assign(
      bit,
      {
        vx: 0,
        vy: 0,
        vz: 0,
        g: 0,
        age: 0,
        s1: b.s0,
        shape: DOT,
        floor: -1e9,
        flutter: 0,
        sway: 0,
        amax: 1,
      },
      b,
      { on: true },
    );
  }

  /** Moves every live bit; `landed` is told where a falling one reached its floor (and it ends). */
  step(dt: number, landed: Landed | null): number {
    let live = 0;
    for (let i = 0; i < this._bits.length; i++) {
      const b = this._bits[i] as Bit;
      const slot = this._ambient + i;
      if (!b.on) {
        this._alpha[slot] = 0;
        continue;
      }
      b.age += dt;
      if (b.age >= b.life) {
        b.on = false;
        this._alpha[slot] = 0;
        continue;
      }
      live++;
      b.vy -= b.g * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      if (b.sway > 0) b.x += Math.sin(b.age * 2.3 + i) * b.sway * dt;
      if (b.flutter > 0) {
        b.x += Math.sin(b.age * 9 + i) * b.flutter * dt;
        b.vy *= 1 - Math.min(1, dt * 2.2);
      }
      if (b.y <= b.floor) {
        b.on = false;
        this._alpha[slot] = 0;
        landed?.(b.x, b.z, b.floor);
        continue;
      }
      const k = b.age / b.life;
      const fade = k < 0.15 ? k / 0.15 : k > 0.6 ? (1 - k) / 0.4 : 1;
      this._write(slot, b.x, b.y, b.z, b.s0 + (b.s1 - b.s0) * k, Math.max(0, fade) * b.amax, b.rgb, b.shape);
    }
    for (const a of ['position', 'aColor', 'aSize', 'aAlpha', 'aShape'])
      this._geo.getAttribute(a).needsUpdate = true;
    return live;
  }

  /** Live short-lived bits now. */
  get live(): number {
    return this._bits.filter((b) => b.on).length;
  }

  destroy(): void {
    this._geo.dispose();
    (this.points.material as ShaderMaterial).dispose();
  }
}
