/**
 * A level-up's moment (about 1.2 s; play goes on through it): the bar swells and throws sparks,
 * "LEVEL n" on the stage, the band's `full` accent, the new power's picture flies from the bar to
 * Granny's launcher, and a wash sweeps the wall and pops (and pays) everything on it.
 */

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import type { ScenePieces } from '../sceneHosts';
import { calmRush } from '../rush/attachRush';
import { POLISH_HOLD_S } from '../rush/rush.data';
import { WaveWash } from '../waves/WaveWash';
import { GIFT_NAME, LEVEL_BAR, LEVEL_UP } from './level.data';
import { sparkKey } from './levelArt';
import type { LevelHud } from './LevelHud';
import { giftOf } from './levelRules';

export class LevelUp {
  private readonly _wash: WaveWash;

  constructor(
    private readonly _p: ScenePieces,
    private readonly _hud: LevelHud,
  ) {
    this._wash = new WaveWash(_p);
  }

  /** Plays the moment for reaching `level`. */
  play(level: number): void {
    const p = this._p;
    const s = p.scene;
    const lay = this._hud.layout;
    this._hud.pop();
    p.hud().shout(`${LEVEL_UP.word} ${level}\n${GIFT_NAME[giftOf(level)]}`, LEVEL_UP.colour, LEVEL_UP.ms);
    p.audio.accent('full', 5);
    calmRush(POLISH_HOLD_S * 1000 + LEVEL_UP.ms);
    this._wash.start();
    this._throwGift();
    if (lightFx()) return;
    const key = sparkKey(s);
    const cx = lay.rect.x + lay.rect.w / 2;
    for (let i = 0; i < LEVEL_UP.sparks; i++) {
      const a = (i / LEVEL_UP.sparks) * Math.PI * 2;
      const img = s.add
        .image(cx + Math.cos(a) * lay.rect.w * 0.3, lay.y, key)
        .setScale(BAKED_SCALE)
        .setDepth(LEVEL_BAR.depth + 5);
      s.tweens.add({
        targets: img,
        x: img.x + Math.cos(a) * LEVEL_UP.sparkPx,
        y: img.y + Math.sin(a) * LEVEL_UP.sparkPx * 0.7,
        alpha: 0,
        duration: 520,
        ease: 'Quad.easeOut',
        onComplete: () => img.destroy(),
      });
    }
  }

  /** The new power's picture flies from the bar's end to the launcher's muzzle and is gone. */
  private _throwGift(): void {
    const s = this._p.scene;
    const g = this._hud.giftPicture();
    const m = this._p.fire().host.muzzle();
    const img = s.add.image(g.x, g.y, g.key).setScale(BAKED_SCALE).setDepth(75);
    s.tweens.add({
      targets: img,
      x: m.x,
      y: m.y,
      scale: BAKED_SCALE * 1.8,
      duration: 650,
      ease: 'Quad.easeIn',
      onComplete: () => {
        s.tweens.add({
          targets: img,
          scale: BAKED_SCALE * 2.6,
          alpha: 0,
          duration: 220,
          onComplete: () => img.destroy(),
        });
      },
    });
  }

  /** Per frame (world ms): the wash's sweep. */
  update(dtMs: number): void {
    this._wash.update(dtMs);
  }

  /** Creatures still waiting for this moment's wash. */
  get washing(): boolean {
    return this._wash.pending > 0;
  }
}
