/**
 * How a boss's body moves (pure, unit-tested): its roam between attacks and its strike, the move
 * its whole body makes as the missiles leave (owner, 2026-12-22: "diversify the boss attacks beyond
 * floating left to right: lunge/charge forward growing big toward the player, swoops, slams, rushes,
 * rolls along the ground, arcs"). A strike is three beats: the wind-up (as long as the attack's
 * tell), the strike itself and a recovery back to the roam. Every pose keeps the boss's head under
 * its health bar, most of its body on the stage and its weak point reachable.
 */

import type { Pt, RoamId, StrikeId } from '../../ammo/ammo.types';

/** Where a boss may go. */
export interface BossStage {
  readonly left: number;
  readonly right: number;
  /** Nothing of the boss may rise above this (the health bar's rim and a gap). */
  readonly headTop: number;
  /** The play line. */
  readonly lineY: number;
  /** The boss's size at scale 1, px. */
  readonly size: number;
  readonly roam?: number; // how far either side it roams, a share of the width (0.3)
  /** Where it rests: the middle of the stage at its resting height. */
  readonly home: Pt;
}

export interface BodyPose {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly rot: number;
  /** Positive is flattened (wider and shorter), negative stretched. */
  readonly squash: number;
}

/** Share of a boss's size that reaches above its centre (hat and all). */
export const HEAD_SHARE = 0.46;
/** A strike's beats, ms, and when (as shares of it) the missiles leave and the body lands. */
export interface StrikeTiming {
  readonly strikeMs: number;
  readonly recoverMs: number;
  readonly release: readonly [number, number];
  readonly beats: readonly number[];
}

export const STRIKES: Readonly<Record<StrikeId, StrikeTiming>> = {
  throw: { strikeMs: 320, recoverMs: 300, release: [0.1, 0.9], beats: [] },
  lunge: { strikeMs: 760, recoverMs: 420, release: [0.04, 0.3], beats: [0.42] },
  swoop: { strikeMs: 1150, recoverMs: 480, release: [0.22, 0.78], beats: [] },
  slam: { strikeMs: 900, recoverMs: 460, release: [0.5, 0.66], beats: [0.5] },
  rush: { strikeMs: 950, recoverMs: 480, release: [0.15, 0.85], beats: [] },
  roll: { strikeMs: 1300, recoverMs: 520, release: [0.12, 0.88], beats: [0, 0.5] },
  hop: { strikeMs: 1100, recoverMs: 460, release: [0.48, 0.98], beats: [0.5, 1] },
  whirl: { strikeMs: 1000, recoverMs: 420, release: [0.1, 0.9], beats: [] },
};

/** How big a lunge grows, and how far a body may dip below its resting height when the stage has no room, px. */
export const LUNGE_SCALE = 1.36;
const MIN_DIP_PX = 40;
/** The lowest a boss's centre may go: this share of its size above the play line. */
export const LOW_SHARE = 0.34;
/** Sideways, the centre keeps this share of its size inside the stage. */
const SIDE_KEEP = 0.3;
const TAU = Math.PI * 2;

