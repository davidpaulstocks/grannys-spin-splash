/**
 * THE VILLAIN FROM SECOND 0 (the owner, 2026-12-25, after the rebuilt first ten seconds: "it feels like a
 * mini tutorial wave before the game actually begins... the scarecrow only comes in to warn you after a
 * few seconds"). On a first-ever player's first Garden (where `first10/` runs) the villain is already on
 * screen at frame 0, small, at the top, laughing with the caged singer under his arm; in under a second he
 * swings the cage into its corner (three padlocks clank on), waves his minions at the player and flaps
 * away. Play is never paused, nothing is held, and he sits under the creatures. When wave 1 is cleared he
 * swoops back, shaken and cross, rattles the cage, FREE THE BAND! goes up with the hand on the cage, and
 * wave 2 follows. `OPENING_VILLAIN = false` gives the first ten seconds as they were (his hurried warning
 * after wave 1).
 */

import { PAYOFF_FAST } from '../firstmin/firstmin.data';
import { firstminOn } from '../firstmin/firstminRules';

/** The kill switch. */
export const OPENING_VILLAIN = true;

/** The gag at frame 0, ms of the scene's clock. Every beat is garnish under the player's first throws. */
export const GAG = {
  /** He laughs where he hovers, the cage under his arm, until he swings it. */
  swingFromMs: 120,
  /** The cage lands in its corner (the corner cage takes over a beat after). */
  landMs: 640,
  /** My cage squashes and settles for this long after landing, then the corner cage is all there is. */
  settleMs: 150,
  /** The three padlocks clank on, one after another (ms of the scene's clock), each dropping for `lockDropMs`. */
  locksAtMs: [700, 820, 940] as readonly number[],
  lockDropMs: 150,
  /** The corner's own pips take over at this time (they fade in), and mine fade out over `lockFadeMs`. */
  pipsFromMs: 1120,
  lockFadeMs: 200,
  /** He waves his minions at the player: lean in, whoosh. */
  gestureFromMs: 260,
  gestureToMs: 640,
  /** He flaps up and away out of the top. */
  exitFromMs: 900,
  exitToMs: 1400,
} as const;

/** The payoff when wave 1 is cleared (ms from its start): no more than two seconds. */
const PAYOFF_SLOW = {
  /** It waits for wave 1's first padlock to pop (he comes back shaken because of it), then this long more, ms; never longer than `waitLockMaxMs` in all. */
  afterLockMs: 350,
  waitLockMaxMs: 1600,
  /** A level-up badge is waited for too, but never past this, ms. */
  hardMaxMs: 3000,
  /** He swoops back from the top-right to beside the corner cage. */
  swoopMs: 360,
  /** He bangs on the cage (it rattles), and the music and colour drain at the first bang. */
  tapsAtMs: [420, 640] as readonly number[],
  tapMs: 140,
  rattlePx: 6,
  rattleMs: 190,
  /** FREE THE BAND! and the hand pointing at the cage, once the padlock that popped has burst and cleared the middle. */
  bannerAtMs: 850,
  /** ...held back while a level-up badge is still up, by no more than this, ms. */
  bannerWaitMs: 800,
  /** He flaps up and out. */
  exitFromMs: 900,
  exitToMs: 1400,
  /** Wave 2 may come from here on: it is on its way in as he bangs on the cage, so the lawn is not empty while he does. */
  releaseAtMs: 420,
} as const;

/** Where and how big he is. Shares of the view (x) and of his own height (offsets). */
export const ACTOR = {
  /** Height: a share of the view's height, capped, upright and sideways. */
  heightShare: { portrait: 0.17, landscape: 0.3 },
  maxPx: { portrait: 170, landscape: 230 },
  /** Where he hovers at frame 0 (shares of the view), under the HUD's rows, over the sky. */
  hoverX: 0.7,
  hoverY: { portrait: 0.235, landscape: 0.3 },
  /** Where he leaves to (shares of the view from its left; y: heights above the view's top). */
  exitX: 0.98,
  exitUp: 0.9,
  exitScale: 0.65,
  /** The cage under his arm: its centre from his, as shares of his height, and its size against the corner cage's. */
  carryDx: -0.42,
  carryDy: 0.18,
  carryScale: 1.08,
  /** The cage's arc on its way to the corner, px, and its squash as it lands. */
  arcLiftPx: 60,
  landSquash: 0.22,
  /** His laughing bob, px and cycles a second; his flap (vertical squash) cycles a second and depth. */
  bobPx: 5,
  bobPerS: 4,
  flapPerS: 7,
  flapDepth: 0.16,
  /** The wave toward the player: the lean (rad) and the rock on top of it. */
  waveLean: -0.28,
  waveRock: 0.12,
  /** In the payoff, where he stands beside the cage (shares of his height to its right), his lunge per bang and his tremble, px. */
  besideDx: 0.4,
  lungePx: 22,
  tremblePx: 3,
  /** The speed lines of his wave: how many, how long (px), the fan (rad). */
  lines: 3,
  lineLenPx: 70,
  lineFan: 0.5,
} as const;

/** Depths: under the creatures (10) so nothing he does ever hides one, over the corner cage (2 to 5). */
export const OPENING_DEPTH = { actor: 9, cage: 9.4, locks: 9.6 } as const;

/** The payoff in use: the first minute's tight one, or (with `?firstmin=0`) the original. */
export const PAYOFF: typeof PAYOFF_SLOW | typeof PAYOFF_FAST = firstminOn() ? PAYOFF_FAST : PAYOFF_SLOW;
