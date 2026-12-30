/** The one live blow (null when switched off or no jeopardy), and the two kill switches. */

import { setDebugHook } from '../../../utils/debugHook';
import { featureOn } from '../../../systems/featureSwitch';
import type { BossBlow } from './BossBlow';
import {
  BOSSATK_ON,
  BOSSATK_PARAM,
  BOSSHEART_PARAM,
  BOSSHEARTS_ON,
  BOSSHIT_ON,
  BOSSHIT_PARAM,
} from './bosshit.data';

export const bossHitOn = (): boolean => featureOn(BOSSHIT_PARAM, BOSSHIT_ON);
export const bossAtkOn = (): boolean => featureOn(BOSSATK_PARAM, BOSSATK_ON);
export const bossHeartsOn = (): boolean => featureOn(BOSSHEART_PARAM, BOSSHEARTS_ON);

let active: BossBlow | null = null;

export function activeBlow(): BossBlow | null {
  return active;
}

export function setActiveBlow(b: BossBlow | null): void {
  active = b;
  if (b)
    setDebugHook('__bossHit', {
      windup: (x = 640, y = 200, ms = 1200) => b.windup(x, y, ms),
      pop: () => b.popHeart(),
    });
}

/** He rears back at (x, y) to throw something that can hurt (`BossAttacks`): the warning begins. */
export function bossHitWindup(x: number, y: number, tellMs: number): void {
  active?.windup(x, y, tellMs);
}
