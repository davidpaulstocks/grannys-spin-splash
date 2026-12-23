/**
 * The shapes of the launcher catalogue (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 10):
 * three dials per launcher (engine, payload, material), a scale class, and the tier it stands in.
 */

import type { GunRarity } from '../../../entities/gun/gun.types';

/** How a launcher charges and lets go (section 3.3). */
export type EngineId =
  | 'sling'
  | 'wrist'
  | 'crossbow'
  | 'spring'
  | 'pump'
  | 'ballista'
  | 'catapult'
  | 'cannon'
  | 'trebuchet'
  | 'colossus';

/** What a shot does (today's `LauncherId`, extended: section 3.5). */
export type PayloadId =
  | 'bomb'
  | 'lobber'
  | 'triple'
  | 'bouncer'
  | 'piercer'
  | 'puddle'
  | 'rapid'
  | 'wide'
  | 'volley'
  | 'cluster'
  | 'roller'
  | 'mega'
  | 'geyser'
  | 'boomerang'
  | 'seeker'
  | 'sticky'
  | 'wave'
  | 'vortex'
  | 'freeze'
  | 'bola'
  | 'pinball'
  | 'rain';

/** What the splash is made of (section 6). */
export type MaterialId =
  | 'water'
  | 'bubble'
  | 'slime'
  | 'jelly'
  | 'paint'
  | 'confetti'
  | 'snow'
  | 'candy'
  | 'glitter'
  | 'ink'
  | 'steam'
  | 'fizz'
  | 'choc'
  | 'zap'
  | 'foam'
  | 'ice'
  | 'mud'
  | 'honey'
  | 'lava'
  | 'stardust';

/** S1 "in the hand" to S6 "colossal" (section 4.3). */
export type ScaleClass = 1 | 2 | 3 | 4 | 5 | 6;

/** How the rig is painted: three frames, one picture the code moves, or a body and an arm. */
export type RigKind = 'frames' | 'one' | 'parts';

/** One launcher of the ninety, in ladder order. */
export interface LauncherRow {
  /** The save's id: an existing blaster id, or a new one. */
  readonly id: string;
  readonly name: string;
  /** 1 to 90. */
  readonly order: number;
  /** The tier. */
  readonly rarity: GunRarity;
  readonly engine: EngineId;
  readonly scale: ScaleClass;
  readonly payload: PayloadId;
  /** The payload the game uses until `payload` is built: one of the eight. */
  readonly fallbackPayload: PayloadId;
  /** Bombs, hops, columns or darts, where the table gives a number. */
  readonly count?: number;
  readonly material: MaterialId;
  /** Main, accent and glow: tints the material and the muzzle effects. */
  readonly colours: readonly [number, number, number];
  readonly rig: RigKind;
  /** A tier's first launcher (not the first tier's): a bigger price, a longer reveal, a pull-back. */
  readonly opener: boolean;
  /** One of the twelve new launchers (no blaster of its own before 2026-12-23). */
  readonly isNew: boolean;
  /**
   * The id whose pictures are drawn for it until its own are painted: itself for the 78 that already
   * have a launcher and a blaster picture, an older launcher's for the twelve new.
   */
  readonly artId: string;
  /**
   * True once its new pictures (card, rig, projectile) are cut and have passed the identity gate:
   * exactly the ids of `NEW_LAUNCHER_ART` (launchers/art/newArt.data.ts). It then wears its own
   * pictures everywhere, a new launcher's borrowed `artId` included.
   */
  readonly artReady: boolean;
}
