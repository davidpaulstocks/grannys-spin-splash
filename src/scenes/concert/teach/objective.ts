/**
 * The ONE thing the player is told to hit right now (pure, unit-tested). Every hand, ring and demo
 * drag points at this and nothing else, so two things are never lit at once. Priority: a pop-up in
 * flight during the opening script, then the empty chair, then the blaster crate, else the nearest
 * instrument that has stopped.
 */

import { SPINNER_STATE_THRESHOLDS } from '../../../entities/spinner/spinner.data';
import { OBJECTIVE } from './objective.data';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

export type ObjectiveKind = 'popup' | 'chair' | 'prize' | 'instrument';

/** A place something can be hit: its centre and the radius of its body. */
export interface Spot extends Pt {
  readonly radius: number;
  /** Where it will be `seconds` from now (a flying pop-up); absent for a thing that stands still. */
  readonly lead?: (seconds: number) => Pt;
  /**
   * The thumb stick can put the crosshair on it now. A chair that cannot be bought yet is not in
   * the stick's reach (the band's clamp stops short of it), so a drag demo must not aim there.
   * Absent means reachable.
   */
  readonly reachable?: boolean;
}

/** The chosen target. `id` is stable while it stays the same instrument. */
export interface Objective extends Spot {
  readonly kind: ObjectiveKind;
  readonly id: string;
}

export interface ObjectiveInputs {
  /** Milliseconds of play so far (the weather clock). */
  readonly playMs: number;
  /** Everything in flight across the wall. */
  readonly popups: readonly Spot[];
  readonly chair: Spot | null;
  readonly prize: Spot | null;
  /** Stopped instruments, with an id each. */
  readonly stopped: readonly (Spot & { readonly id: string })[];
  /** Where the player's aim (or Granny) is: nearest-ness is measured from here. */
  readonly from: Pt;
  /** The instrument chosen last frame, kept while it is still stopped so the mark does not flicker. */
  readonly keep: string | null;
  /**
   * A padlock waits for the band and no chair can be bought now: a quiet instrument comes before
   * the empty chair and the crate (the hand must point at what the padlock needs).
   */
  readonly padlockFirst?: boolean;
}

/** An instrument with its speed, for choosing what a waiting padlock needs. */
export interface SpeedSpot extends Spot {
  readonly id: string;
  readonly speed: number;
}

/**
 * The instruments a waiting padlock needs water on: the ones below medium speed; if every
 * instrument is at least medium, those with the lowest speed that are not at full speed. Never one
 * already at full speed (Poki mobile playtest, 2026-12-19: the hand sat on a big full-speed
 * instrument while a small quiet violin waited). Empty when the whole band is at full speed.
 */
export function padlockNeeds(all: readonly SpeedSpot[]): readonly SpeedSpot[] {
  const notFull = all.filter((s) => s.speed < SPINNER_STATE_THRESHOLDS.full);
  const quiet = notFull.filter((s) => s.speed < SPINNER_STATE_THRESHOLDS.medium);
  if (quiet.length > 0) return quiet;
  if (notFull.length === 0) return [];
  const lowest = Math.min(...notFull.map((s) => s.speed));
  return notFull.filter((s) => s.speed <= lowest + 1e-6);
}

const dist = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The objective, or null when nothing is worth pointing at. */
export function pickObjective(i: ObjectiveInputs): Objective | null {
  if (i.playMs < OBJECTIVE.popupUntilMs && i.popups.length > 0) {
    let best = i.popups[0];
    for (const p of i.popups) if (dist(p, i.from) < dist(best, i.from)) best = p;
    return { ...best, kind: 'popup', id: 'popup' };
  }
  if (i.padlockFirst && i.stopped.length > 0) return pickQuiet(i);
  if (i.chair) return { ...i.chair, kind: 'chair', id: 'chair' };
  if (i.prize) return { ...i.prize, kind: 'prize', id: 'prize' };
  return pickQuiet(i);
}

/** The quiet instrument: the one kept from last frame while it is still quiet, else the nearest big one. */
function pickQuiet(i: ObjectiveInputs): Objective | null {
  const kept = i.keep ? i.stopped.find((s) => s.id === i.keep) : undefined;
  if (kept) return { ...kept, kind: 'instrument' };
  const best = nearestBig(i.stopped, i.from);
  return best ? { ...best, kind: 'instrument' } : null;
}

/**
 * The quiet instrument to point at: among those at least `BIG_SHARE` as big as the biggest quiet
 * one, the nearest to the aim. Never a small one in a far row (Poki mobile playtest, 2026-12-19:
 * the hand pointed at a tiny dark instrument far from the player's aim).
 */
export function nearestBig<T extends Spot>(quiet: readonly T[], from: Pt): T | null {
  if (quiet.length === 0) return null;
  const biggest = Math.max(...quiet.map((s) => s.radius));
  let best: T | null = null;
  for (const s of quiet) {
    if (s.radius < biggest * OBJECTIVE.bigShare) continue;
    if (!best || dist(s, from) < dist(best, from)) best = s;
  }
  return best;
}

/** True unless the spot is known to be out of a finger's reach. */
export function isReachable(o: Spot | null): boolean {
  return o !== null && o.reachable !== false;
}

/** Where the hand and ring should be: a moving target a little ahead, a still one on its centre. */
export function objectivePoint(o: Objective): Pt {
  return o.lead ? o.lead(OBJECTIVE.leadS) : { x: o.x, y: o.y };
}

/**
 * How long (ms) the aim has been near the objective: it grows while the aim is within
 * OBJECTIVE.settlePx of the objective's centre (or on its body), and resets when it leaves.
 */
export function nextDwell(
  dwellMs: number,
  aim: Pt | null,
  o: Objective | null,
  dtMs: number,
): number {
  if (!aim || !o) return 0;
  const near = dist(aim, o) <= Math.max(OBJECTIVE.settlePx, o.radius);
  return near ? dwellMs + dtMs : 0;
}

/** True once the aim has been settled on the objective long enough for the hand to go away. */
export function settled(dwellMs: number): boolean {
  return dwellMs >= OBJECTIVE.settleMs;
}
