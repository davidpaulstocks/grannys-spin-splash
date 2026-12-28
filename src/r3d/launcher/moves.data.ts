/** Every number of a launcher's working parts (`moves.ts`). Lengths are the launcher's own (its muzzle is 1 up), turns radians. */

export interface MoveRow {
  /** The line it turns about, how far a full pull turns it, and how fast it turns by itself (a second). */
  readonly axis: readonly [number, number, number];
  readonly turn: number;
  readonly spin: number;
  /** How far a full pull slides it, down the launcher and toward the eye. */
  readonly down: number;
  readonly near: number;
  /** How much taller (or, under 0, shorter) a full pull makes it; `keep`: it keeps its volume. */
  readonly grow: number;
  readonly keep: boolean;
  /** It rides on a squeezed spring that stands on its pivot: it sinks by the spring's own share of the height. */
  readonly ride: number;
  /** Its idle sway, radians, and that sway's length. */
  readonly idle: number;
  readonly idleMs: number;
  /** Its tremble near a full pull, radians. */
  readonly shiver: number;
}

const row = (r: Partial<MoveRow>): MoveRow => ({
  axis: [0, 0, 1],
  turn: 0,
  spin: 0,
  down: 0,
  near: 0,
  grow: 0,
  keep: false,
  ride: 0,
  idle: 0,
  idleMs: 2600,
  shiver: 0,
  ...r,
});

/** A spring gives this share of its height at a full pull. */
const SQUEEZE = 0.38;

export const MOVE = {
  /** A propeller, wheel or gear facing the eye: turns slowly by itself and winds up with the pull. */
  spinz: row({ turn: -9, spin: -1.4 }),
  /** A spinner lying flat. */
  spiny: row({ axis: [0, 1, 0], turn: 9, spin: 1.1 }),
  /** A wheel seen from its edge. */
  spinx: row({ axis: [1, 0, 0], turn: 3.4 }),
  /** A crank or key: turns only with the pull. */
  crank: row({ turn: -7 }),
  /** A plunger or pull ring. */
  plunge: row({ down: 0.1, near: 0.05, shiver: 0.012 }),
  /** A spring, standing on its pivot. */
  squash: row({ grow: -SQUEEZE, keep: true, shiver: 0.01 }),
  /** What sits on that spring (the same pivot). */
  ride: row({ ride: SQUEEZE, shiver: 0.014 }),
  /** A tank, belly or balloon that fills. */
  swell: row({ grow: 0.13, idle: 0, shiver: 0.02 }),
  /** A throwing arm, hinged at its foot: cocked back toward the eye. */
  cock: row({ axis: [1, 0, 0], turn: 0.85, shiver: 0.016 }),
  /** A head or a hat. */
  nod: row({ axis: [1, 0, 0], turn: 0.22, idle: 0.035, shiver: 0.012 }),
  /** A tail, or anything that hangs. */
  wag: row({ turn: 0.3, idle: 0.1, idleMs: 1500 }),
  /** A bow's limbs or a pair of wings: drawn back (the left one, the right one). */
  flapl: row({ turn: 0.34, idle: 0.015, shiver: 0.012 }),
  flapr: row({ turn: -0.34, idle: 0.015, shiver: 0.012 }),
  /** A lid that opens away. */
  lid: row({ axis: [1, 0, 0], turn: -0.9, idle: 0.02, shiver: 0.03 }),
} as const satisfies Readonly<Record<string, MoveRow>>;

/** A part let go swings through its rest slower than the band does, so an arm is seen to travel. */
export const MOVE_SWING = { periodMs: 230, tauMs: 90, shiverMs: 47 } as const;

/** The most working parts one launcher may have (the shader's own room). */
export const MOST_PARTS = 6;
