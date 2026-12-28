/**
 * Starts RUSH for a carnival scene (called once from the breakthrough hook): deals the session's arm,
 * sends its two tagged survival marks, and with the arm on builds the bombs. Absent with hearts off.
 */

import Phaser from 'phaser';

import type { Hittable } from '../controls/fire.types';
import { jeopOn } from '../jeopardy/jeopardyArm';
import { breakthroughSession } from '../../../systems/btSession';
import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { RUSH_ALIVE_MARKS_S, RUSH_ON } from './rush.data';
import { rushArm } from './rushArm';
import { RushDirector } from './RushDirector';
import { rushAlive } from './rushFunnel';
import { holdOn } from '../hold/holdState';
import { calmShooters } from '../shooters/shooterCalm';
import { marksCrossed } from './rushRules';

let active: RushDirector | null = null;

/** What the blaster may hit: `base` with the rush's bombs in the air (the base list itself when there are none). */
export function withRush(base: Hittable[]): Hittable[] {
  const extra = active?.hittables();
  return extra && extra.length > 0 ? [...base, ...extra] : base;
}

/** Holds the rush for `ms` (a pick or a level-up wash): no bomb is thrown meanwhile. */
export function holdRush(ms: number): void {
  active?.hold(ms);
  calmShooters(ms, false);
}

/** A wash or a pick: the bombs in the air are popped (no pay, no heart) and none is thrown for `ms`. */
export function calmRush(ms: number): void {
  active?.clearBombs();
  active?.hold(ms);
  calmShooters(ms, true);
}

/** The rush's live director (debug), or null. */
export function activeRush(): RushDirector | null {
  return active;
}

export function attachRush(scene: Phaser.Scene): void {
  if (!RUSH_ON || !jeopOn() || holdOn()) return;
  const arm = rushArm();
  const session = breakthroughSession();
  let seen = session.liveMs;
  const director = arm === 'on' ? new RushDirector(scene) : null;
  active = director;
  if (TEST_LINKS_ENABLED && typeof window !== 'undefined')
    (window as unknown as { __rush?: unknown }).__rush = { arm, director };
  const onUpdate = (_time: number, delta: number): void => {
    const now = session.liveMs;
    for (const s of marksCrossed(RUSH_ALIVE_MARKS_S, seen, now)) rushAlive(arm, s);
    seen = now;
    director?.update(delta);
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    director?.destroy();
    if (active === director) active = null;
  });
}
