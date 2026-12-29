/** Every number of Granny's gloves. Lengths are the launcher's own (its muzzle is 1 up), angles degrees or radians as said. */

import type { P3 } from '../project';

export const HAND = {
  /** A finger's thickness, points round, how far apart they lie, how thick and how long each is (first finger first). */
  finger: 0.0335,
  sides: 7,
  spread: 0.074,
  thick: [1, 1.06, 1.02, 0.88],
  long: [0.94, 1, 0.97, 0.86],
  /** How far a finger goes round what it holds, and the most of a turn it makes, degrees. */
  reach: 0.41,
  mostTurn: 232,
  /** The tufts of the trim. */
  tufts: 10,
} as const;

/** How a hand takes hold. */
export interface HoldRow {
  /** Turned so its fingers go round: 0 an upright handle, -90 degrees a bar out to the side (radians). */
  readonly turn: number;
  /** How deep the thing held is, as a share of its width. */
  readonly deep: number;
  /** From the grip's side: the wrist, and (not turned with the hand) the elbow. */
  readonly wrist: P3;
  readonly elbow: P3;
  /** How far up the thumb lies. */
  readonly thumb: number;
  /** Where the thumb ends: from the middle of the thing held to its side (0 to 1; under 0, past the middle). */
  readonly across: number;
}

export const HOLDS = {
  /** Two fists, one above the other, on a slim handle. */
  stack: {
    turn: 0,
    deep: 1,
    wrist: { x: 0.12, y: -0.17, z: 0.07 },
    elbow: { x: 0.5, y: -0.74, z: 0.2 },
    thumb: 0.115,
    across: -1.05,
  },
  /** A palm on each side of a jar or a body, thumbs on its front. */
  cradle: {
    turn: 0.12,
    deep: 0.95,
    wrist: { x: 0.09, y: -0.2, z: 0.05 },
    elbow: { x: 0.42, y: -0.72, z: 0.22 },
    thumb: 0.1,
    across: 0.42,
  },
  /** A fist over a bar on either side. */
  bars: {
    turn: -Math.PI / 2,
    deep: 1,
    wrist: { x: 0.15, y: 0.01, z: 0.05 },
    elbow: { x: 0.2, y: -0.72, z: 0.22 },
    thumb: 0.05,
    across: -0.9,
  },
  /** A fist on each of two upright posts. */
  posts: {
    turn: 0,
    deep: 1,
    wrist: { x: 0.12, y: -0.13, z: 0.06 },
    elbow: { x: 0.36, y: -0.7, z: 0.22 },
    thumb: 0.1,
    across: -0.6,
  },
} as const satisfies Readonly<Record<string, HoldRow>>;

export type HoldStyle = keyof typeof HOLDS;
