/** The stage's set-piece shots as pure rules (unit-tested): a world's fly-in, the gloat's push-in, the cage break's orbit and the win's pull-back. Each is a target the eye eases toward, hushed whenever the player is aiming. */

import { SHOT } from './shot.data';

export interface ShotState {
  /** Seconds since the world's fly-in began; null once it is over. */
  entryS: number | null;
  /** Seconds since the cage began to break; null when no orbit runs. */
  orbitS: number | null;
  /** The smoothed framing of the held shots. */
  gloat: number;
  win: number;
  /** 1 when free to move the eye, easing to 0 while a finger or mouse is aiming. */
  calm: number;
}

export interface ShotInput {
  readonly aiming: boolean;
  readonly gloat: boolean;
  readonly win: boolean;
  /** A weak device gets a shorter, smaller fly-in. */
  readonly low: boolean;
}

export interface ShotOffset {
  readonly x: number;
  readonly y: number;
  readonly dolly: number;
}

export const newShots = (): ShotState => ({ entryS: 0, orbitS: null, gloat: 0, win: 0, calm: 1 });

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const ease = (dtMs: number, tau: number): number => 1 - Math.exp(-clamp(dtMs, 0, 64) / tau);

/** The fly-in's offset `ageS` seconds in: far, high and aside, easing out to nothing. */
export function entryOffset(ageS: number, low: boolean, side = 1): ShotOffset {
  const e = SHOT.entry;
  const total = low ? e.lowS : e.s;
  const t = clamp(ageS / total, 0, 1);
  const left = (1 - t) * (1 - t) * (1 - t);
  const k = low ? e.lowScale : 1;
  return { x: e.x * k * side * left, y: e.y * k * left, dolly: e.dolly * k * left };
}

/** The orbit's offset `ageS` seconds after the cage began to break: out to one side and across, pushing in, and home. */
export function orbitOffset(ageS: number): ShotOffset {
  const o = SHOT.orbit;
  const u = clamp(ageS / o.s, 0, 1);
  const env = Math.sin(Math.PI * u);
  return {
    x: o.x * Math.sin(2 * Math.PI * u) * Math.sqrt(env),
    y: o.y * env,
    dolly: o.dolly * env,
  };
}

/** Starts the orbit (once; a second call while one runs does nothing). */
export function startOrbit(s: ShotState): void {
  if (s.orbitS === null) s.orbitS = 0;
}

/** Restarts the fly-in for a new world. */
export function startEntry(s: ShotState): void {
  s.entryS = 0;
}

/** One frame: steps the shots and returns what to add to the eye. */
export function stepShots(s: ShotState, i: ShotInput, dtMs: number, side = 1): ShotOffset {
  const dt = clamp(dtMs, 0, 64);
  s.calm += ((i.aiming ? 0 : 1) - s.calm) * ease(dt, SHOT.hushTauMs);
  const g = SHOT.gloat;
  const w = SHOT.win;
  s.gloat += ((i.gloat ? 1 : 0) - s.gloat) * ease(dt, g.tauMs);
  s.win += ((i.win ? 1 : 0) - s.win) * ease(dt, w.tauMs);
  let x = 0;
  let y = g.y * s.gloat + w.y * s.win;
  let dolly = g.dolly * s.gloat + w.dolly * s.win;
  if (s.entryS !== null) {
    s.entryS += dt / 1000;
    if (s.entryS >= (i.low ? SHOT.entry.lowS : SHOT.entry.s)) s.entryS = null;
    else {
      const e = entryOffset(s.entryS, i.low, side);
      x += e.x * s.calm;
      y += e.y * s.calm;
      dolly += e.dolly * s.calm;
    }
  }
  if (s.orbitS !== null) {
    s.orbitS += dt / 1000;
    if (s.orbitS >= SHOT.orbit.s) s.orbitS = null;
    else {
      const o = orbitOffset(s.orbitS);
      x += o.x * s.calm;
      y += o.y * s.calm;
      dolly += o.dolly * s.calm;
    }
  }
  return { x, y, dolly };
}
