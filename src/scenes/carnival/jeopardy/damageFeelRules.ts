/**
 * Pure rules of how taking damage feels (unit-tested, no Phaser): the shake's trauma and its bounded
 * offsets, the red edge and its flash limits, the looming minion and its slam, the knocked hands, the
 * heartbeat at one heart and the broken heart's halves. Numbers are in `damageFeel.data.ts`.
 */

import {
  BREAK,
  FLASH,
  IMPACT,
  KNOCK,
  LOOM,
  LOW,
  MOTION,
  SHAKE,
  SLAM,
  type ImpactKind,
} from './damageFeel.data';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
const TAU = Math.PI * 2;

/** What all movement is multiplied by: 1, less on a phone, a quarter when less motion was asked for; a test link's number wins. */
export function motionScale(o: {
  lowPower: boolean;
  reducedMotion: boolean;
  override?: number | null;
}): number {
  if (o.override !== null && o.override !== undefined && Number.isFinite(o.override))
    return Math.max(0, Math.min(MOTION.overrideMax, o.override));
  if (o.reducedMotion) return MOTION.reduced;
  return o.lowPower ? MOTION.lowPower : MOTION.full;
}

/** The `?feel=<number>` of a test link's address (how much movement: 0 none, 1 whole), or null. */
export function feelOverride(search: string): number | null {
  const raw = new URLSearchParams(search).get('feel');
  if (raw === null || raw.trim() === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(0, Math.min(MOTION.overrideMax, n)) : null;
}

/** Trauma after a hit of `amount`: it adds up, and never passes 1. */
export function addTrauma(trauma: number, amount: number): number {
  return clamp01(clamp01(trauma) + Math.max(0, amount));
}

/** Trauma `dtS` seconds later: it drains steadily to nothing. */
export function decayTrauma(trauma: number, dtS: number): number {
  return Math.max(0, clamp01(trauma) - SHAKE.decayPerS * Math.max(0, dtS));
}

/** How long a hit's trauma takes to drain away, ms. */
export function traumaMs(trauma: number): number {
  return (clamp01(trauma) / SHAKE.decayPerS) * 1000;
}

/** The shake for a trauma: its square, so half the trauma is a quarter of the shake. */
export function shakeAmount(trauma: number): number {
  return Math.pow(clamp01(trauma), SHAKE.exponent);
}

/** A smooth wander between -1 and 1 at about `hz`, different for each `seed`. */
export function wander(tS: number, hz: number, seed: number): number {
  return 0.62 * Math.sin(TAU * hz * tS + seed) + 0.38 * Math.sin(TAU * hz * 1.93 * tS + seed * 2.7);
}

export interface ShakePose {
  /** Px the picture moves, and rad it rolls. */
  x: number;
  y: number;
  roll: number;
}

/** Where the shake puts the picture at clock `tS`: never beyond the caps times `motion`; a phone and a reduced-motion player roll less or not at all. */
export function shakePose(trauma: number, tS: number, motion: number, lowPower = false): ShakePose {
  const k = shakeAmount(trauma) * Math.max(0, motion);
  if (k <= 0) return { x: 0, y: 0, roll: 0 };
  const roll = motion <= MOTION.reduced ? 0 : lowPower ? MOTION.rollLowPower : 1;
  return {
    x: SHAKE.maxOffsetPx * k * wander(tS, SHAKE.hzX, 1.3),
    y: SHAKE.maxOffsetPx * k * wander(tS, SHAKE.hzY, 4.1),
    roll: roll === 0 ? 0 : SHAKE.maxRollRad * k * roll * wander(tS, SHAKE.hzRoll, 7.7),
  };
}

/** The camera's lurch `ms` after a hit of `px`: out along the hit's way, back past rest and still, or null when it is over. */
export function punchOffset(ms: number, px: number, motion: number): number | null {
  if (ms < 0 || ms >= SHAKE.punchMs) return null;
  const swing = Math.exp(-ms / SHAKE.punchTauMs) * Math.cos((TAU * ms) / SHAKE.punchPeriodMs);
  return px * Math.max(0, motion) * swing;
}

/** No red is ever more opaque than the cap. */
export function capRed(alpha: number): number {
  return Math.max(0, Math.min(FLASH.maxAlpha, Number.isFinite(alpha) ? alpha : 0));
}

/** The red edge's alpha `ms` after a hit that asked for `peak` and fades over `fadeMs`: a quick rise, then an easing fall. */
export function edgePulse(ms: number, peak: number, fadeMs: number): number {
  if (ms < 0 || ms >= FLASH.attackMs + fadeMs) return 0;
  const top = capRed(peak);
  if (ms < FLASH.attackMs) return top * (ms / FLASH.attackMs);
  const k = 1 - (ms - FLASH.attackMs) / Math.max(1, fadeMs);
  return top * k * k;
}

export interface EdgeWeights {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/**
 * How strongly each screen edge shows a hit that landed at (x, y) of a view: the edge nearest it is
 * whole, the farthest shows `FLASH.farWeight`. A hit in the dead centre lights all four alike.
 */
export function edgeWeights(
  x: number,
  y: number,
  v: { left: number; right: number; top: number; bottom: number },
): EdgeWeights {
  const fx = clamp01((x - v.left) / Math.max(1, v.right - v.left));
  const fy = clamp01((y - v.top) / Math.max(1, v.bottom - v.top));
  const near = (d: number): number => FLASH.farWeight + (1 - FLASH.farWeight) * (1 - clamp01(d));
  const raw = { top: near(fy), bottom: near(1 - fy), left: near(fx), right: near(1 - fx) };
  const most = Math.max(raw.top, raw.bottom, raw.left, raw.right);
  return {
    top: raw.top / most,
    bottom: raw.bottom / most,
    left: raw.left / most,
    right: raw.right / most,
  };
}

export type EdgeName = keyof EdgeWeights;

/** The edge a hit at (x, y) is nearest: the one the red leans to (the bottom wins a tie: that is where Granny's hands are). */
export function nearestEdge(
  x: number,
  y: number,
  v: { left: number; right: number; top: number; bottom: number },
): EdgeName {
  const w = edgeWeights(x, y, v);
  const order: EdgeName[] = ['bottom', 'top', 'left', 'right'];
  return order.reduce((best, e) => (w[e] > w[best] + 1e-9 ? e : best), 'bottom' as EdgeName);
}

/**
 * The red is two layers: a frame round the whole screen and one strip on the edge nearest the hit.
 * Given what the frame shows now (`frameNow`, the low-health glow may already be up) and what the
 * nearest edge should peak at (`target`), this is the strip's alpha, so that the two together are
 * exactly `target` there and never more than the cap.
 */
export function stripAlpha(target: number, frameNow: number): number {
  const top = capRed(target);
  const frame = clamp01(frameNow);
  if (frame >= top || frame >= 1) return 0;
  return clamp01(1 - (1 - top) / (1 - frame));
}

/** The frame's own alpha for a hit whose nearest edge shows `target`: the far edges show `FLASH.farWeight` of it. */
export function frameAlpha(target: number): number {
  return capRed(target) * FLASH.farWeight;
}

/** Keeps the edge from flashing more than `FLASH.maxPerSecond` times in any second: every flash asks first. */
export class FlashGate {
  private _at: number[] = [];

  /** True (and counted) when a flash may begin at `nowMs`. */
  allow(nowMs: number): boolean {
    this._at = this._at.filter((t) => nowMs - t < FLASH.windowMs && t <= nowMs);
    if (this._at.length >= FLASH.maxPerSecond) return false;
    this._at.push(nowMs);
    return true;
  }
}

/** The heartbeat's shape over one beat (`phase` 0 to 1): a tall "lub", a smaller "dub", then rest. 0 to 1. */
export function heartbeat(phase: number): number {
  const p = ((phase % 1) + 1) % 1;
  const bump = (at: number, w: number): number => Math.exp(-(((p - at) / w) ** 2));
  return clamp01(bump(LOW.lubAt, LOW.lubWidth) + LOW.dubHeight * bump(LOW.dubAt, LOW.dubWidth));
}

/** The edge's alpha at one heart, for a beat `phase`; `beating` false leaves only the rest glow. */
export function lowEdgeAlpha(phase: number, beating = true): number {
  const a = LOW.restAlpha + (LOW.maxAlpha - LOW.restAlpha) * (beating ? heartbeat(phase) : 0);
  return Math.min(LOW.maxAlpha, capRed(a));
}

/** How far a falling minion is from the play line (0) to the floor (1). */
export function loomProgress(y: number, lineY: number, landY: number): number {
  return clamp01((y - lineY) / Math.max(1, landY - lineY));
}

/** A looming minion's size against its own: 1 at the play line, `LOOM.max` at the floor, growing fastest at the end. */
export function loomScale(p: number): number {
  return 1 + (LOOM.max - 1) * Math.pow(clamp01(p), LOOM.power);
}

/** The shadow over Granny's hands for a minion `p` of the way down: darker and wider as it nears. */
export function shadowLook(p: number): { alpha: number; scale: number } {
  const k = clamp01(p);
  return { alpha: LOOM.shadowAlpha * (0.25 + 0.75 * k), scale: 0.45 + 0.55 * k };
}

export type SlamPhase = 'in' | 'hold' | 'burst' | 'done';

export interface SlamPose {
  phase: SlamPhase;
  /** 0 at the floor line, 1 on the hands. */
  travel: number;
  /** Size against the size it landed at, across and down (flattened while it is held). */
  scaleX: number;
  scaleY: number;
  alpha: number;
}

/** The slam `ms` after the minion reached the floor, for a hit that holds the world `holdMs`. The impact is the first `hold` frame. */
export function slamPose(ms: number, holdMs: number): SlamPose {
  if (ms < SLAM.inMs) {
    const k = Math.pow(clamp01(ms / SLAM.inMs), 2);
    const s = 1 + (SLAM.grow - 1) * k;
    return { phase: 'in', travel: k, scaleX: s, scaleY: s, alpha: 1 };
  }
  const held = ms - SLAM.inMs;
  if (held < holdMs)
    return {
      phase: 'hold',
      travel: 1,
      scaleX: SLAM.grow * SLAM.squashX,
      scaleY: SLAM.grow * SLAM.squashY,
      alpha: 1,
    };
  const k = clamp01((held - holdMs) / SLAM.burstMs);
  if (k >= 1) return { phase: 'done', travel: 1, scaleX: 0, scaleY: 0, alpha: 0 };
  const s = SLAM.grow * (1 + (SLAM.burstGrow - 1) * k);
  return { phase: 'burst', travel: 1, scaleX: s, scaleY: s, alpha: 1 - k };
}

/** Which hit this is: the last heart is always the biggest, a staged minion is a minion, and with a villain up an unstaged hit is his own. */
export function impactKind(ko: boolean, staged: ImpactKind | null, bossUp: boolean): ImpactKind {
  if (ko) return 'ko';
  return staged ?? (bossUp ? 'boss' : 'minion');
}

/** The world stands still for this long at a hit of `kind`, ms. */
export function hitStopFor(kind: ImpactKind): number {
  return IMPACT[kind].hitStopMs;
}

export interface KnockPose {
  /** Px the hands are shoved down, rad they tip, share they are squashed. */
  downPx: number;
  tiltRad: number;
  squash: number;
}

/** Granny's hands `ms` after a hit of `strength`: shoved down and tipped, wobbling back; null when they are still. */
export function rigKnock(ms: number, strength: number): KnockPose | null {
  if (ms < 0 || ms >= KNOCK.ms || strength <= 0) return null;
  const env = Math.exp(-ms / KNOCK.tauMs);
  const swing = Math.cos((TAU * ms) / KNOCK.periodMs);
  const k = Math.min(2, strength);
  return {
    downPx: KNOCK.downPx * k * env * (0.6 + 0.4 * swing),
    tiltRad: KNOCK.tiltRad * k * env * Math.sin((TAU * ms) / KNOCK.periodMs),
    squash: KNOCK.squash * Math.min(1, k) * env * Math.max(0, swing),
  };
}

export interface HalfPose {
  x: number;
  y: number;
  rot: number;
  alpha: number;
}

/** One half of a broken heart `ms` after it broke: `side` -1 flies left, 1 right; both rise, fall and spin away. Null when gone. */
export function halfPose(ms: number, side: -1 | 1, scale = 1): HalfPose | null {
  if (ms < 0 || ms >= BREAK.lifeMs) return null;
  const t = ms / 1000;
  const k = ms / BREAK.lifeMs;
  return {
    x: side * BREAK.apartSpeed * scale * t,
    y: (-BREAK.upSpeed * t + 0.5 * BREAK.gravity * t * t) * scale,
    rot: side * BREAK.spin * t,
    alpha: 1 - k * k,
  };
}

/** The heart row's shudder `ms` after a heart broke, px sideways (0 when it is over). */
export function rowShake(ms: number): number {
  if (ms < 0 || ms >= BREAK.rowShakeMs) return 0;
  const k = 1 - ms / BREAK.rowShakeMs;
  return BREAK.rowShakePx * k * Math.sin((TAU * BREAK.rowShakeHz * ms) / 1000);
}
