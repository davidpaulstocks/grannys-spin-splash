/**
 * Every number of free aim (docs/GARDEN_FREEAIM_2026-12-29.md). The owner: "loosen the lock onto enemies, so it's easy to feel in full
 * control of direction and power". Each pull toward a creature's centre now has a small capture, falls away smoothly with the gap
 * and never reaches full strength, so the player's own aim always still moves the landing. Lengths are logical px (gaps are px
 * outside a creature's body) and shares are 0 to 1.
 */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';

/** The kill switch of the soft-aim system: false (or `?freeaim=0` in a test build) and every option plays as option a. */
export const FREEAIM_ON = true;
export const FREEAIM_PARAM = 'freeaim';
/** The bug fixes (reach to the back of the lawn, one arc a throw, slow-mo only on a hit): `?fixes=0` in a test build turns them off to compare. */
export const FIXES_ON = true;
export const FIXES_PARAM = 'fixes';

/**
 * The aim options (the owner: "I'm using the current firing mechanism, and it's quite good... give me a couple of options to
 * test"): a is today's aim (the default), b is the same help gently reduced (a smaller capture that fades away as the aim moves off
 * and never holds it), c is pure free aim (no pull at all; the highlight only). Picked in a test build with `?aimopt=a|b|c`.
 */
export type AimOption = 'a' | 'b' | 'c';
export const AIMOPT_PARAM = 'aimopt';
export function optionFrom(search: string, links: boolean): AimOption {
  const v = links ? new URLSearchParams(search).get(AIMOPT_PARAM) : null;
  return v === 'b' || v === 'c' ? v : 'a';
}
export const AIM_OPTION: AimOption = optionFrom(pageSearch(), TEST_LINKS_ENABLED);

export type InputKind = 'mouse' | 'finger' | 'stick';

/** One pull's shape: full (`wmax`) inside `core` px of a body, then a smooth fall to nothing over `fade` px. A pull already engaged keeps `keep` more px of core. */
export interface PullShape {
  readonly core: number;
  readonly fade: number;
  readonly keep: number;
  readonly wmax: number;
}

export interface FreeAimNumbers {
  /** Where a point (the cursor, a tap, the stick's crosshair) is drawn onto a creature. */
  readonly point: PullShape;
  /** Where a pull's line is bent toward a creature (a finger's sling; the mouse's line is its cursor, so none). */
  readonly line: PullShape;
  /** The landing is drawn onto the creature's centre this near (px past its body), and a lock already held keeps `snapKeep` more. */
  readonly snapPad: number;
  readonly snapKeep: number;
}

/** How much of its soft assist each input gets under option b (0 to 1); option c has none and option a keeps today's own rules. */
export const OPTION_B_STRENGTH: Readonly<Record<InputKind, number>> = {
  mouse: 0.6,
  finger: 0.7,
  stick: 0.6,
};

const live = (kind: InputKind): number => (AIM_OPTION === 'b' ? OPTION_B_STRENGTH[kind] : 0);
const shape = (
  kind: InputKind,
  core: number,
  fade: number,
  keep: number,
  wmax: number,
): PullShape => ({
  core,
  fade,
  keep,
  wmax: wmax * live(kind),
});

export const FREEAIM: Readonly<Record<InputKind, FreeAimNumbers>> = {
  mouse: {
    point: shape('mouse', 8, 24, 6, 0.75),
    line: shape('mouse', 8, 26, 4, 0.4),
    snapPad: 6 * live('mouse'),
    snapKeep: 6 * live('mouse'),
  },
  finger: {
    point: shape('finger', 22, 52, 10, 0.8),
    line: shape('finger', 22, 58, 8, 0.5),
    snapPad: 12 * live('finger'),
    snapKeep: 8 * live('finger'),
  },
  stick: {
    point: shape('stick', 16, 40, 8, 0.75),
    line: shape('stick', 0, 0, 0, 0),
    snapPad: 8 * live('stick'),
    snapKeep: 6 * live('stick'),
  },
};

/** The first shots (the forgiving ones) widen a finger's capture by this much. */
export const FORGIVING_WIDEN = 1.4;

/**
 * Reach of a finger (docs: the thumb starts on the launcher and only reaches about 0.9 power straight down, 0.74 on a diagonal). A
 * press with little room below it has its full pull at this share of the room (so the glass's foot is full power), never shorter
 * than `minFullFrac` of the view's shorter side (a flick is not full), and the power then rises as the pull to this power
 * (1 = linear: before it was 1.3 on top of the depth curve's own 1.3).
 */
export const REACH = {
  fullOfRoom: 0.92,
  minFullFrac: 0.18,
  touchCurve: 1.0,
  minRoomPx: 150,
} as const;

/** A line bent by less than this weight is only a nudge: it does not name the creature as the target. */
export const LINE_ENTRY_MIN = 0.25;

/** Slow-motion only on a predicted hit (docs/GARDEN_FREEAIM_2026-12-29.md). false: the old throw-away pace on every flight. */
export const SLOWMO_HIT_ONLY = true;
/** The slow-mo's window before contact (ms, longest and shortest), its slowest speed share, and the share of the window each ease takes. */
export const SLOWMO = { maxMs: 320, minMs: 200, speed: 0.5, easeIn: 0.4, easeOut: 0.2 } as const;
/** One throw flies one arc (up once, down once): false lets the flight's lift wander as before. */
export const ONE_ARC = true;
/** A flier higher than the fence is reached by a full pull in its direction, never steered to: this many px under the screen's top is the highest a landing goes. */
export const SKY_TOP_MARGIN_PX = 24;

/**
 * Depth-aware cue (the owner: "I still get stuck on a nearby enemy... it's locked on the enemy at the front, but then it blasts the
 * back"): a creature takes the highlight, the lock or the bomb only when the LANDING is on it or within `padPx` px of its body, never
 * for merely standing on the ray in front of the landing. false (or `?cuepick=0` in a test build) is the old rule.
 */
export const CUEPICK_ON = true;
export const CUEPICK_PARAM = 'cuepick';
export const CUEPICK = {
  /** A creature further than this (px outside its body) from the landing is flown over: no cue, no hit. */
  padPx: 40,
  /** Option c's snap (the owner likes it, "power assisted... you have freedom still"): full inside `core` px of a body, gliding to nothing by `release` px. No hold: leaving it is instant. */
  snap: { core: 8, release: 34, wmax: 1 },
} as const;
