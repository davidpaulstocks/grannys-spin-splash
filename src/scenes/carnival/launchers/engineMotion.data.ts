/**
 * How each engine moves, knocks and shows its release under the `eng` arm (docs/CARNIVAL_LAUNCHER_
 * COLLECTION_STRATEGY.md section 3.3, E2): read by `engineRules.ts`, `rig/engineMotionRules.ts` and
 * `rig/EngineFx.ts`. Starting values for tuning by eye; the pull's length, its filling time, the camera
 * knock, the kick's px and the tether are `engine.data.ts`'s. Kept subtle where the painted released
 * frame shows the motion.
 */

import type { EngineId } from './catalog.types';
import { ENGINES } from './engine.data';

const kick = (e: EngineId): number => ENGINES[e].kickPx;

/** How the rig moves on release (px along its barrel, + back; a hop is px up). */
export type ReleaseMotion =
  /** The sling's whip and lunge, as today. */
  | { readonly kind: 'lunge'; readonly scale: number }
  /** Two lunges `gapMs` apart, the first `scale` of the sling's, the second `second` of it. */
  | {
      readonly kind: 'double';
      readonly scale: number;
      readonly gapMs: number;
      readonly second: number;
    }
  /** A flat kick back of `px`, settling over `ms`. */
  | { readonly kind: 'recoil'; readonly px: number; readonly ms: number }
  /** Forward past rest and back `wobbles` times, dying over `ms`. */
  | { readonly kind: 'wobble'; readonly px: number; readonly wobbles: number; readonly ms: number }
  /** The stand hops `px` up and comes down over `ms`. */
  | { readonly kind: 'hop'; readonly px: number; readonly ms: number }
  /** The frame jumps forward `px` and settles, its peak at `peakMs`. */
  | { readonly kind: 'jump'; readonly px: number; readonly peakMs: number }
  /** The carriage rolls back `px` in `outMs` and creeps home over `homeMs`. */
  | { readonly kind: 'roll'; readonly px: number; readonly outMs: number; readonly homeMs: number }
  /** The arm swings (rig/ArmRig.ts); the machine drops `px` with a thud as the arm lands, at `atMs`. */
  | { readonly kind: 'thud'; readonly px: number; readonly atMs: number };

export const ENGINE_RELEASE: Readonly<Record<EngineId, ReleaseMotion>> = {
  sling: { kind: 'lunge', scale: 1 },
  wrist: { kind: 'double', scale: kick('wrist') / kick('sling'), gapMs: 30, second: 0.55 },
  crossbow: { kind: 'recoil', px: kick('crossbow'), ms: 170 },
  // The table gives a spring no kick: its release is the overshoot.
  spring: { kind: 'wobble', px: 14, wobbles: 3, ms: 540 },
  pump: { kind: 'recoil', px: kick('pump'), ms: 220 },
  ballista: { kind: 'hop', px: kick('ballista'), ms: 240 },
  catapult: { kind: 'jump', px: kick('catapult'), peakMs: 70 },
  cannon: { kind: 'roll', px: kick('cannon'), outMs: 70, homeMs: 400 },
  trebuchet: { kind: 'thud', px: 4, atMs: 140 },
  colossus: { kind: 'thud', px: 6, atMs: 140 },
};

/** The pull's draw-back returns to rest this fast on release, ms (an engine that does not lunge). */
export const DRAW_RETURN_MS = 28;

/** How each engine looks as the pull charges: a tremble near full (radians), a lift (height share), a lean back (px). */
export interface ChargeMotion {
  readonly tremble: number;
  readonly lift: number;
  readonly lean: number;
}

const STILL: ChargeMotion = { tremble: 0, lift: 0, lean: 0 };

export const ENGINE_CHARGE: Readonly<Record<EngineId, ChargeMotion>> = {
  sling: STILL,
  wrist: STILL,
  crossbow: STILL,
  spring: { tremble: 0.03, lift: 0, lean: 0 },
  pump: { tremble: 0.02, lift: 0, lean: 0 },
  ballista: STILL,
  catapult: { tremble: 0, lift: 0, lean: 8 },
  cannon: { tremble: 0, lift: 0.04, lean: 0 },
  trebuchet: STILL,
  colossus: STILL,
};

/** The tremble's speed, radians a ms. */
export const TREMBLE_RATE = 0.11;

/** What each engine shows on release, beyond its motion (baked pictures, rig/EngineFx.ts). */
export type ReleaseFx = 'none' | 'puff' | 'dust' | 'cannon' | 'glow';

export const ENGINE_FX: Readonly<Record<EngineId, ReleaseFx>> = {
  sling: 'none',
  wrist: 'none',
  crossbow: 'none',
  spring: 'none',
  pump: 'puff',
  ballista: 'dust',
  catapult: 'dust',
  cannon: 'cannon',
  trebuchet: 'dust',
  colossus: 'glow',
};

/** A plain click (no pull) kicks the rig this far, px (+ back, - forward). */
export const ENGINE_TAP_KICK: Readonly<Record<EngineId, number>> = {
  sling: 22,
  wrist: 24,
  crossbow: 12,
  spring: 10,
  pump: 18,
  ballista: 10,
  catapult: -14,
  cannon: 30,
  trebuchet: 4,
  colossus: 4,
};

/**
 * Today's knock (the sling's, camera 1): its length, ms, and its strength at no pull and at a full one.
 * Under the `eng` arm the table's camera number n makes it `1 + perStep x (n - 1)` times stronger (a
 * colossus 3.7) and `msPerCamera` longer a step, its travel never past `capPx` on a view `refWidth`
 * wide. Phaser's shake travels `strength x width x zoom` and this game's camera is zoomed by the render
 * scale, so today's knock travels 5.8 px at a full pull on a 1x screen and 23 px on a 2x one; under the
 * arm the strength is divided by the render scale squared, so every screen sees the 1x travel.
 */
export const KNOCK = {
  ms: 80,
  base: 0.0015,
  perPower: 0.003,
  msPerCamera: 14,
  perStep: 0.45,
  capPx: 22,
  refWidth: 1280,
} as const;

/** A machine draws a full pull this much longer per class above 3. */
export const CLASS_DRAW = 0.08;
