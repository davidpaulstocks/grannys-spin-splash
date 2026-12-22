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
    pace,
    zones: () => railZones(arc()),
  });
}

/** Every minion and treat flies off sideways (singers and the boss stay) and the water stops. */
const FLY_OFF_SPEED = 900;

export function sweepField(field: TargetField, fire: CarnivalFire): void {
  for (const t of field.list) {
    if (t.def.kind !== 'singer' && !t.isBoss) {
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
