/** Draws sprites of the ground look onto the stage's one geometry: standing cards that bend in the wind, cards lying on the lawn, cards turned in the picture plane. */

import { seenAt, type Stage, type Stand } from '../../diorama/dioramaRules';
import { Builder, blob, hazeAt, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { CALM } from './ground.data';
import { boxOf, LOOK_SIZE } from './lookAtlas.data';

/** A thing the ground look stands on the stage, drawn back to front among the painted flats. `draw` lays it, `shade` lays the dark under it (only for what stands in front of the fence). */
export interface LookItem extends Stand {
  readonly look: true;
  readonly draw: (b: Builder) => void;
  readonly shade?: (b: Builder) => void;
}

export interface CardOpts {
  readonly rgb?: Rgb;
  /** Brightness at the root and at the tip (1 as baked). */
  readonly root?: number;
  readonly tip?: number;
  /** How far the wind moves the tip (0 to 1) and its own offset in the wind. */
  readonly sway?: number;
  readonly phase?: number;
  readonly flip?: boolean;
  readonly alpha?: number;
  /** Turns the card in the picture plane about its middle, radians. */
  readonly ang?: number;
  /** Multiplies the card's width (1 as its picture is). */
  readonly wide?: number;
}

const INSET = 1.5;

/** The colour a thing gets at a sideways place: the middle ground sits back (greyer, a touch darker), the frame's edges keep their colour. */
export function calmed(rgb: Rgb, edge: number): Rgb {
  const quiet = 1 - Math.min(1, Math.max(0, edge)) ** 1.5;
  const g = (rgb[0] ?? 1) * 0.3 + (rgb[1] ?? 1) * 0.59 + (rgb[2] ?? 1) * 0.11;
  const d = CALM.desaturate * quiet;
  const k = 1 - CALM.dim * quiet;
  return rgb.map((v) => (v + (g - v) * d) * k);
}

/** How far toward the frame's edge a real x at depth `z` is (0 at the middle, 1 at the edge, past 1 beyond it). */
export function edgeOf(s: Stage, x: number, z: number): number {
  return Math.abs(x) / (s.width / 2 / seenAt(z / s.d));
}

function uvOf(name: string): { u0: number; u1: number; v0: number; v1: number } {
  const [x, y, w, h] = boxOf(name);
  return {
    u0: (x + INSET) / LOOK_SIZE,
    u1: (x + w - INSET) / LOOK_SIZE,
    v0: (y + INSET) / LOOK_SIZE,
    v1: (y + h - INSET) / LOOK_SIZE,
  };
}

const aspectOf = (name: string): number => {
  const [, , w, h] = boxOf(name);
  return w / h;
};

/** A card standing with its foot's middle at (x, y, z), `h` high, as wide as its picture says. */
export function card(
  b: Builder,
  s: Stage,
  name: string,
  x: number,
  y: number,
  z: number,
  h: number,
  o: CardOpts = {},
): void {
  const w = h * aspectOf(name) * (o.wide ?? 1);
  const { u0, u1, v0, v1 } = uvOf(name);
  const l = o.flip ? u1 : u0;
  const r = o.flip ? u0 : u1;
  const haze = hazeAt(s, z / s.d);
  const base = calmed(o.rgb ?? [1, 1, 1], edgeOf(s, x, z));
  const lo = base.map((v) => v * (o.root ?? 0.8));
  const hi = base.map((v) => v * (o.tip ?? 1));
  const a = o.alpha ?? 1;
  const sway = o.sway ?? 0;
  const ph = o.phase ?? 0;
  const c = Math.cos(o.ang ?? 0);
  const n = Math.sin(o.ang ?? 0);
  const q = (px: number, py: number, u: number, v: number, rgb: Rgb, sw: number): number => {
    if (!o.ang) return b.point([x + px, y + py, z], u, v, rgb, a, KIND.look, haze, sw, ph);
    const ly = py - h / 2;
    return b.point(
      [x + px * c - ly * n, y + h / 2 + px * n + ly * c, z],
      u,
      v,
      rgb,
      a,
      KIND.look,
      haze,
      sw,
      ph,
    );
  };
  b.quad(
    q(-w / 2, h, l, v0, hi, sway),
    q(w / 2, h, r, v0, hi, sway),
    q(w / 2, 0, r, v1, lo, 0),
    q(-w / 2, 0, l, v1, lo, 0),
  );
}

/** A card lying on the lawn, `w` wide, turned `rot` about the vertical, its far edge up the picture. */
export function flatCard(
  b: Builder,
  s: Stage,
  name: string,
  x: number,
  z: number,
  w: number,
  rot: number,
  o: Pick<CardOpts, 'rgb' | 'alpha' | 'flip'> = {},
): void {
  const { u0, u1, v0, v1 } = uvOf(name);
  const deep = (w / aspectOf(name)) * 0.5;
  const haze = hazeAt(s, z / s.d);
  const rgb = calmed(o.rgb ?? [1, 1, 1], edgeOf(s, x, z));
  const c = Math.cos(rot);
  const n = Math.sin(rot);
  const l = o.flip ? u1 : u0;
  const r = o.flip ? u0 : u1;
  const p = (px: number, pz: number, u: number, v: number): number =>
    b.point(
      [x + px * c - pz * n, s.floorY + 1, z + px * n + pz * c],
      u,
      v,
      rgb,
      o.alpha ?? 1,
      KIND.look,
      haze,
      0,
      0,
    );
  b.quad(
    p(-w / 2, -deep, l, v0),
    p(w / 2, -deep, r, v0),
    p(w / 2, deep, r, v1),
    p(-w / 2, deep, l, v1),
  );
}

/** The soft dark under a standing thing, a little toward the side away from the sun and toward the eye. */
export function contact(
  b: Builder,
  s: Stage,
  x: number,
  z: number,
  halfW: number,
  a: number,
): void {
  blob(b, [x + halfW * 0.28, s.floorY, z + halfW * 0.14], halfW, Math.max(2, halfW * 0.26), a);
}
