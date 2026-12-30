/** Where an exit's body is and how it is held, moment by moment (pure, unit-tested; every number is in `reactions.data.ts`). */

import type { Bounds } from '../../behaviours';
import {
  BALLOON,
  EXIT_AREA,
  EXITS,
  FLIER,
  GHOST,
  GROUND,
  HEAVY_FALL as H,
  SOFT,
  type ExitClass,
} from './reactions.data';

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** 0 to 1 of the way from `a` to `b`. */
const part = (k: number, a: number, b: number): number => clamp((k - a) / (b - a), 0, 1);
const easeOut = (k: number): number => 1 - (1 - k) * (1 - k);

export interface ExitPlan {
  readonly cls: Exclude<ExitClass, 'treat'>;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  /** The way the bomb was going, a unit vector. */
  readonly ux: number;
  readonly uy: number;
  /** The way it turns and leans: 1 right, -1 left. */
  readonly side: 1 | -1;
  readonly area: Bounds;
}

export interface ExitLook {
  x: number;
  y: number;
  sx: number;
  sy: number;
  rot: number;
  alpha: number;
}

/** The plan of an exit from (x, y): it turns the way the bomb went, or to the wider side after a straight shot. */
export function planExit(
  cls: ExitPlan['cls'],
  x: number,
  y: number,
  size: number,
  dx: number,
  dy: number,
  area: Bounds,
): ExitPlan {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const wider = x < (area.left + area.right) / 2 ? 1 : -1;
  return {
    cls,
    x,
    y,
    size,
    ux,
    uy: dy / len,
    side: Math.abs(ux) > 0.12 ? (ux > 0 ? 1 : -1) : wider,
    area,
  };
}

/** Its look `k` (0 to 1) of the way through. */
export function exitLook(p: ExitPlan, k: number): ExitLook {
  const o: ExitLook = { x: p.x, y: p.y, sx: 1, sy: 1, rot: 0, alpha: 1 };
  PATHS[p.cls](p, clamp(k, 0, 1), o);
  const inset = p.size * EXIT_AREA.inset;
  o.x = clamp(o.x, Math.min(p.x, p.area.left + inset), Math.max(p.x, p.area.right - inset));
  o.y = clamp(o.y, Math.min(p.y, p.area.top + inset), Math.max(p.y, p.area.bottom - inset));
  return o;
}

type Path = (p: ExitPlan, k: number, o: ExitLook) => void;

/** Keeps its feet where they were while it is `sy` tall. */
const plant = (p: ExitPlan, o: ExitLook): void => {
  o.y = p.y + (p.size / 2) * (1 - o.sy);
};

