/**
 * Starts HOLD THE LINE for a carnival scene (called once from the breakthrough hook): sends the arm's
 * survival marks and, with the arm on, builds the dives. Absent with hearts off.
 */

import Phaser from 'phaser';

import { breakthroughSession } from '../../../systems/btSession';
import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { setDebugHook } from '../../../utils/debugHook';
import type { Hittable } from '../controls/fire.types';
import { jeopOn } from '../jeopardy/jeopardyArm';
import { marksCrossed } from '../rush/rushRules';
import { setShooterCalm } from '../shooters/shooterCalm';
import type { TargetField } from '../TargetField';
import { HOLD_ALIVE_MARKS_S, HOLD_ON } from './hold.data';
import { HoldDirector } from './HoldDirector';
import { holdArm } from './holdArm';
import { holdAlive } from './holdFunnel';
import { setDiveThreats, setEscaperSink } from './holdState';

let active: HoldDirector | null = null;

/** What the blaster may hit: `base` with the dives in the air. */
export function withHold(base: Hittable[]): Hittable[] {
  const extra = active?.hittables();
  return extra && extra.length > 0 ? [...base, ...extra] : base;
}

/** The live director (debug and the scripted player), or null. */
export function activeHold(): HoldDirector | null {
  return active;
}

/** Deals the arm before anything that asks `holdOn()` is built. */
export function dealHoldArm(): void {
  if (HOLD_ON && jeopOn()) holdArm();
}

export function attachHold(scene: Phaser.Scene): void {
  if (!HOLD_ON || !jeopOn()) return;
  const arm = holdArm();
  const session = breakthroughSession();
  let seen = session.liveMs;
  const director = arm === 'on' ? new HoldDirector(scene) : null;
  active = director;
  if (director) {
    setEscaperSink((t) => director.escaped(t));
    setDiveThreats(() => director.threats);
    setShooterCalm((ms, clear) => active?.calm(ms, clear));
  }
  if (TEST_LINKS_ENABLED) installDebug(scene, arm, director);
  const onUpdate = (_time: number, delta: number): void => {
    const now = session.liveMs;
    for (const s of marksCrossed(HOLD_ALIVE_MARKS_S, seen, now)) holdAlive(arm, s);
    seen = now;
    director?.update(delta);
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    if (director) {
      setEscaperSink(null);
      setDiveThreats(null);
    }
    director?.destroy();
    if (active === director) active = null;
  });
}

/** `window.__holdDebug`: the read-out, a dive now from a creature on the wall, and the pace. */
function installDebug(scene: Phaser.Scene, arm: string, director: HoldDirector | null): void {
  const field = (): TargetField => (scene as unknown as { _field: TargetField })._field;
  setDebugHook('__holdDebug', {
    state: () => ({ arm, ...(director?.info() ?? {}) }),
    dive: () => {
      const t = field().list.find((q) => q.alive && q.state === 'live' && q.def.kind === 'plain');
      return t && director ? director.force(t) : false;
    },
    pace: (n: number) => director?.setPace(n),
  });
}
