/** Makes round one's cold open from the scene's pieces (the scene's own class is full): null when its arm is off or its pictures are missing, and the caging plays instead. */

import { clearWin } from '../reward/rewardSeam';
import type { ScenePieces } from '../sceneHosts';
import { ColdOpen } from './ColdOpen';
import { coldOpenOn } from './coldOpenArm';

export function startColdOpen(p: ScenePieces): ColdOpen | null {
  // A world's first frame is being built: the win that led here is over.
  clearWin();
  if (!coldOpenOn()) return null;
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
    return null;
  }
  p.arc()?.dismissWarden();
  p.arc()?.holdCreature(true);
  return open;
}
