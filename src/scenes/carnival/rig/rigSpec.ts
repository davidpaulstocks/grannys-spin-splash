/**
 * Everything the barrel view (show/rig/BarrelRig.ts) asks about the launcher in Granny's hands, in one
 * place: its rest picture, its frames, where an old single picture's band is tied, how tall it stands
 * and how far it sinks, how the code moves it with the pull, and how it follows the aim. A launcher
 * with new art (launchers/art/newArtRules.ts) stands at its scale class's height, kept under the play
 * line at rest (`restFit.ts`), with its own frames, ties and seats; every other launcher, and every
 * blaster outside the Carnival, gets exactly what it always had.
 */

import {
  newArtOf,
  newLauncherStates,
  newRigRest,
  poseScaleOf,
  restKeep,
} from '../launchers/art/newArtRules';
import {
  CLASS_MOTION,
  FULL_POSE,
  HAND_MOTION,
  TODAYS_MOTION,
  type PoseScale,
  type RigMotion,
} from '../launchers/art/newArtLook.data';
import { rowOf } from '../launchers/catalogRules';
import { rigHeightShare } from '../launchers/scaleRules';
import { PLAY_LINE_SHARE } from '../playArea';
import { rigArtFor, type RigArt } from '../../show/rig/rigArt';
import {
  RIG_HEIGHT_SHARE,
  RIG_HEIGHT_SHARE_UPRIGHT,
  RIG_KICK_PX,
  rigLift,
  type RigKind,
} from '../../show/rig/rigRules';
import type { Pt } from './bandArt';
import type { LauncherStates } from './frameRules';
import { LAUNCHER_FORKS } from './launcherForks.data';
import { WIDE_POSE_SHARE, launcherForks, launcherPose, launcherStates } from './launcherRules';
import { LAUNCHER_STATE_FORKS } from './launcherStateForks.data';
import { LAUNCHER_STATES } from './launcherStates.data';
import { restFit } from './restFit';
import { bottomSafeLift } from '../bottomsafe/bottomSafe';
import { mouseRigLift } from '../mousefix/rigFrame';
import { engineCharge, engineRelease, type ReleasePose } from './engineMotionRules';
import { releaseKick } from './slingFeelRules';
import { engOn } from '../launchers/engArm';
import type { EngineId } from '../launchers/catalog.types';
import { engineOf, tapKickFor } from '../launchers/engineRules';

/** How tall the launcher stands (px, its own height without the picture's headroom) and how far up its pivot is from the bottom edge (px; negative: below it). */
export interface RigStand {
  readonly height: number;
  readonly lift: number;
}

export interface RigSpec {
  /** The rest picture: key, path, the muzzle's x and the room above it. */
  readonly art: RigArt;
  /** Its frames (null: one picture). */
  readonly states: LauncherStates | null;
  /** Where a single picture's band is tied (null: unmarked, or the frames say). */
  readonly forks: { l: Pt; r: Pt } | null;
  /** How it stands in a view `viewHeight` tall (`boost`: the Concert's live size, 1 elsewhere). */
  stand(portrait: boolean, viewHeight: number, boost: number): RigStand;
  /** How strongly the pull squashes, widens and draws back the picture. */
  readonly pose: PoseScale;
  /** How it follows the aim: its turn, its slide, its perspective. */
  readonly motion: RigMotion;
  /** Its engine under the `eng` arm (null: the arm off, or outside the Carnival). */
  readonly engine: EngineId | null;
  /** Its pose `ms` after a release of pull `f`, drawn back `pulledBackPx` (`releaseKick` today). */
  release(ms: number, f: number, pulledBackPx: number): ReleasePose | null;
  /** How it looks as a pull drawn to `shown` charges (nothing today). */
  charge(shown: number, nowMs: number): { rot: number; back: number; stretch: number };
  /** How far a plain click (no pull) kicks it, px. */
  readonly tapKickPx: number;
}

/** The release and the charge for a rig with no engine under the arm: today's. */
const TODAY = {
  release: releaseKick,
  charge: () => ({ rot: 0, back: 0, stretch: 0 }),
};

/** The engine's release, charge and tap kick for launcher `gunId` under the `eng` arm, else today's. */
function engineParts(gunId: string, eng: boolean, pose: PoseScale) {
  const today = { ...TODAY, engine: null, tapKickPx: RIG_KICK_PX * pose.kick };
  if (!eng) return today;
  const { engine } = engineOf(gunId);
  return {
    engine,
    release: (ms: number, f: number, back: number) => engineRelease(engine, ms, f, back),
    charge: (shown: number, now: number) => engineCharge(engine, shown, now),
    tapKickPx: tapKickFor(engine, true, today.tapKickPx) * pose.kick,
  };
}

/** Today's height for every picture: one share upright, one sideways. */
const todaysHeight = (portrait: boolean): number =>
  portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE;

/** The rig's launcher `gunId` (of rarity picture `kind`); `carnival` is false in every other scene; `eng` its engine under the arm. */
export function rigSpecFor(
  gunId: string,
  kind: RigKind,
  carnival: boolean,
  eng: boolean = carnival && engOn(),
): RigSpec {
  const fresh = carnival ? newArtOf(gunId) : undefined;
  if (fresh) {
    const scale = rowOf(gunId)?.scale ?? 1;
    const keep = restKeep(fresh, scale);
    const pose = poseScaleOf(fresh, scale);
    // A shot that rides its cup keeps its lowest seat (at rest or drawn) in sight.
    const seatLow = fresh.ties ? undefined : Math.max(fresh.seats[0][1], fresh.seats[1][1]);
    return {
      art: newRigRest(gunId, fresh),
      states: newLauncherStates(gunId, fresh),
      forks: null,
      stand: (portrait, viewHeight, boost) => {
        const line = portrait ? PLAY_LINE_SHARE.portrait : PLAY_LINE_SHARE.landscape;
        const fit = restFit({
          heightPx: viewHeight * rigHeightShare(scale, portrait) * boost,
          top: fresh.top,
          usualSinkPx: -rigLift(portrait),
          bandPx: viewHeight * (1 - line),
          keep,
          ...(seatLow === undefined ? {} : { seatLow }),
          pullBackPx: launcherPose(1, portrait ? 1 : WIDE_POSE_SHARE, pose).backPx,
        });
        return {
          height: fit.heightPx,
          lift: -fit.sinkPx + bottomSafeLift(portrait) + mouseRigLift(portrait, viewHeight),
        };
      },
      pose,
      motion: CLASS_MOTION[scale],
      ...engineParts(gunId, eng, pose),
    };
  }
  return {
    art: rigArtFor(gunId, kind, carnival),
    states: carnival ? launcherStates(gunId, LAUNCHER_STATES, LAUNCHER_STATE_FORKS) : null,
    forks: carnival ? launcherForks(gunId, LAUNCHER_FORKS) : null,
    stand: (portrait, viewHeight, boost) => ({
      height: viewHeight * todaysHeight(portrait) * boost,
      lift:
        rigLift(portrait) +
        (carnival ? bottomSafeLift(portrait) + mouseRigLift(portrait, viewHeight) : 0),
    }),
    pose: FULL_POSE,
    motion: carnival ? HAND_MOTION : TODAYS_MOTION,
    ...engineParts(gunId, eng, FULL_POSE),
  };
}
