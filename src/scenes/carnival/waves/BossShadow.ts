/**
 * The calm before the boss: the stage goes dark, the ground rumbles and the boss's shadow looms
 * up out of the dark. It ends the moment the boss arrives. Pictures only, no words.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { bossDefIdFor } from '../bosses/placeBossRules';
import { shadowLayout, type ViewBox } from './waveLayout';
import { setPicture } from './wavePicture';
import { BOSS_APPROACH } from './waveThemes.data';

const DIM_DEPTH = 64;
const SHADOW_DEPTH = 65;
const LOOM_FROM = 0.55;
const FADE_MS = 450;

export class BossShadow {
  private _dim: Phaser.GameObjects.Image | null = null;
  private _shadow: Phaser.GameObjects.Image | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _view: ViewBox,
    private readonly _placeId: string,
  ) {}

  /** The dark comes down, the ground rumbles, the shadow looms. */
  begin(): void {
    this.end(true);
    const sc = this._scene;
    const b = BOSS_APPROACH;
    this._dim = sc.add
      .image(COVER_LEFT + COVER_WIDTH / 2, COVER_TOP + COVER_HEIGHT / 2, ART.dim)
      .setDisplaySize(COVER_WIDTH, COVER_HEIGHT)
      .setDepth(DIM_DEPTH)
      .setAlpha(0);
    sc.tweens.add({ targets: this._dim, alpha: b.dimAlpha, duration: b.dimMs });
    const at = shadowLayout(this._view, b.shadowPx, b.shadowUpPx);
    const img = sc.add.image(at.x, at.y, ART.droplet).setDepth(SHADOW_DEPTH).setAlpha(0);
    setPicture(sc, img, bossDefIdFor(this._placeId), b.shadowPx);
    const full = img.scale;
    img.setTintFill(COLOUR.ink).setScale(full * LOOM_FROM);
    this._shadow = img;
    sc.tweens.add({
      targets: img,
      alpha: b.shadowAlpha,
      scale: full,
      duration: b.calmMs,
      ease: 'Quad.easeIn',
    });
    sc.cameras.main.shake(b.rumbleMs, b.rumble);
  }

  /** The boss is here (or the scene is over): the dark and the shadow go. */
  end(now = false): void {
    for (const o of [this._dim, this._shadow]) {
      if (!o) continue;
      if (now) o.destroy();
      else
        this._scene.tweens.add({
          targets: o,
          alpha: 0,
          duration: FADE_MS,
          onComplete: () => o.destroy(),
        });
    }
    this._dim = null;
    this._shadow = null;
  }
}
