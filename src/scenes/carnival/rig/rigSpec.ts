/**
 * Everything the barrel view (show/rig/BarrelRig.ts) asks about the launcher in Granny's hands, in one
 * place: its rest picture, its frames, where an old single picture's band is tied, how tall it stands
 * and how the code moves it with the pull. A launcher with new art (launchers/art/newArtRules.ts)
 * stands at its scale class's height with its own frames, ties and seats; every other launcher, and
 * every blaster outside the Carnival, gets exactly what it always had.
 */

import {
  newArtLift,
  newArtOf,
  newLauncherStates,
  newRigRest,
  poseScaleOf,
} from '../launchers/art/newArtRules';
import { FULL_POSE, type PoseScale } from '../launchers/art/newArtLook.data';
import { rigHeightFor } from '../launchers/scaleRules';
import { rigArtFor, type RigArt } from '../../show/rig/rigArt';
import {
  RIG_HEIGHT_SHARE,
  RIG_HEIGHT_SHARE_UPRIGHT,
  rigLift,
  type RigKind,
} from '../../show/rig/rigRules';
import type { Pt } from './bandArt';
import type { LauncherStates } from './frameRules';
import { LAUNCHER_FORKS } from './launcherForks.data';
import { launcherForks, launcherStates } from './launcherRules';
import { LAUNCHER_STATE_FORKS } from './launcherStateForks.data';
import { LAUNCHER_STATES } from './launcherStates.data';

export interface RigSpec {
  /** The rest picture: key, path, the muzzle's x and the room above it. */
  readonly art: RigArt;
  /** Its frames (null: one picture). */
  readonly states: LauncherStates | null;
  /** Where a single picture's band is tied (null: unmarked, or the frames say). */
  readonly forks: { l: Pt; r: Pt } | null;
  /** The share of the view's height the launcher stands. */
  heightShare(portrait: boolean): number;
  /** How far up from the bottom edge its pivot stands, px (negative: below it), for a launcher `heightPx` tall. */
  lift(portrait: boolean, heightPx: number): number;
  /** How strongly the pull squashes, widens and draws back the picture. */
  readonly pose: PoseScale;
}

/** Today's height for every picture: one share upright, one sideways. */
const todaysHeight = (portrait: boolean): number =>
  portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE;

/** The rig's launcher `gunId` (of rarity picture `kind`); `carnival` is false in every other scene. */
export function rigSpecFor(gunId: string, kind: RigKind, carnival: boolean): RigSpec {
  const fresh = carnival ? newArtOf(gunId) : undefined;
  if (fresh)
    return {
      art: newRigRest(gunId, fresh),
      states: newLauncherStates(gunId, fresh),
      forks: null,
      heightShare: (portrait) => rigHeightFor(gunId, portrait, true),
      lift: (portrait, heightPx) => newArtLift(rigLift(portrait), heightPx),
      pose: poseScaleOf(fresh),
    };
  return {
    art: rigArtFor(gunId, kind, carnival),
    states: carnival ? launcherStates(gunId, LAUNCHER_STATES, LAUNCHER_STATE_FORKS) : null,
    forks: carnival ? launcherForks(gunId, LAUNCHER_FORKS) : null,
    heightShare: todaysHeight,
    lift: rigLift,
    pose: FULL_POSE,
  };
}
