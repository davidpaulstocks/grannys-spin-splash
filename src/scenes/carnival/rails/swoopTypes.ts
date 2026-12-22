/** Types shared by the swooper's rules and path maths. */
import type { Pt } from './railRules';
import type { KIND_FROM_PLACE } from './swoop.data';

export type SwoopKind = keyof typeof KIND_FROM_PLACE;

export interface SwoopBox {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** One crossing, fully decided. `x0` to `x1` are beyond the screen's edges; `dir` is +1 when it flies left to right. */
export interface SwoopPlan {
  readonly kind: SwoopKind;
  readonly dir: 1 | -1;
  readonly x0: number;
  readonly x1: number;
  /** The centre line (a pendulum's lowest point). */
  readonly cy: number;
  readonly amp: number;
  readonly cycles: number;
  readonly loopR: number;
  readonly pivot: Pt;
  readonly len: number;
  readonly theta: number;
  readonly durS: number;
  /** Hit radius, px (the character stands `CHAR_HEIGHT_PER_R` times it tall). */
  readonly r: number;
}
