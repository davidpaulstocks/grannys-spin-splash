/**
 * The lent launcher's silhouette on the goal bar ("this is what you are working toward"): at the loan's end
 * its picture flies from Granny's hands to beyond the bar's start, and there it waits for the rest of the
 * session as a dark shape with a breathing gold glow. Hidden while the bar steps aside (an upright boss
 * fight) or is not shown. Baked pictures and one tween.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { launcherLayout } from '../hud/hudLayout';
import { nextPictureKey } from '../shop/nextPicture';
import { LEND_GOAL } from './lend.data';
import { silhouettePoint } from './lendRules';

/** The glow's baked radius (`carnivalArt`). */
const GLOW_R = 120;

export class LendGoal {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private _age = 0;
  private _flying = false;
  private _shown = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _gunId: string,
  ) {
    this._glow = _scene.add
      .image(0, 0, ART.glow)
      .setDepth(LEND_GOAL.depth - 1)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(LEND_GOAL.rim)
      .setVisible(false);
    this._img = _scene.add
      .image(0, 0, nextPictureKey(_scene, _gunId))
      .setDepth(LEND_GOAL.depth)
      .setVisible(false);
  }

  private _spot(): { x: number; y: number; size: number } {
    return silhouettePoint(
      launcherLayout(view),
      LEND_GOAL.gapPx,
      LEND_GOAL.sizeShare,
      view.portrait,
      LEND_GOAL.belowPortraitPx,
    );
  }

  private _fit(size: number): void {
    const key = nextPictureKey(this._scene, this._gunId);
    if (this._img.texture.key !== key) this._img.setTexture(key);
    const f = this._img.frame;
    this._img.setScale(size / Math.max(1, f.width, f.height));
  }

  /** Shows it at once at the bar (a later world of the session). */
  showNow(): void {
    this._shown = true;
  }

  /** Flies it from (x, y), in colour, to the bar, where it darkens into the silhouette. */
  flyFrom(x: number, y: number): void {
    const to = this._spot();
    this._shown = true;
    this._flying = true;
    this._fit(to.size * 2.2);
    this._img.clearTint().setAlpha(1).setPosition(x, y).setVisible(true);
    const end = this._img.scale / 2.2;
    this._scene.tweens.add({
      targets: this._img,
      x: to.x,
      y: to.y,
      scale: end,
      duration: LEND_GOAL.flightMs,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        this._flying = false;
      },
    });
  }

  /** Each frame: `hidden` while the bar has stepped aside or is not shown. */
  update(dtMs: number, hidden: boolean): void {
    this._age += dtMs / 1000;
    if (!this._shown) return;
    const vis = this._flying || !hidden;
    this._img.setVisible(vis);
    if (this._flying) {
      this._glow.setVisible(false);
      return;
    }
    const to = this._spot();
    this._fit(to.size);
    this._img.setPosition(to.x, to.y).setTintFill(LEND_GOAL.shade).setAlpha(LEND_GOAL.shadeAlpha);
    const breathe = 0.5 + 0.5 * Math.sin(this._age * Math.PI * 2 * LEND_GOAL.breathHz);
    this._glow
      .setVisible(vis && !lightFx())
      .setPosition(to.x, to.y)
      .setScale((BAKED_SCALE * to.size * 0.75) / GLOW_R)
      .setAlpha(LEND_GOAL.glowAlpha * (0.6 + 0.4 * breathe));
  }

  destroy(): void {
    this._img.destroy();
    this._glow.destroy();
  }
}
