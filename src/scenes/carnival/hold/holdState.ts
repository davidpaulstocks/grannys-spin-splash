/**
 * HOLD's session state, in the module like `levelState.ts` (nothing is saved) and free of the engine, so
 * the jeopardy's pure rules and the losses can read it: the dealt arm, the pace, whether the first dive
 * has been taught, a place restarted and not yet shot in, and who takes the creatures that got away.
 */

import type { CarnivalTarget } from '../CarnivalTarget';
import type { ThreatLike } from '../jeopardy/MinionSlam';
import { PACE } from './hold.data';
import type { HoldArm } from './holdRules';

let arm: HoldArm | null = null;
let pace: number = PACE.start;
let taught = false;
let restarted = false;
let threats: (() => readonly ThreatLike[]) | null = null;
let sink: ((t: CarnivalTarget) => void) | null = null;

/** Whether this session plays HOLD: false until the arm has been dealt. */
export function holdOn(): boolean {
  return arm === 'on';
}

/** The dealt arm, or null. */
export const dealtHoldArm = (): HoldArm | null => arm;
export function setHoldArm(a: HoldArm | null): void {
  arm = a;
}

export const holdPace = (): number => pace;
export function setHoldPace(p: number): void {
  pace = p;
}

/** Whether the session's first dive (the near miss) has been thrown. */
export const diveTaught = (): boolean => taught;
export function markDiveTaught(): void {
  taught = true;
}

/** A knock-out restarted the place, and no shot has been fired in it yet. */
export const placeRestarted = (): boolean => restarted;
export function setPlaceRestarted(on: boolean): void {
  restarted = on;
}

const NO_THREATS: readonly ThreatLike[] = [];

/** The dives in the air, for the picture of one looming and slamming into her hands (`MinionSlam`); empty with the arm off. */
export const diveThreats = (): readonly ThreatLike[] => threats?.() ?? NO_THREATS;
export function setDiveThreats(fn: (() => readonly ThreatLike[]) | null): void {
  threats = fn;
}

/** Who is told of a creature that left the wall alive (null: nobody). */
export function setEscaperSink(fn: ((t: CarnivalTarget) => void) | null): void {
  sink = fn;
}

/** A creature left the wall unsplashed: it may come back. */
export function noteEscaper(t: CarnivalTarget): void {
  sink?.(t);
}

/** Forgets the session (tests). */
export function resetHoldState(): void {
  arm = null;
  pace = PACE.start;
  taught = restarted = false;
  sink = null;
  threats = null;
}
