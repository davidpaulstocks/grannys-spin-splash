/** What a hit on a thrown musician (or the sour dud) does: pay, burst, sound, fill and the combo. */

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import type { ConcertKit } from '../../concertKit.types';
import { POPUP_PAY_SHARE, POPUP_PEAK_BONUS } from '../early/early.data';
import { COMBO_CAP, FALLER_PAY_SHARE, FLYER_FILL, WHIZZER_PAY_SHARE } from './flyer.data';
import type { Flyer } from './Flyer';
import { atPeak, comboAfterDud, comboStep, dudCost, notePay } from './flyerRules';
import { bonk, hitBurst } from './waveFx';

const PEAK_HALF_MS = 260;
const PEAK_BONUS = 1.5;

/** The wave state a hit reads and changes. */
export interface HitWave {
  hit: number;
  dudHits: number;
  combo: { count: number; lastAt: number };
}

/** Everything one hit needs. */
export interface HitInput {
  readonly kit: ConcertKit;
  readonly flyer: Flyer;
  readonly wave: HitWave | null;
  readonly point: { x: number; y: number };
  readonly now: number;
  readonly third: number;
  /** Clips what an early event may pay (the first minute's purse); absent means no cap. */
  readonly clip?: (pay: number) => number;
}

/** Applies one hit: a dud costs coins and half the combo; a musician pays (more at the peak, more in a combo). */
export function payHit({ kit, flyer: f, wave: w, point: p, now, third, clip }: HitInput): void {
  const kind = f.launch.kind;
  if (kind === 'dud') {
    kit.pay.steal(dudCost(third), p);
    bonk(kit.scene, p.x, p.y, dudCost(third));
    audioOrchestra.accent('goldenMissed');
    if (w) [w.dudHits, w.combo] = [w.dudHits + 1, comboAfterDud(w.combo, now)];
    return;
  }
  let pay: number;
  let combo = 0;
  if (kind === 'lob' && w) {
    w.combo = comboStep(w.combo, now);
    w.hit++;
    combo = w.combo.count;
    pay = notePay(combo, third);
    if (atPeak(f.launch, f.age(now), PEAK_HALF_MS)) pay = Math.round(pay * PEAK_BONUS);
  } else if (f.launch.payCoins !== undefined) {
    // The stall rescue pays what it was thrown with (never clipped to the first minutes' purse).
    pay = f.launch.payCoins;
    if (atPeak(f.launch, f.age(now), PEAK_HALF_MS)) pay = Math.round(pay * POPUP_PEAK_BONUS);
  } else if (f.launch.popup) {
    pay = Math.round(third * POPUP_PAY_SHARE);
    if (atPeak(f.launch, f.age(now), PEAK_HALF_MS)) pay = Math.round(pay * POPUP_PEAK_BONUS);
  } else {
    pay = Math.round(third * (kind === 'whizzer' ? WHIZZER_PAY_SHARE : FALLER_PAY_SHARE));
  }
  if (clip && f.launch.payCoins === undefined) pay = clip(pay);
  kit.pay.payBurst([p], pay);
  hitBurst(kit.scene, p.x, p.y, pay, Math.min(combo, COMBO_CAP));
  audioOrchestra.onSpinnerHit(f.seat);
  audioOrchestra.coinLanded(now);
  kit.wall.spinners[f.seat]?.hit(FLYER_FILL);
}