const clamp01 = (k: number): number => Math.min(1, Math.max(0, k));
const easeOut = (k: number): number => 1 - (1 - clamp01(k)) * (1 - clamp01(k));
const easeIn = (k: number): number => clamp01(k) * clamp01(k);
const easeInOut = (k: number): number => {
  const c = clamp01(k);
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** The highest a boss's centre may sit at `scale` (its head just under the bar). */
export const topY = (s: BossStage, scale = 1): number => s.headTop + s.size * HEAD_SHARE * scale;
/** The lowest its centre may go. */
export const lowY = (s: BossStage): number =>
  Math.max(s.home.y + MIN_DIP_PX, s.lineY - s.size * LOW_SHARE);
/** How far either side of the middle its centre may travel. */
export const span = ({ left, right, size, roam = 0.3 }: BossStage): number =>
  Math.max(40, Math.min((right - left) / 2 - size * SIDE_KEEP, (right - left) * roam));

/** Keeps a pose on the stage: its head under the bar (a big pose is shrunk to fit), its centre between the sides and above the ground. */
export function fitPose(p: BodyPose, s: BossStage): BodyPose {
  const room = (lowY(s) - s.headTop) / (s.size * HEAD_SHARE);
  const scale = Math.min(p.scale, Math.max(1, room));
  const reach = (s.right - s.left) / 2 - s.size * SIDE_KEEP * 0.5;
  return {
    ...p,
    scale,
    x: Math.min(s.home.x + reach, Math.max(s.home.x - reach, p.x)),
    y: Math.min(lowY(s), Math.max(topY(s, scale), p.y)),
  };
}

/** Where a roaming boss is `t` seconds into its roam (already scaled by the phase's pace). */
export function roamPose(roam: RoamId, t: number, s: BossStage): BodyPose {
  const w = span(s);
  const dip = lowY(s) - s.home.y;
  let x = s.home.x;
  let y = s.home.y;
  let rot = 0;
  switch (roam) {
    case 'sway':
      x += Math.sin(t * 0.7) * w * 0.75;
      y += Math.sin(t * 1.1) * 14;
      break;
    case 'figure8':
      x += Math.sin(t * 0.8) * w * 0.85;
      y += Math.sin(t * 1.6) * dip * 0.3;
      rot = Math.cos(t * 0.8) * 0.06;
      break;
    case 'pace': {
      const stride = Math.max(-1, Math.min(1, 1.35 * Math.sin(t * 0.55)));
      x += stride * w * 0.9;
      y -= Math.abs(Math.sin(t * 4.4)) * (Math.abs(stride) < 1 ? 10 : 0);
      rot = Math.abs(stride) < 1 ? Math.cos(t * 0.55) * 0.05 : 0;
      break;
    }
    case 'bob':
      x += Math.sin(t * 0.35) * w * 0.35;
      y += Math.sin(t * 2.2) * 20;
      break;
    case 'prowl':
      x += Math.sin(t * 0.45) * w;
      y += dip * 0.28 * (0.5 - 0.5 * Math.cos(t * 0.9));
      break;
  }
  return fitPose({ x, y, scale: 1, rot, squash: 0 }, s);
}

/** The wind-up: where the body is `w` (0 to 1) through the tell, starting from `from`, striking toward `dir` (-1 or 1). */
export function windupPose(
  strike: StrikeId,
  w: number,
  from: Pt,
  dir: number,
  s: BossStage,
): BodyPose {
  const k = easeOut(w);
  const side = s.home.x - dir * span(s);
  let p: BodyPose = { x: from.x, y: from.y, scale: 1, rot: 0, squash: 0 };
  switch (strike) {
    case 'throw':
      p = { ...p, x: from.x - dir * 12 * k, rot: -0.1 * dir * k };
      break;
    case 'lunge':
      p = {
        ...p,
        y: lerp(from.y, topY(s, 0.9), 0.7 * k),
        scale: 1 - 0.1 * k,
        rot: -0.06 * dir * k,
      };
      break;
    case 'swoop':
      p = { ...p, x: lerp(from.x, side, k), y: lerp(from.y, topY(s), k), rot: -0.1 * dir * k };
      break;
    case 'slam':
      p = {
        ...p,
        x: from.x + Math.sin(w * 40) * 4 * w,
        y: lerp(from.y, topY(s, 0.94), k),
        scale: 1 - 0.06 * k,
      };
      break;
    case 'rush':
      p = { ...p, x: lerp(from.x, side, k), rot: -0.08 * dir * k };
      break;
    case 'roll':
      p = {
        ...p,
        x: lerp(from.x, side, k),
        y: lerp(from.y, lowY(s), easeIn(w)),
        squash: 0.12 * easeIn(w),
      };
      break;
    case 'hop':
      p = { ...p, y: from.y + 16 * k, squash: 0.16 * k };
      break;
    case 'whirl':
      p = { ...p, rot: 0.22 * Math.sin(w * TAU * 3) * w, scale: 1 - 0.05 * k };
      break;
  }
  return fitPose(p, s);
}

/** The strike: where the body is `q` (0 to 1) through it, having wound up from `from`. */
export function strikePose(
  strike: StrikeId,
  q: number,
  from: Pt,
  dir: number,
  s: BossStage,
): BodyPose {
  const start = windupPose(strike, 1, from, dir, s);
  const w = span(s);
  const low = lowY(s);
  const xA = s.home.x - dir * w;
  const xB = s.home.x + dir * w;
  let p: BodyPose = start;
  switch (strike) {
    case 'throw':
      p = {
        ...start,
        x: from.x + dir * 20 * Math.sin(Math.PI * q),
        y: from.y + 14 * Math.sin(Math.PI * q),
        rot: 0.12 * dir * Math.sin(Math.PI * q),
      };
      break;
    case 'lunge': {
      // Out fast, held big, then back.
      const k = easeOut(q / 0.42) * (1 - easeInOut((q - 0.74) / 0.26));
      p = {
        ...start,
        y: lerp(start.y, lerp(from.y, low, 0.85), k),
        scale: lerp(start.scale, LUNGE_SCALE, k),
        rot: lerp(start.rot, 0.05 * dir, k),
      };
      break;
    }
    case 'swoop':
      p = {
        ...start,
        x: lerp(xA, xB, easeInOut(q)),
        y: lerp(topY(s), low, Math.pow(Math.sin(Math.PI * q), 0.8)),
        rot: 0.22 * dir * Math.cos(Math.PI * q),
        scale: 1 + 0.16 * Math.sin(Math.PI * q),
      };
      break;
    case 'slam': {
      const fall = easeIn((q - 0.25) / 0.25);
      const landed = clamp01((q - 0.5) / 0.5);
      p = {
        ...start,
        x: from.x + (q < 0.25 ? Math.sin(q * 160) * 4 : 0),
        y: lerp(start.y, low, fall),
        scale: lerp(start.scale, 1.06, fall),
        squash: q < 0.5 ? -0.12 * fall : 0.3 * (1 - landed) * (1 - landed),
      };
      break;
    }
    case 'rush':
      p = {
        ...start,
        x: lerp(xA, xB, easeInOut(q)),
        y: lerp(from.y, low, 0.4 * Math.sin(Math.PI * q)),
        rot: 0.16 * dir * Math.sin(Math.PI * q),
        scale: 1 + 0.08 * Math.sin(Math.PI * q),
      };
      break;
    case 'roll':
      p = {
        ...start,
        x: lerp(xA, xB, q),
        y: low - Math.abs(Math.sin(Math.PI * 3 * q)) * 10,
        rot: (dir * (2 * w * q)) / (s.size * 0.42),
        squash: 0,
      };
      break;
    case 'hop': {
      const floor = lerp(from.y, low, 0.6);
      const air = Math.abs(Math.sin(Math.PI * 2 * q));
      const high = Math.min(floor - topY(s), s.size * 0.45);
      p = {
        ...start,
        x: lerp(from.x, Math.min(xB, Math.max(xA, from.x + dir * w * 1.2)), q),
        y: lerp(start.y, floor, easeOut(q * 2)) - high * air,
        squash: 0.24 * Math.max(0, 1 - air * 5) * (q > 0.05 ? 1 : 0),
      };
      break;
    }
    case 'whirl':
      p = {
        ...start,
        x: from.x + dir * Math.sin(TAU * q) * w * 0.35,
        y: lerp(from.y, low, 0.3 * Math.sin(Math.PI * q)),
        rot: dir * TAU * 2 * easeInOut(q),
        scale: 1 + 0.18 * Math.sin(Math.PI * q),
      };
      break;
  }
  return fitPose(p, s);
}

/** Seconds into the strike that missile `i` of `n` leaves. */
export function releaseS(strike: StrikeId, i: number, n: number): number {
  const t = STRIKES[strike];
  const k = n <= 1 ? 0.5 : i / (n - 1);
  return (t.strikeMs / 1000) * lerp(t.release[0], t.release[1], k);
}

/** Where the boss's hand is in a pose: a little above its middle. */
export const handOf = (p: BodyPose, size: number): Pt => ({
  x: p.x,
  y: p.y - size * 0.05 * p.scale,
});

/** The nearest whole number of turns to `rot`, so a rolled body comes to rest upright without unwinding. */
export const restTurn = (rot: number): number => Math.round(rot / TAU) * TAU;
