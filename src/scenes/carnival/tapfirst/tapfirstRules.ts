/** Pure rules of `tapfirst` (unit-tested): the arm, which lesson shows, the tap lesson's frame, and what stands still. */

import { TAPFIRST, TAP_TEACH } from './tapfirst.data';

export type TapfirstArm = 'on' | 'off';
export type LessonKind = 'tap' | 'pull';

export interface ArmResult {
  readonly arm: TapfirstArm;
  /** The session is in the experiment (a finger player, switch on): its marks are sent. */
  readonly marked: boolean;
}

/** The arm: off unless the switch is on and a finger is the first pointer; a forced arm wins over the deal, and with no deal every finger has the lesson. */
export function resolveArm(o: {
  readonly killSwitch: boolean;
  readonly finger: boolean;
  readonly dealt: boolean;
  readonly forced: string | undefined;
  readonly deal: () => string;
}): ArmResult {
  if (!o.killSwitch || !o.finger) return { arm: 'off', marked: false };
  if (o.forced === 'on' || o.forced === 'off') return { arm: o.forced, marked: o.dealt };
  if (!o.dealt) return { arm: 'on', marked: false };
  return { arm: o.deal() === 'on' ? 'on' : 'off', marked: true };
}

export interface LessonInput {
  readonly arm: TapfirstArm;
  readonly shots: number;
  readonly pulled: boolean;
  readonly pullShown: boolean;
  readonly liveMs: number;
}

/** The pull's one showing is due: 20 s in, no pull ever made, not shown yet. */
export function pullDue(i: LessonInput): boolean {
  return i.arm === 'on' && !i.pulled && !i.pullShown && i.shots > 0 && i.liveMs >= TAPFIRST.pullAtMs;
}

/** Which lesson the hand acts out: the old pull (arm off, or its one showing), else a tap. */
export function lessonKind(i: LessonInput): LessonKind {
  return i.arm === 'on' && !pullDue(i) ? 'tap' : 'pull';
}

export interface TapFrame {
  readonly hand: number;
  /** 0 at the start spot, 1 at the creature. */
  readonly rise: number;
  readonly down: boolean;
  /** The drop's progress from the muzzle, or -1. */
  readonly bolt: number;
  readonly flash: number;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const ease = (k: number): number => k * k * (3 - 2 * k);

/** What the tap lesson looks like `tMs` into its loop. */
export function tapFrame(tMs: number): TapFrame {
  const T = TAP_TEACH;
  const t = ((tMs % T.cycleMs) + T.cycleMs) % T.cycleMs;
  if (t < T.riseToMs)
    return { hand: clamp01(t / T.fadeInMs), rise: ease(t / T.riseToMs), down: false, bolt: -1, flash: 0 };
  if (t < T.pressToMs) return { hand: 1, rise: 1, down: true, bolt: -1, flash: 0 };
  if (t < T.boltToMs)
    return { hand: 1, rise: 1, down: false, bolt: (t - T.pressToMs) / (T.boltToMs - T.pressToMs), flash: 0 };
  if (t < T.flashToMs)
    return { hand: 1 - clamp01((t - T.boltToMs) / (T.flashToMs - T.boltToMs)), rise: 1, down: false, bolt: -1, flash: 1 - (t - T.boltToMs) / (T.flashToMs - T.boltToMs) };
  return { hand: 0, rise: 1, down: false, bolt: -1, flash: 0 };
}

export interface Spot {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

/** The ids that stayed within `stillPx` between `before` (a window ago) and `now`. */
export function stillIds(before: readonly Spot[], now: readonly Spot[], stillPx: number = TAPFIRST.stillPx): Set<number> {
  const was = new Map(before.map((s) => [s.id, s]));
  const out = new Set<number>();
  for (const s of now) {
    const b = was.get(s.id);
    if (b && Math.hypot(s.x - b.x, s.y - b.y) <= stillPx) out.add(s.id);
  }
  return out;
}

/** A drag from `down` to `at` long enough to be a pull. */
export function isPull(down: { x: number; y: number }, at: { x: number; y: number }, minPx: number = TAPFIRST.pulledPx): boolean {
  return Math.hypot(at.x - down.x, at.y - down.y) >= minPx;
}
