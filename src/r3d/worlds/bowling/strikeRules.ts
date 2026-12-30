/** A strike down the far lane, second by second (pure, unit-tested): the ball's way, and how each pin flies, lies and is set again. `run` is the time since the ball was let go, below 0 while nobody bowls. */

import { BOWL_LIFE as L } from './bowling.data';

export interface PinPose {
  /** From where it stands: across (shares of the lane's board), up (shares of its height), its turn and its size. */
  readonly dx: number;
  readonly dy: number;
  readonly turn: number;
  readonly size: number;
}

const STILL: PinPose = { dx: 0, dy: 0, turn: 0, size: 1 };

/** From the throw to the pins standing again. */
export const strikeLength = (): number => L.rollS + L.fallS + L.downS + L.setS;

/** How far down the lane the ball is (0 the foul line, 1 in the pit), or -1 when there is none. */
export const ballShare = (run: number): number => (run < 0 || run > L.rollS ? -1 : run / L.rollS);

/** Pin `i` of a strike: `seed` makes each strike fall its own way. */
export function pinPose(run: number, i: number, seed: number): PinPose {
  // The head pin goes first, the back row last.
  const late = 0.05 * (9 - i) * 0.5;
  const t = run - L.rollS - late;
  if (run < 0 || t <= 0) return STILL;
  const side = i === 9 ? (seed % 2 ? 1 : -1) : i % 2 ? 1 : -1;
  const kick = 0.12 + ((i * 37 + seed * 13) % 10) * 0.018;
  const f = Math.min(1, t / L.fallS);
  const up = Math.sin(Math.PI * f) * (0.5 + ((i * 7 + seed) % 5) * 0.12);
  if (run < L.rollS + L.fallS + L.downS) {
    // It ends on its side: its middle is a pin's half width off the boards.
    return { dx: side * kick * f, dy: up - 0.3 * f, turn: -side * f * (Math.PI / 2 + Math.PI * 2 * (i % 3 === 0 ? 1 : 0)), size: 1 };
  }
  // The machine lowers a fresh set.
  const g = Math.min(1, (run - (L.rollS + L.fallS + L.downS)) / L.setS);
  return { dx: 0, dy: (1 - g) * 0.8, turn: 0, size: g < 0.02 ? 0 : 1 };
}
