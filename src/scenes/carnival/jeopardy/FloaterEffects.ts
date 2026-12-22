/** What the water does to the balloon and the spilt coins: the splash, the chain, the pay; and how a knock-out spills its coins as bubbles. */

import { playBottom } from '../playArea';
import { SOAK_HIT_GOLD } from '../splash.data';
import type { FloaterKind, Floaters } from './Floaters';
import { HEART_ART } from './heartArt';
import { KNOCK_OUT } from './jeopardy.data';
import type { JeopardyHost } from './jeopardyHost';

const SPILL_RISE = 70;
const SPILL_SIZE_PX = 80;
const SPILL_TEX_PX = 88;
const SPILL_HIT_SHARE = 0.7;
const SPILL_SWAY = 24;
const SPILL_LIFT_PX = 20;
const SPILL_STAGGER_PX = 40;
const HEART_BLOOD = 0xe0344f;
const HIT_DROPS = 10;

/** `amount` coins leave the counter and float up the play area as poppable bubbles. */
export function spillCoins(h: JeopardyHost, floaters: Floaters, amount: number): void {
  const s = h.state;
  s.gold -= amount;
  s.roundLost += amount;
  const n = KNOCK_OUT.spillBubbles;
  const each = Math.max(1, Math.round(amount / n));
  const b = h.bounds();
  for (let i = 0; i < n; i++)
    floaters.add({
      kind: 'coin',
      texture: HEART_ART.spill,
      x: b.left + ((i + 0.5) / n) * (b.right - b.left),
      y: playBottom() - SPILL_LIFT_PX - (i % 2) * SPILL_STAGGER_PX,
      rise: SPILL_RISE,
      sway: SPILL_SWAY,
      sizePx: SPILL_SIZE_PX,
      lifeMs: KNOCK_OUT.spillMs,
      value: each,
      texPx: SPILL_TEX_PX,
      hitShare: SPILL_HIT_SHARE,
    });
}

/** The water hit a floater. A coin bubble gives its coins back; a heart pays a little. Returns true for a heart (the caller restores it). */
export function floaterHit(
  h: JeopardyHost,
  kind: FloaterKind,
  value: number,
  x: number,
  y: number,
): boolean {
  h.fx.splash(x, y, HIT_DROPS, 1.2, kind === 'heart' ? HEART_BLOOD : undefined);
  h.hits.railHit(null, x, y);
  if (kind === 'coin') {
    const s = h.state;
    s.gold += value;
    s.roundLost = Math.max(0, s.roundLost - value);
    h.fx.coins(x, y, 2);
    h.hud.bump();
    return false;
  }
  h.hits.pay(SOAK_HIT_GOLD, x, y);
  return true;
}
