/** The sling lesson's timing and geometry (pure, unit-tested): when the hand shows, and the press, pull, release it acts out. */

import { CTL } from './controls.data';
import type { Pt } from './slingRules';

export const TEACH = {
  cycleMs: 3500,
  fadeInMs: 350,
  pullFromMs: 500,
  pullToMs: 1400,
  holdToMs: 1800,
  releaseToMs: 2050,
  boltToMs: 2450,
  /** The hand comes back after this long with no press, or sooner while a padlock is waiting to be sprayed. */
  idleMs: 6000,
  idleCageMs: 2500,
  /** A new player is reminded on any idle; later a few times only. */
  newcomerShots: 12,
  laterReminders: 2,
  pullPx: 150,
  /** How far above the muzzle the finger comes down, and the lowest the finger may go (from the view's bottom). */
  anchorAboveMuzzlePx: 150,
  floorPx: 70,
  /** With no target the lesson aims this far straight up, px. */
  freeReachPx: 440,
} as const;

export interface TeachFrame {
  /** The hand's opacity, 0 to 1. */
  readonly hand: number;
  /** How far back the finger is, 0 (at the press) to 1 (full lesson pull). */
  readonly pull: number;
  /** The band and the dotted line are drawn. */
  readonly band: boolean;
  /** The water drop's progress along the line, or -1 when it is not flying. */
  readonly bolt: number;
  /** The target's pulse after the hit, 0 to 1 (0 when none). */
  readonly flash: number;
  /** The finger is down (the hand shrinks a little). */
  readonly down: boolean;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const ease = (k: number): number => k * k * (3 - 2 * k);

/** What the lesson looks like `tMs` into its loop. */
export function teachFrame(tMs: number): TeachFrame {
  const t = ((tMs % TEACH.cycleMs) + TEACH.cycleMs) % TEACH.cycleMs;
  const T = TEACH;
  const fadeIn = clamp01(t / T.fadeInMs);
  if (t < T.pullFromMs)
    return { hand: fadeIn, pull: 0, band: false, bolt: -1, flash: 0, down: t > T.fadeInMs };
  if (t < T.pullToMs) {
    const k = ease((t - T.pullFromMs) / (T.pullToMs - T.pullFromMs));
    return { hand: 1, pull: k, band: true, bolt: -1, flash: 0, down: true };
  }
  if (t < T.holdToMs) return { hand: 1, pull: 1, band: true, bolt: -1, flash: 0, down: true };
  if (t < T.releaseToMs) {
    const k = (t - T.holdToMs) / (T.releaseToMs - T.holdToMs);
    return { hand: 1 - k, pull: 1 - k * 0.6, band: true, bolt: -1, flash: 0, down: false };
  }
  if (t < T.boltToMs) {
    const k = (t - T.releaseToMs) / (T.boltToMs - T.releaseToMs);
    return { hand: 0, pull: 0, band: true, bolt: k, flash: 0, down: false };
  }
  const flash = clamp01(1 - (t - T.boltToMs) / 500);
  return { hand: 0, pull: 0, band: false, bolt: -1, flash, down: false };
}

export interface TeachInput {
  readonly shots: number;
  readonly idleMs: number;
  /** A real press is happening right now. */
  readonly pressing: boolean;
  /** A padlock is lit and waiting to be sprayed. */
  readonly cageWaiting: boolean;
  /** How many reminders have been shown after the newcomer phase. */
  readonly reminders: number;
}

/** Whether the lesson shows: from the start until the first shot, and again after an idle spell. */
export function shouldTeach(i: TeachInput): boolean {
  if (i.pressing) return false;
  if (i.shots === 0) return true;
  const wait = i.cageWaiting ? TEACH.idleCageMs : TEACH.idleMs;
  if (i.idleMs < wait) return false;
  return i.cageWaiting || i.shots < TEACH.newcomerShots || i.reminders < TEACH.laterReminders;
}

export interface TeachGeometry {
  readonly anchor: Pt;
  /** The finger's place at a full lesson pull. */
  readonly fingerEnd: Pt;
  readonly angle: number;
  /** The far end of the dotted line (the target, or open sky). */
  readonly tip: Pt;
}

/** Where the finger goes down and drags to, so the water flies at `target` (or straight up with none), all inside the view. */
export function teachGeometry(
  muzzle: Pt,
  target: Pt | null,
  bottom: number,
  pullPx: number = TEACH.pullPx,
): TeachGeometry {
  const angle = target ? Math.atan2(target.y - muzzle.y, target.x - muzzle.x) : -Math.PI / 2;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let anchor = { x: muzzle.x, y: muzzle.y - TEACH.anchorAboveMuzzlePx };
  let end = { x: anchor.x - dx * pullPx, y: anchor.y - dy * pullPx };
  const limit = bottom - TEACH.floorPx;
  if (end.y > limit) {
    const up = end.y - limit;
    anchor = { x: anchor.x, y: anchor.y - up };
    end = { x: end.x, y: limit };
  }
  const tip = target ?? {
    x: muzzle.x + dx * TEACH.freeReachPx,
    y: muzzle.y + dy * TEACH.freeReachPx,
  };
  return { anchor, fingerEnd: end, angle, tip };
}

/** The finger's place `pull` (0 to 1) of the way along the lesson drag. */
export function fingerAt(g: TeachGeometry, pull: number): Pt {
  return {
    x: g.anchor.x + (g.fingerEnd.x - g.anchor.x) * pull,
    y: g.anchor.y + (g.fingerEnd.y - g.anchor.y) * pull,
  };
}

/** The lesson's drag is a pull the sling accepts as a full-power shot. */
export const LESSON_PULL_OK = TEACH.pullPx >= CTL.minPullPx && TEACH.pullPx <= CTL.maxPullPx + 1;
