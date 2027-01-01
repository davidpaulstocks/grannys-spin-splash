/** Makes round one's cold open from the scene's pieces (the scene's own class is full): null when its arm is off or its pictures are missing, and the caging plays instead; null too in a world that opens at once. */

import { opensAtOnce } from '../fastworlds/fastWorlds';
import { clearWin } from '../reward/rewardSeam';
import { ALREADY_CAGED, CAGING } from '../rig/drama.data';
import type { ScenePieces } from '../sceneHosts';
import { ColdOpen } from './ColdOpen';
import { coldOpenOn } from './coldOpenArm';

export function startColdOpen(p: ScenePieces): ColdOpen | null {
  // A world's first frame is being built: the win that led here is over.
  clearWin();
  // From the second world on nobody holds the stage: the friend is caged already and the creatures are here.
  if (opensAtOnce(p.placeId)) {
    p.arc()?.dismissWarden();
    p.drama()?.play(ALREADY_CAGED);
    return null;
  }
  if (!coldOpenOn()) return caging(p);
  const open = new ColdOpen({
    scene: p.scene,
    state: p.state,
    fx: p.fx(),
    audio: p.audio,
    placeId: p.placeId,
    gunId: p.gunId(),
    bounds: p.bounds(),
    field: p.field,
    arc: p.arc,
    drama: p.drama,
    rig: p.rig,
    setRig: (r) => p.setRig(r),
    pay: (gold, x, y) => p.hits().pay(gold, x, y),
  });
  if (!open.ready) {
    open.destroy();
    return caging(p);
  }
  p.arc()?.dismissWarden();
  p.arc()?.holdCreature(true);
  return open;
}

/** The older opening: the cage is dropped on the friend as the first wave plays. */
function caging(p: ScenePieces): null {
  p.drama()?.play(CAGING);
  return null;
}
