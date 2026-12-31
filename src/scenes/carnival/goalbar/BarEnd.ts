/**
 * The pictures at the end of the goal bar: the villain's face and the blaster he holds (the caged friend
 * under them is `GoalBar`'s own face, whose bars open in the lesson); and in the fight, when the bar has
 * become his health, the caged friend and the blaster under its right end. Baked discs and pictures.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { bossBarLayout } from '../bossBarRules';
import { bossRowFor } from '../bosses/placeBossRules';
import { leaderKey, targetKey } from '../carnivalLoad';
import { worldPrize } from '../reward/rewardSeam';
import type { ScenePieces } from '../sceneHosts';
import { nextPictureKey } from '../shop/nextPicture';
import { targetDef } from '../targets.data';
import { BAR_END } from './barEnd.data';
import type { EndSpots } from './barEndRules';
import { GOALBAR as G } from './goalbar.data';
import { GB_KEYS } from './goalbarArt';

/** Fits `img` inside a square of `px`. */
function fit(img: Phaser.GameObjects.Image, px: number): Phaser.GameObjects.Image {
  return img.setScale(px / Math.max(1, img.frame.width, img.frame.height));
}

/** The blaster the villain holds, its own picture taking the stand-in's place once it is in. */
class HeldBlaster {
  readonly img: Phaser.GameObjects.Image | null;
  private readonly _id = worldPrize();
  private _key = '';

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _px: number,
  ) {
    this.img = this._id ? _scene.add.image(0, 0, GB_KEYS.disc) : null;
    this.update();
  }

  update(): void {
    if (!this.img || !this._id) return;
    const key = nextPictureKey(this._scene, this._id);
    if (key === this._key) return;
    this._key = key;
    fit(this.img.setTexture(key), this._px);
  }
}

/** The villain's face and the blaster, for the bar's own container (places relative to its middle). */
export class BarEnd {
  readonly parts: Phaser.GameObjects.Image[] = [];
  private readonly _blaster: HeldBlaster;

  constructor(p: ScenePieces, at: EndSpots, cx: number, cy: number, discD: number) {
    const scene = p.scene;
    const v = at.villain;
    const disc = scene.add.image(v.x - cx, v.y - cy, GB_KEYS.disc);
    this.parts.push(disc.setScale((BAKED_SCALE * v.d) / discD));
    const def = targetDef(bossRowFor(p.placeId, p.state.round).defId);
    const key = [def.poses?.laugh, def.poses?.idle, targetKey(def.art)].find(
      (k) => !!k && scene.textures.exists(k),
    );
    if (key) this.parts.push(fit(scene.add.image(v.x - cx, v.y - cy, key), v.d * 0.98));
    this._blaster = new HeldBlaster(scene, at.blaster.w);
    if (this._blaster.img)
      this.parts.push(this._blaster.img.setPosition(at.blaster.x - cx, at.blaster.y - cy));
  }

  update(): void {
    this._blaster.update();
  }
}

/** The caged friend and the blaster under the right end of his health while he fights. */
export class FightEnd {
  private readonly _root: Phaser.GameObjects.Container;
  private readonly _blaster: HeldBlaster;
  private _alpha = 0;

  constructor(
    private readonly _p: ScenePieces,
    discD: number,
  ) {
    const scene = _p.scene;
    const F = BAR_END.fight;
    const k = (BAKED_SCALE * F.friendD) / discD;
    const parts = [scene.add.image(0, 0, GB_KEYS.disc).setScale(k)];
    const friend = leaderKey(_p.placeId);
    if (scene.textures.exists(friend))
      parts.push(fit(scene.add.image(0, 0, friend), F.friendD * 0.84));
    parts.push(scene.add.image(0, 0, GB_KEYS.bars).setScale(k));
    this._blaster = new HeldBlaster(scene, F.blasterW);
    if (this._blaster.img)
      parts.push(this._blaster.img.setPosition(-F.friendD / 2 - F.blasterW / 2 - 6, 0));
    this._root = scene.add.container(0, 0, parts).setDepth(G.depth).setVisible(false);
  }

  update(dtMs: number): void {
    const on = this._p.boss()?.state === 'fight';
    const step = dtMs / BAR_END.fadeMs;
    this._alpha = Math.max(0, Math.min(1, this._alpha + (on ? step : -step)));
    this._root.setVisible(this._alpha > 0.02).setAlpha(this._alpha);
    if (this._alpha <= 0.02) return;
    this._blaster.update();
    const l = bossBarLayout(view.left, view.right, view.top, view.portrait);
    const F = BAR_END.fight;
    this._root.setPosition(l.cx + l.width / 2 - F.friendD / 2, l.rimBottom + F.belowPx);
  }

  destroy(): void {
    this._root.destroy();
  }
}
