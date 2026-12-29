/**
 * A padlock breaks where everybody can see it: off the corner cage it leaps to the middle of the stage,
 * growing and spinning, strains against its own shackle, springs open over sun rays and bursts into
 * stars and coins that fly to the purse, then drops away. About 1.1 s, over play (nothing waits for it).
 * The gold is only shown here: the shop's own burst has paid it.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { CALM_FX } from '../calm/calm.data';
import { calmNow, fewer, pick } from '../calm/calmRules';
import { zoomKick } from '../feel/zoomKick';
import { PADLOCK_ART } from '../goal/padlockPictures';
import { playBottom } from '../playArea';
import type { ScenePieces } from '../sceneHosts';
import { pickLight, type MomentFx } from './MomentFx';
import { letterPop } from './momentRules';
import { momentSound } from './momentSound';
import { LOCK_MOMENT as L, MOMENT_DEPTH } from './moments.data';

export class LockMoment {
  private readonly _img: Phaser.GameObjects.Image;
  private _ms = -1;
  private _from = { x: 0, y: 0 };
  private _to = { x: 0, y: 0 };
  private _scale = 1;
  private _strained = false;
  private _opened = false;

  constructor(
    private readonly _p: () => ScenePieces,
    private readonly _fx: MomentFx,
    scene: Phaser.Scene,
  ) {
    this._img = scene.add.image(0, 0, '__DEFAULT').setDepth(MOMENT_DEPTH.lock).setVisible(false);
  }

  get active(): boolean {
    return this._ms >= 0;
  }

  /** The padlock at (x, y) has just broken. */
  start(x: number, y: number): void {
    const tex = this._p().scene.textures;
    if (!tex.exists(PADLOCK_ART.gold)) return;
    const h = playBottom() - view.top;
    this._from = { x, y };
    this._to = { x: view.centreX, y: view.top + h * L.yShare };
    this._img.setTexture(PADLOCK_ART.gold).setAlpha(1).setVisible(true);
    this._scale =
      (L.heightPx[view.portrait ? 1 : 0] * pick(1, CALM_FX.lock)) / Math.max(1, this._img.height);
    this._ms = 0;
    this._strained = this._opened = false;
    momentSound.lockFly();
    this.update(0);
  }

  update(dtMs: number): void {
    if (this._ms < 0) return;
    this._ms += dtMs;
    const t = this._ms;
    const { x: x1, y: y1 } = this._to;
    if (t < L.flyMs) {
      const k = t / L.flyMs;
      const e = 1 - (1 - k) ** 2;
      this._img
        .setPosition(
          this._from.x + (x1 - this._from.x) * e,
          this._from.y + (y1 - this._from.y) * e - Math.sin(k * Math.PI) * 70,
        )
        .setRotation((1 - e) * -5)
        .setScale(this._scale * (0.22 + 0.78 * e));
      return;
    }
    const s = t - L.flyMs;
    if (s < L.strainMs) {
      if (!this._strained) {
        this._strained = true;
        momentSound.lockStrain();
      }
      const k = s / L.strainMs;
      // It swells and shakes harder and harder: the breath before the burst.
      this._img
        .setPosition(x1 + Math.sin(s * 0.16) * 9 * k, y1)
        .setRotation(Math.sin(s * 0.11) * 0.09 * k)
        .setScale(this._scale * (1 + 0.16 * k), this._scale * (1 - 0.07 * k));
      return;
    }
    if (!this._opened) this._burst();
    const o = s - L.strainMs;
    const fall = Math.max(0, (o - L.openMs) / L.fallMs);
    this._img
      .setPosition(x1 + 90 * fall, y1 - 26 * Math.min(1, o / 80) - 60 * fall + 620 * fall * fall)
      .setRotation(0.12 + 1.6 * fall)
      .setScale(this._scale * (0.85 + 0.35 * letterPop(o)) * (1 - 0.35 * fall))
      .setAlpha(1 - Math.max(0, fall - 0.6) / 0.4);
    if (fall >= 1) this.stop();
  }

  private _burst(): void {
    this._opened = true;
    const p = this._p();
    const { x, y } = this._to;
    if (p.scene.textures.exists(PADLOCK_ART.open)) this._img.setTexture(PADLOCK_ART.open);
    const wide = (view.right - view.left) * pick(1, CALM_FX.lock);
    this._fx.shock(x, y, wide * 0.62, COLOUR.sunnyGold, 520);
    if (!calmNow()) this._fx.shock(x, y, wide * 0.4, COLOUR.cloud, 380, 70);
    this._fx.rays(
      x,
      y,
      L.heightPx[view.portrait ? 1 : 0] * 3.1 * pick(1, CALM_FX.lock),
      620,
      MOMENT_DEPTH.lock - 0.1,
    );
    this._fx.stars(x, y, fewer(pickLight(L.stars), CALM_FX.lockBits), {
      speed: 860,
      size: 1.25,
      lifeS: 1.05,
    });
    const fx = p.fx();
    if (!calmNow()) fx.confetti(x, y, 24);
    fx.coins(x, y, fewer(pickLight(L.coins), CALM_FX.lockBits));
    if (!calmNow()) fx.kick(true);
    p.state.slowMs = Math.max(p.state.slowMs, L.slowMs);
    zoomKick(p.scene, x, y, { zoom: L.zoom, lean: 0.1, inMs: 80, outMs: 340 });
    momentSound.lockSpring(L.notes, L.gain);
  }

  stop(): void {
    this._ms = -1;
    this._img.setVisible(false);
  }

  destroy(): void {
    this._img.destroy();
  }
}