const PATHS: Readonly<Record<ExitPlan['cls'], Path>> = {
  ground: (p, k, o) => {
    const up = clamp(p.y - p.area.top - p.size * EXIT_AREA.inset, GROUND.upLeast, GROUND.up);
    o.x = p.x + (p.ux + p.side * 0.35) * GROUND.across * k;
    // Up to its height, then a little way down the far side of the fence.
    o.y =
      p.y -
      up * Math.sin(Math.min(1, k / GROUND.peakAt) * (Math.PI / 2)) +
      up * 0.3 * part(k, GROUND.peakAt, 1) ** 2;
    o.sx = o.sy = mix(1, GROUND.small, k ** 1.4);
    o.rot = p.side * GROUND.turns * TAU * k;
    o.alpha = 1 - part(k, 0.9, 1);
  },
  flier: (p, k, o) => {
    const drop = clamp(p.area.bottom - p.y - p.size * EXIT_AREA.inset, FLIER.dropLeast, FLIER.drop);
    const a = p.side * FLIER.circles * TAU * k;
    const r = FLIER.wide * Math.min(1, k * 2.5) * (1 - 0.4 * k);
    o.x = p.x + Math.sin(a) * r + p.ux * FLIER.along * k;
    o.y = p.y + drop * k ** 1.7 - (1 - Math.cos(a)) * r * 0.35;
    o.sx = o.sy = mix(1, FLIER.small, k);
    // Turned on its side again and again, as anything is that has lost its wings.
    o.rot = a;
    o.alpha = 1 - part(k, 0.88, 1);
  },
  balloon: (p, k, o) => {
    const a = BALLOON.loops * TAU * easeOut(k);
    o.x = p.x + p.side * Math.sin(a) * BALLOON.wide * (0.55 + 0.45 * k);
    o.y = p.y - BALLOON.climb * k + Math.sin(a * 2) * BALLOON.bob;
    const s = mix(1.08, BALLOON.small, k ** 1.2);
    const f = Math.sin(k * TAU * 9) * BALLOON.flutter * (1 - k);
    o.sx = s * (1 + f);
    o.sy = s * (1 - f);
    o.rot = p.side * (a * 0.5 + Math.sin(a * 2) * 0.7);
    o.alpha = 1 - part(k, 0.93, 1);
  },
  heavy: (p, k, o) => {
    if (k < H.flatAt) {
      const q = easeOut(k / H.flatAt);
      o.sy = mix(1, H.flat, q);
      o.sx = mix(1, H.wide, q);
      return plant(p, o);
    }
    if (k < H.upAt) {
      const q = easeOut(part(k, H.flatAt, H.upAt));
      o.sy = mix(H.flat, H.tall, q);
      o.sx = mix(H.wide, 0.92, q);
      return plant(p, o);
    }
    const down = part(k, H.upAt, H.downAt);
    const after = part(k, H.downAt, H.downAt + 0.16);
    // It leans, goes, lands on its side and rocks once.
    const turn = down < 1 ? down ** 2.4 : 1 - Math.sin(after * Math.PI) * H.bounce;
    const angle = (Math.PI / 2) * turn;
    const half = p.size / 2;
    o.sy = mix(H.tall, 1, Math.min(1, down * 3));
    o.sx = mix(0.92, 1, Math.min(1, down * 3)) * (1 - 0.18 * Math.sin(after * Math.PI));
    o.rot = p.side * angle;
    o.x = p.x + p.side * Math.sin(angle) * half * 0.9;
    o.y = p.y + half * (1 - Math.cos(angle)) * 0.62;
    o.alpha = 1 - part(k, H.fadeAt, 1);
  },
  soft: (p, k, o) => {
    const q = easeOut(part(k, 0, SOFT.flatAt));
    const ooze = part(k, SOFT.oozeAt, 1);
    const wobble =
      Math.sin(part(k, SOFT.flatAt, 0.5) * TAU * 2) * SOFT.wobble * (1 - part(k, SOFT.flatAt, 0.5));
    o.sy = mix(1, mix(SOFT.flat, SOFT.end, ooze), q) * (1 + wobble);
    o.sx = mix(1, mix(SOFT.wide, SOFT.endWide, ooze), q) * (1 - wobble * 0.6);
    o.alpha = 1 - part(k, SOFT.fadeAt, 1);
    plant(p, o);
  },
  ghost: (p, k, o) => {
    o.x = p.x + Math.sin(k * TAU * 1.5) * GHOST.sway;
    o.y = p.y - GHOST.rise * easeOut(k);
    o.sx = 1 + GHOST.wide * k;
    o.sy = 1 + GHOST.wide * 0.4 * k;
    o.alpha = 1 - k ** 1.4;
  },
};

/** How long the body of `p` is within its play area, s (its middle inside, still to be seen). */
export function secondsInView(p: ExitPlan, seconds = EXITS[p.cls].seconds): number {
  const steps = 120;
  let n = 0;
  for (let i = 0; i < steps; i++) {
    const o = exitLook(p, i / steps);
    const { left, right, top, bottom } = p.area;
    if (o.alpha > 0.3 && o.x > left && o.x < right && o.y > top && o.y < bottom) n++;
  }
  return (n / steps) * seconds;
}
