/**
 * The earned spin, every number of its own (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, sections 5 and 6;
 * the shared lengths and the charge are `reward/reward.data.ts`), and of its power gauge and the coins a hard
 * pull pays (docs/WHEEL_SKILL_AND_BUY_AGENCY_2026-12-31.md, section 1). Times are ms, angles radians unless said.
 */

import { GAUGE } from '../../powermeter/gauge.data';

/** The wheel's motion. */
export const SPIN = {
  /** The waiting wheel's turn, radians a second: about three pegs a second with eight cards. */
  idleSpeed: 2.2,
  /** Of the spin's length: the whip up to speed, the end of the fast part. After it the wheel eases by `ease`. */
  whip: 0.08,
  fast: 0.4,
  ease: 2,
  /**
   * The turns a charge gives (3 to 5) are played at this share. With eight cards the whole number is
   * over 30 pegs a second, which nobody can follow; this keeps the fast part near 18.
   */
  turnShare: 0.6,
  /** Every card is one of the ring's own by the last this many turns. */
  ownTurns: 1.05,
  /** Held breath: short of the last peg with this long left (`edge`: how far, in cards), a creep up to it, then the drop and its wobble. */
  breath: { leftMs: 450, creepMs: 250, edge: 0.07, dropMs: 110, wobbleDeg: 2 },
  /** Rock back: how far past the winner (in cards), and how long the way back takes. */
  rock: { over: 0.15, backMs: 360 },
  /** The names pop up at the top only while fewer cards than this pass in a second. */
  readablePerS: 9,
} as const;

/** The pull. */
export const PULL = {
  /** The wheel winds back this far at a full pull. */
  windDeg: 40,
  /** A drag this long is a full pull (logical px); under `tapShare` of it the press is a plain tap or hold. */
  dragPx: 170,
  tapShare: 0.12,
  /** The knob draws itself down over the last of the ready window. */
  selfMs: 280,
  /** A press still held this long after it is full lets go by itself. */
  overMs: 1600,
  /** The invitation while the wheel waits: the hand's stroke, over and over, and how far the knob and the gauge go with it (short of MAX, which is the player's to find). */
  invite: { strokeMs: 1400, drawn: 0.55, downShare: 0.6, offFrom: 0.8 },
  /** How far the knob travels on screen, px. */
  travelPx: 66,
  knobPx: 118,
  dots: 24,
} as const;

/** The wheel's arrival: how far below it starts (a share of the screen's height), how far it overshoots, and its shortest length after a hurried win. */
export const ARRIVE = { from: 0.6, overshoot: 0.2, leastMs: 300, mostMs: 600 } as const;

/** The pointer's halo and its pulse on a tick; the sparks a peg throws at a full charge. */
export const GLOW = {
  size: 1.9,
  rest: 0.45,
  pulse: 0.5,
  pulseMs: 160,
  sparks: 3,
  sparkMs: 320,
} as const;

/** The last pegs of a spin buzz, never closer than this. */
export const PEG_BUZZ = { last: 8, gapMs: 70 } as const;

/** The lite wheel changes its card at most this often. */
export const LITE_CARD_MS = 340;

/** What the strength of a pull pays: coins off the pegs, toward the next blaster. Fixed by the pull alone; the world the wheel lands on is never touched by it. */
export const POWER_SPIN = {
  /** Coins thrown by how many of the gauge's segments are lit (none lit first): the big wheel, and the lite one (the same gold in fewer coins). */
  coinsBySegment: [0, 0, 0, 0, 0, 0, 3, 6, 12],
  liteCoinsBySegment: [0, 0, 0, 0, 0, 0, 2, 3, 6],
  /** What the most coins are worth together: this share of the next blaster's price. Fewer are worth their part of it. */
  share: 0.1,
  /** From this charge the gauge says MAX (the play gauge's own mark). */
  maxAt: GAUGE.maxAt,
  /** Turns up to a tap's charge and at a full pull (played at `SPIN.turnShare`). */
  tapTurns: 3,
  maxTurns: 5,
  /** An untouched wheel on a player's first win pulls itself all the way, once, with the full pay: this charge, drawn over this long, and a spin this long (so the whole first win stays under its cap). */
  firstSelfCharge: 1,
  firstSelfMs: 600,
  firstSelfSpinMs: 2200,
  /** How much louder the pegs tick at a full pull than at a tap's. */
  loudest: 1.4,
} as const;

/** The gauge on the wheel's screen. */
export const WHEEL_GAUGE = {
  fadeInMs: 200,
  /** Let go, it stands at that strength for a moment, then fades. */
  holdAfterReleaseMs: 260,
  fadeOutAfterReleaseMs: 300,
  /** At MAX the bolt's disc leaps from the gauge to the wheel's hub. */
  boltToHubMs: 220,
  /** It stands beside the pointer, level with it, on the curtain: the wheel's face, its cards and the hand on the knob are all below. From the pointer's edge to the gauge's near end. */
  clearPx: 30,
  edgePx: 20,
  /** The word MAX, against its size in play (the bar is drawn smaller here). */
  word: 1.35,
  /** Its middle, this far over the bar's top edge. */
  wordUpPx: 17,
} as const;

/** The coins off the pegs and the purse they fly to. */
export const PEG_COINS = {
  /** They leave during the spin's fast part (`SPIN.fast`), a peg each; this far apart when the wheel is hurried. */
  hurryGapMs: 15,
  flyMs: 420,
  /** How high the arc goes, px, and a coin's size on the way. */
  arcPx: 90,
  scale: 1.5,
  purse: { inset: 32, topPx: 80, coinPx: 46, plateW: 190, plateH: 62, inMs: 140, popMs: 160 },
} as const;
