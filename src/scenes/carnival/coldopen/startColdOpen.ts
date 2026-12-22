/** Makes round one's cold open from the scene's pieces (the scene's own class is full): null when its arm is off or its pictures are missing, and the caging plays instead. */

import type { ScenePieces } from '../sceneHosts';
import { ColdOpen } from './ColdOpen';
import { coldOpenOn } from './coldOpenArm';

export function startColdOpen(p: ScenePieces): ColdOpen | null {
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
    aim: () => {
      const f = p.fire();
      return { x: f.aimX, y: f.aimY, moved: f.moved, touch: f.touch };
    },
  });
  if (!open.ready) {
    open.destroy();
    return null;
  }
  p.arc()?.dismissWarden();
  p.arc()?.holdCreature(true);
  return open;
}
