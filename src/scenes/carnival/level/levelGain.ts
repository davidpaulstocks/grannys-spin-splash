/**
 * What a level-up is shown as (pure, unit-tested by `tests/unit/levelPresentation.test.ts`): no words,
 * a picture and a number. `giftGain` is the "+30%" counted up under the power's big icon; `heldGifts`
 * is the row of icons with a count each, so the player sees what they have grown.
 */

import type { LevelGift } from './level.data';
import { giftOf, powerAt } from './levelRules';

/** The number a level-up counts up to: `value` with `suffix` ("%" or ""), always shown with a "+". */
export interface GiftGain {
  readonly gift: LevelGift;
  readonly value: number;
  readonly suffix: '%' | '';
}

/** The gain the level-up to `level` gives, against level one's numbers (so each step reads as a solid "+30%", not a shrinking share). */
export function giftGain(level: number): GiftGain {
  const gift = giftOf(level);
  const a = powerAt(level - 1);
  const b = powerAt(level);
  const pct = (d: number): number => Math.max(1, Math.round(d * 100));
  if (gift === 'size') return { gift, value: pct(b.size - a.size), suffix: '%' };
  if (gift === 'reload') return { gift, value: pct(a.reload - b.reload), suffix: '%' };
  if (gift === 'reach') return { gift, value: pct(b.reachMul - a.reachMul), suffix: '%' };
  if (gift === 'pierce') return { gift, value: Math.max(1, b.pierce - a.pierce), suffix: '' };
  return { gift, value: 1, suffix: '' };
}

/** The text of a gain at `share` (0 to 1) of its count-up: "+0%" climbing to "+30%". */
export function gainText(g: GiftGain, share: number): string {
  const k = Math.max(0, Math.min(1, share));
  return `+${Math.round(g.value * k)}${g.suffix}`;
}

/** One icon of the row: a power and how many times it has been given. */
export interface HeldGift {
  readonly gift: LevelGift;
  readonly count: number;
}

/** The powers held at `level`, in the order they were first given, with a count each (level one holds none). */
export function heldGifts(level: number): HeldGift[] {
  const out: { gift: LevelGift; count: number }[] = [];
  for (let l = 2; l <= level; l++) {
    const g = giftOf(l);
    const have = out.find((h) => h.gift === g);
    if (have) have.count++;
    else out.push({ gift: g, count: 1 });
  }
  return out;
}

/** The meter's steps: how many are lit and how far the next one is filled, for a bar `share` full of `n` steps. */
export function segmentFill(share: number, n: number): { lit: number; part: number } {
  const s = Math.max(0, Math.min(1, share)) * n;
  const lit = Math.min(n, Math.floor(s + 1e-6));
  return { lit, part: lit >= n ? 0 : s - lit };
}
