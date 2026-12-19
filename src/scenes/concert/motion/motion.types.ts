/** The shapes of the Concert's fairground motion. */

/** How an instrument moves: slides along a rail, bobs, circles, rides a belt, ducks and pops up, is tossed and hangs, ricochets in a box, swings on a rope or draws a figure-8. */
export type MotionKind =
  | 'sway'
  | 'bob'
  | 'orbit'
  | 'conveyor'
  | 'pop'
  | 'toss'
  | 'ricochet'
  | 'pendulum'
  | 'zigzag';

/** A musician's place on the wall (its home, not where the motion has taken it) and its body's radius, px. */
export interface Body {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** A belt: the stretch of a row the seats ride on and wrap round, px. */
export interface Belt {
  readonly left: number;
  readonly right: number;
}

/** One musician's motion: what kind, how far it reaches each way, and where its cycle starts. */
export interface SeatMotion {
  readonly kind: MotionKind;
  /** How far it goes each way along x and y, px (an orbit's ellipse; a belt's whole row). */
  readonly rx: number;
  readonly ry: number;
  /** Where in its cycle it starts: radians for a rail or an orbit, a share of the cycle for a pop-up, a share of the belt. */
  readonly start: number;
  /** +1 or -1: which way a belt runs. */
  readonly dir: 1 | -1;
  readonly belt: Belt | null;
  /** A quicker (or slower) pace than the base, 1 when absent. */
  readonly pace?: number;
  /** The Garden's opening movers: they pay no more than a still musician (the economy was tuned without them). */
  readonly gentle?: boolean;
}

/** Where the motion has put a musician, relative to its home. */
export interface Offset {
  readonly dx: number;
  readonly dy: number;
  /** Size and opacity multipliers (a pop-up ducking, a belt seat at its wrap). */
  readonly scale: number;
  readonly alpha: number;
  /** Out of reach: not aimed at, not hit and not blasted. */
  readonly ducked: boolean;
}

/** What the planner needs. */
export interface PlanInput {
  /** The place's index on the journey (0 is the Garden). */
  readonly placeIndex: number;
  /** The musicians' homes, seat by seat. */
  readonly homes: readonly Body[];
  /** The area the wall may use. */
  readonly bounds: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
  /** Things that stand still and must be kept clear of (the ghost seat's ring). */
  readonly obstacles: readonly Body[];
  /** Each seat's size (1 standard): a big one (over 1) never moves, a small one (under 1) moves quicker. */
  readonly sizes?: readonly number[];
}
