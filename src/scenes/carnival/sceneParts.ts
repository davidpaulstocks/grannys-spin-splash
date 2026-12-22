/** Pieces the carnival scene builds from its own parts: the rail spinners, and the sweep that clears the field. */

import type Phaser from 'phaser';

import { view } from '../../utils/view';
import type { ArcStage } from './ArcStage';
import type { CarnivalFire } from './CarnivalFire';
import type { CarnivalState } from './carnivalState';
import type { ColdOpen } from './coldopen/ColdOpen';
import { SlingTeach } from './controls/SlingTeach';
import { FirstHand, type HintHand } from './FirstHand';
import type { TargetField } from './TargetField';
import type { ScenePieces } from './sceneHosts';
import { RailSet } from './rails/RailSet';
import { railZones } from './rails/railZones';

export function makeRails(p: ScenePieces, pace: () => number, arc: () => ArcStage | null): RailSet {
  return new RailSet({
    scene: p.scene,
    state: p.state,
    placeId: p.placeId,
    audio: p.audio,
    muzzle: () => p.rig()?.muzzle() ?? null,
    fx: p.fx,
    hits: p.hits,
    bounds: p.bounds,
    field: p.field,
    pace,
    zones: () => railZones(arc()),
  });
}

/** Every minion, treat and musician flies off sideways (only the boss stays) and the water stops. */
const FLY_OFF_SPEED = 900;

export function sweepField(field: TargetField, fire: CarnivalFire): void {
  for (const t of field.list) {
    if (!t.isBoss) {
      t.m.leaving = true;
      t.m.vx = (t.x > view.centreX ? 1 : -1) * FLY_OFF_SPEED;
      t.m.vy = 0;
    }
  }
  fire.clear();
}

/** The hint for the control in use: the sling lesson (also during the cold open), or the plain pressing hand. */
export function makeHand(
  scene: Phaser.Scene,
  fire: CarnivalFire,
  state: CarnivalState,
  open: ColdOpen | null,
): HintHand | null {
  if (fire.scheme.variant === 'sling')
    return new SlingTeach(scene, fire, state, () => open?.heroPoint() ?? null);
  return open ? null : new FirstHand(scene, fire.scheme.variant);
}

/** The boss fight is the world's finale: from the boss's arrival to the next world nothing else spawns (a boss is out, even beaten, or the cage's finale is on). */
export function spawnsHeld(
  boss: object | null,
  cage: { readonly active: boolean } | null,
): boolean {
  return boss !== null || (cage?.active ?? false);
}
