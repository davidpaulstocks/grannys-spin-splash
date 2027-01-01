/** The boss's side of the duel: starts one for a fight when it is switched on and built, and keeps the seam's live fight. */

import { feelTier } from '../../../systems/feelTier';
import { HITFEEL } from '../hitfeel/hitfeel.data';
import { frameNow } from '../hitfeel/hitState';
import { worldNumber } from '../jeopardy/jeopardyRules';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { expressNow } from '../gardenlen/express';
import { currentShot } from '../skill/currentShot';
import type { DuelHost } from './duel.types';
import { DuelFight } from './DuelFight';
import { duelOn } from './duelOn';
import './duelParts';
import { PART_ORDER, activeDuel, builtKinds, duelBuilt, duelSeam, setActiveDuel } from './duelSeam';

/** Frames too slow for a 0.4 s window to be fair. */
const slowPage = (): boolean => feelTier() === 'min' || frameNow() >= HITFEEL.slowFrameMs;

/** The boss's handle on his duel. */
export interface BossDuel {
  readonly fight: DuelFight;
  /** A hit has reached him: it takes what the duel says (a blast's `chunk` in place of a throw's). */
  hit(weak: boolean, chunk?: number): void;
  /** One frame, world seconds: the fight's clock runs while he fights and ends when he falls or goes. */
  update(dt: number): void;
  destroy(): void;
}

/** Starts the duel of a boss just made, or null: the old fight. `fallTo` sets his health and does what follows from it. */
export function startDuel(host: DuelHost, fallTo: (hp: number) => void): BossDuel | null {
  if (!duelOn() || !duelBuilt() || expressNow(host.placeId)) return null;
  const { boss, h } = host;
  const fight = new DuelFight({
    stage: worldNumber(host.placeId),
    maxHp: boss.maxHp,
    kinds: builtKinds(),
    hp: () => boss.hp,
    knockOuts: () => activeJeopardy()?.carry.koInWorld ?? 0,
    slow: slowPage,
    rng: () => h.rng(),
  });
  setActiveDuel(fight);
  fight.setParts(PART_ORDER.flatMap((k) => duelSeam[k]?.(host, fight) ?? []));
  const destroy = (): void => {
    h.scene.events.off('shutdown', destroy);
    fight.destroy();
    if (activeDuel() === fight) setActiveDuel(null);
  };
  h.scene.events.once('shutdown', destroy);
  const lose = (d: number): void => {
    if (d > 0) fallTo(Math.max(0, boss.hp - d));
  };
  return {
    fight,
    hit: (weak, chunk) => {
      const perfect = chunk === undefined && currentShot()?.kind === 'perfect';
      lose(fight.hit(chunk === undefined ? { weak, perfect } : { weak, chunk }));
    },
    update: (dt) => {
      if (boss.state === 'fight') lose(fight.step(dt));
      else if (boss.state !== 'intro') fight.end();
      fight.updateParts(dt);
    },
    destroy,
  };
}
