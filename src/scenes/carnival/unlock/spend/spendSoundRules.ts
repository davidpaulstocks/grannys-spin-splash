/**
 * The splurge's sounds as pure rules (unit-tested in `tests/unit/spendSound.test.ts`): the till's note
 * by the price (bigger money sounds heavier), the coin ticks' notes up the band's scale, and the tick's
 * throttle.
 */

import { SPEND_SOUND } from './spendSound.data';

/** The ka-ching's bells (MIDI) for `price`: C6 under a million, C5 from a million, C4 from a billion. */
export function kaChingMidi(price: number): number {
  const S = SPEND_SOUND;
  if (price >= S.billion) return S.chingMidi.billion;
  if (price >= S.million) return S.chingMidi.million;
  return S.chingMidi.small;
}

/** Whether the ka-ching has the soft thump under it (from a million). */
export function kaChingThumps(price: number): boolean {
  return price >= SPEND_SOUND.million;
}

/** The note (MIDI) of the coin tick for piece `i`: up the band's scale `scale` (low to high), holding on its top. */
export function coinTickMidi(i: number, scale: readonly number[]): number | null {
  if (scale.length === 0) return null;
  return scale[Math.min(Math.max(0, Math.floor(i)), scale.length - 1)] ?? null;
}

/** Whether a tick may sound at `nowMs` when the last one sounded at `lastMs` (never closer than `gapMs`). */
export function tickDue(
  lastMs: number,
  nowMs: number,
  gapMs: number = SPEND_SOUND.coinGapMs,
): boolean {
  return nowMs - lastMs >= gapMs;
}
