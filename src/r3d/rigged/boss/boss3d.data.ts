/** The villains who are 3D bodies with a skeleton (docs/BOSS3D_A_2026-12-30.md): ONE ROW A VILLAIN, by the name his painted poses begin with (`chef_idle`). A world with no row keeps the villain it had. */

import type { RigId } from '../rigged.data';

/** The kill switch: false (or `?boss3d=0` where test links work) and these villains are their painted pictures again. */
export const BOSS3D_ON = true;
export const BOSS3D_PARAM = 'boss3d';

export interface BossRig {
  readonly rig: RigId;
  /** The world he rules: his model is fetched only there. */
  readonly place: string;
  /** Seconds into the throw clip it starts at, so that what he holds leaves his hand when the game's own missile sets off. */
  readonly throwFrom: number;
  /** Seconds the throw holds him before he goes back to moving. */
  readonly throwS: number;
  /** Seconds into the throw from which a hit can make him reel: what he held has left his hand. */
  readonly goneS: number;
}

export const BOSS_RIGS = {
  chef: { rig: 'chef_rig', place: 'kitchen', throwFrom: 0, throwS: 1, goneS: 0.5 },
  rivet: { rig: 'rivet_rig', place: 'workshop', throwFrom: 0.1, throwS: 1.05, goneS: 0.6 },
} as const satisfies Readonly<Record<string, BossRig>>;
export type BossRigId = keyof typeof BOSS_RIGS;

export const BOSS_CLIPS = {
  /** The wind-up picture blinks on and off as a warning; he goes on winding up through gaps this long, seconds. */
  windGap: 0.12,
  /** Seconds a hit holds him: at rest, and in the middle of a wind-up (short, so the warning is still read). */
  hitS: 0.5,
  hitWindS: 0.2,
  /** A wind-up cut by a hit still ends in its throw if it began no longer ago than this, seconds. */
  throwAfter: 0.4,
  /** He walks from this speed across the screen, px a second, and one pace a clip covers this many. */
  walkAt: 45,
  stridePx: 170,
  rate: { min: 0.7, max: 1.8 },
  /** The hit's pop toward the eye, a share of his size, and the most he turns from the camera, radians. */
  hitSwell: 0.06,
  maxYaw: 0.42,
  /** The middle of the face in the model (his box is 1 tall; the painted villains' weak spot is 0.2 over the middle too), how far the ring may follow it from there (a share of his size) and how soon, seconds. */
  head: { x: 0, y: 0.2, z: 0.12, most: 0.26, easeS: 0.07 },
  /** Over the last of a wind-up what he is made of glows this much warmer, and how many times a second. */
  load: { ms: 400, glow: [0.42, 0.3, 0.12], hz: 9 },
} as const;
