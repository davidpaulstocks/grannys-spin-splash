/**
 * THE FIRST THIRTY SECONDS (docs/GARDEN_FIRST30_2026-12-29.md, A): three creatures teach a first-ever player
 * without a word. One peeks out where the hint hand points, one sits on the back fence and wants a long
 * pull, one crosses slowly and is hit only ahead of itself. Nothing waits for them for ever.
 */

/** The kill switch (`?first30=0` in a test link). */
export const FIRST30_ON = true;
export const FIRST30_PLACE = 'garden';

export interface Lesson {
  readonly id: 'peek' | 'far' | 'lead';
  /** Who teaches it: a plain one-hit creature whose picture is there from the start, and whose own path can be stilled (`sway`) or run straight (`zigzag`). */
  readonly def: string;
  /** It comes this long after the one before was splashed (the first: after the start), ms. */
  readonly afterMs: number;
  /** Its slow coming out, ms. */
  readonly riseMs: number;
  /** Not splashed by then: it joins the others and the lessons go on, ms. */
  readonly timeoutMs: number;
  /** A throw is taken as meant for it within this angle, radians, and from this share of its distance. */
  readonly cone: number;
  readonly reach: number;
  /** The hand's pull for it, px, and how much sooner than usual the hand comes back. */
  readonly pullPx: number;
  readonly hurry: number;
}

export const LESSONS: readonly Lesson[] = [
  {
    id: 'peek',
    def: 'rubber_duck',
    afterMs: 350,
    riseMs: 1300,
    timeoutMs: 16000,
    cone: 0.6,
    reach: 0.2,
    pullPx: 150,
    hurry: 2.4,
  },
  {
    id: 'far',
    def: 'rubber_duck',
    afterMs: 1100,
    riseMs: 800,
    timeoutMs: 13000,
    cone: 0.3,
    reach: 0.72,
    pullPx: 190,
    hurry: 2.4,
  },
  {
    id: 'lead',
    def: 'seagull',
    afterMs: 1100,
    riseMs: 0,
    timeoutMs: 13000,
    cone: 0.24,
    reach: 0.5,
    pullPx: 150,
    hurry: 2.4,
  },
];

export const FIRST30 = {
  /** The wave waits while the first one is alone on the stage, no longer than this, ms. */
  holdWavesMs: 4500,
  /** With no bush to come out of, it stands this far over the muzzle, px (where the hand looks for a target). */
  aboveMuzzlePx: 360,
  /** How far its middle comes over the leaves' top, a share of its size (the peek), and it starts this far down. */
  peekOut: 0.12,
  peekFrom: 0.8,
  /** The fence sitter: this far from the middle, a share of the half width, on the side away from the first. */
  farX: 0.3,
  /** The crosser: its height between the play line (0) and the back line (1), its speed, px/s, and where it turns. */
  leadDepth: 0.42,
  leadSpeed: 85,
  leadTurn: 0.62,
  /** A ring calls the eye to a lesson nobody has thrown at, every so often, ms. */
  ringEveryMs: 1700,
  ringAfterMs: 2600,
  /** The little reward. */
  coins: [3, 4, 6],
  gold: [15, 20, 30],
  freezeMs: 55,
  /** Tries at a lesson whose creature was swept away. */
  tries: 2,
} as const;
