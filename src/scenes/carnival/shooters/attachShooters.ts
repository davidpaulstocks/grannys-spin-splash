/** Starts the angry creatures for a carnival scene (called once from the breakthrough hook). Absent with hearts off or the kill switch off. */

import Phaser from 'phaser';

import type { Hittable } from '../controls/fire.types';
import type { TargetField } from '../TargetField';
import { jeopOn } from '../jeopardy/jeopardyArm';
import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { holdOn } from '../hold/holdState';
import { setShooterCalm } from './shooterCalm';
import { ShooterDirector } from './ShooterDirector';
import { SHOOTERS_ON } from './shooters.data';

let active: ShooterDirector | null = null;

/** What the blaster may hit: `base` with the angry creatures' bombs in the air. */
export function withShooters(base: Hittable[]): Hittable[] {
  const extra = active?.hittables();
  return extra && extra.length > 0 ? [...base, ...extra] : base;
}

/** The live director (debug), or null. */
export function activeShooters(): ShooterDirector | null {
  return active;
}

export function attachShooters(scene: Phaser.Scene): void {
  if (!SHOOTERS_ON || !jeopOn() || holdOn()) return;
  const field = (): TargetField => (scene as unknown as { _field: TargetField })._field;
  const director = new ShooterDirector(scene, field);
  active = director;
  setShooterCalm((ms, clear) => active?.calm(ms, clear));
  if (TEST_LINKS_ENABLED && typeof window !== 'undefined')
    (window as unknown as { __shooters?: unknown }).__shooters = director;
  const onUpdate = (_time: number, delta: number): void => director.update(delta);
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    director.destroy();
    if (active === director) active = null;
  });
}
