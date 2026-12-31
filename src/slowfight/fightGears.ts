/** Lets the slow gears act inside a boss fight: a waiting step is taken as he arrives, at each of his phases and at a lost heart, and a gear engaged in the fight shortens what is left of it. Reads the scene from outside. */

import type Phaser from 'phaser';

import { activeJeopardy } from '../scenes/carnival/jeopardy/jeopardyRuntime';
import { gearNow, gearSafe, onGear, slowGearOn } from '../slowgear/slowGear';
import { featureOn } from '../systems/featureSwitch';
import { SLOWBITE_ON } from './slowfight.data';
import { fightBreak, rescaledHp, type FightRead } from './slowfightRules';

export const slowBiteOn = (): boolean => featureOn('slowbite', SLOWBITE_ON);

interface BossInside {
  state: string;
  hp: number;
  maxHp: number;
  _phase: number;
}

/** Called once for each Carnival scene built. */
export function attachFightGears(scene: Phaser.Scene): void {
  if (!slowBiteOn() || !slowGearOn()) return;
  const inside = scene as unknown as { _boss?: BossInside | null };
  let was: FightRead = { boss: false, phase: 0, hearts: -1 };
  let level = gearNow();
  const step = (): void => {
    const b = inside._boss;
    const is: FightRead = {
      boss: !!b,
      phase: b?._phase ?? 0,
      hearts: activeJeopardy()?.health.hearts ?? -1,
    };
    const safe = fightBreak(was, is);
    was = is;
    if (safe) gearSafe();
  };
  const off = onGear((_g, to) => {
    const b = inside._boss;
    if (b && (b.state === 'intro' || b.state === 'fight'))
      Object.assign(b, rescaledHp(b.hp, b.maxHp, level, to));
    level = to;
  });
  scene.events.on('update', step);
  scene.events.once('shutdown', () => {
    off();
    scene.events.off('update', step);
  });
}
