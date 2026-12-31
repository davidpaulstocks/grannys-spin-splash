/** The heavy blow of a hit on the Garden's boss (looks, sound and the world's short hold; what it takes from him is `scareBigRules.ts`). */

import type Phaser from 'phaser';

import { lowFeel } from '../../../systems/feelTier';
import type { BossHit } from '../bosshit/bossHitShow';
import { ART } from '../carnivalArt';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalState } from '../carnivalState';
import { HITFEEL } from '../hitfeel/hitfeel.data';
import { frameNow } from '../hitfeel/hitState';
import { playThump, vibrate } from '../jeopardy/damageAudio';
import { playWindowThump } from '../duel/returnAudio';
import { blowNow } from '../duel/window/openNow';
import { STAMP } from '../bossread/bossread.data';
import { BIG_BLOW as B } from './scareBig.data';

export class BigBlow {
  private readonly _ring: Phaser.GameObjects.Image;
  private _at = -Infinity;

  constructor(
    scene: Phaser.Scene,
    private readonly _state: Pick<CarnivalState, 'freezeMs'>,
    private readonly _fx: () => CarnivalFx,
  ) {
    this._ring = scene.add.image(0, 0, ART.ring).setDepth(B.ringDepth).setVisible(false);
  }

  /** A hit has landed on him; `last` has its own, longer hold. */
  land(h: BossHit, last: boolean, now: number): void {
    const gold = h.land === 'weak';
    this._fx().splash(h.px, h.py, B.drops, B.power, gold ? STAMP.gold : undefined);
    this._ring
      .setPosition(h.px, h.py)
      .setTint(gold ? STAMP.gold : STAMP.white)
      .setVisible(true);
    this._at = now;
    this.update(now);
    // In a duel the open window has its own thump, one a phone's speaker can play.
    if (blowNow() !== 'heavy' || !playWindowThump(h.px, gold)) playThump(B.thump);
    vibrate([B.buzzMs]);
    if (last || lowFeel() || frameNow() >= HITFEEL.slowFrameMs) return;
    this._state.freezeMs = Math.max(this._state.freezeMs, B.freezeMs);
  }

  /** One frame, real time: the ring opens and goes. */
  update(now: number): void {
    if (!this._ring.visible) return;
    const k = (now - this._at) / B.ringMs;
    if (k >= 1) return void this._ring.setVisible(false);
    const px = B.ringPx * (0.25 + 0.75 * (1 - (1 - k) * (1 - k)));
    this._ring.setDisplaySize(px, px).setAlpha(1 - k * k);
  }

  destroy(): void {
    this._ring.destroy();
  }
}
