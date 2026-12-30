/** WP8's per-frame step, after the spawns: counts what is in view in the open for the wave flow and keeps the bunch (see `bunchHold.ts`). */

import type Phaser from 'phaser';

import type { CarnivalTarget } from '../CarnivalTarget';
import { isCovered } from '../launchers/payloads/creatureHold';
import type { TargetField } from '../TargetField';
import { tickBunch } from './bunchHold';
import { setVisibleInOpen } from './thinView';

/** A live creature standing in view and not behind cover: one the player can see and hit now. */
export function inTheOpen(t: CarnivalTarget, w: number, h: number): boolean {
  return (
    !t.isBoss &&
    t.def.kind !== 'singer' &&
    t.state === 'live' &&
    !isCovered(t) &&
    t.image.visible &&
    t.image.alpha > 0.3 &&
    t.x > 0 &&
    t.x < w &&
    t.y > 0 &&
    t.y < h
  );
}

export function tickWaveFlow(scene: Phaser.Scene, field: TargetField, dtMs: number): void {
  const w = scene.scale.width;
  const h = scene.scale.height;
  setVisibleInOpen(field.count((t) => inTheOpen(t, w, h)));
  tickBunch(w, h, dtMs);
}
