/** What a place's pack holds: the data of its gang (docs/LAZY_WORLDS_2026-12-30.md). Data only: nothing of the 3D library, so a device that plays the painted pictures can have it too. */

import type { PlaceRigs } from '../../../r3d/rigged/rigArt.data';
import type { GangSet } from './gangSets';

export interface WorldPack {
  readonly gang: GangSet;
  /** Their own skeletons (none: they wear modelled creatures). */
  readonly rigs?: PlaceRigs;
  /** Those with their faces on one flat side: they shuffle along facing the camera, like the crab. */
  readonly sideways?: readonly string[];
}
