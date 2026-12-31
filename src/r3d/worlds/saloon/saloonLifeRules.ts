/** How the Wild West's doors swing and its tumbleweed rolls: pure, unit-tested. */

import { LIFE } from './saloon.data';

/** The doors' angle (radians) `t` seconds after somebody went through: wide at first, dying away to shut. */
export function doorSwing(t: number): number {
  const { forS, swing, hz } = LIFE.doors;
  const k = Math.max(0, 1 - t / forS);
  return Math.sin(t * hz * Math.PI * 2) * swing * k * k;
}

/** The hops it takes on the way. */
const HOPS = 7;

export interface Weed {
  /** -1 (off one side) to 1 (off the other). */
  readonly across: number;
  /** 0 on the ground to 1 at the top of a hop. */
  readonly up: number;
  readonly spin: number;
  readonly squash: number;
}

/** The tumbleweed at `t` (0 to 1) of its way across. */
export function weedAt(t: number): Weed {
  const hop = (t * HOPS) % 1;
  // Every other hop is a small one.
  const big = Math.floor(t * HOPS) % 2 === 0 ? 1 : 0.45;
  const up = 4 * hop * (1 - hop) * big;
  return { across: t * 2 - 1, up, spin: t * Math.PI * 9, squash: up < 0.12 ? 0.1 * (1 - up / 0.12) : 0 };
}
