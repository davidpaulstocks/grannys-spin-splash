/** One frame of the story's stage: the cage's padlock logic, the cage and the drama rig. */

import type { ArcStage } from './ArcStage';
import type { CageController } from './CageController';
import { lockProgress } from './arcRules';
import { cagedFromStart, opensAtOnce } from './fastworlds/fastWorlds';
import type { CarnivalState } from './carnivalState';
import { setGoalProgress } from './goalbar/goalbarState';
import { openingArcClock } from './opening/openingClock';
import type { DramaRig } from './rig/DramaRig';
import { paceFor } from './waves/placePace';
import { gateLockProgress } from './waves/waveRules';

export interface ArcParts {
  readonly state: CarnivalState;
  readonly arc: ArcStage | null;
  readonly cage: CageController | null;
  readonly drama: DramaRig | null;
}

/**
 * `coldClockMs` is the cold open's own clock for the cage, when one is playing; `dt` is real seconds.
 * `quiet` is the villain's entrance (the calm before him and his landing): no padlock is lit, so
 * the stage shows one thing at a time; a lock that was waiting lights again when the fight begins.
 */
export function arcFrame(
  p: ArcParts,
  coldClockMs: number | undefined,
  dt: number,
  quiet = false,
): void {
  const { state: s, arc } = p;
  if (!arc) return;
  const progress = gateLockProgress(
    lockProgress(s.kills, s.drenches, s.roundMs, s.round),
    s.round,
    s.wavesCleared,
    paceFor(arc.placeId).lockAfter,
  );
  setGoalProgress(progress, s.round);
  p.cage?.update(dt, quiet ? -1 : progress, s.round);
  const roundMs = s.round === 0 && opensAtOnce(arc.placeId) ? cagedFromStart(s.roundMs) : s.roundMs;
  arc.update(dt, openingArcClock(s) ?? coldClockMs ?? roundMs, arc.broken);
  p.drama?.update(dt * 1000);
}
