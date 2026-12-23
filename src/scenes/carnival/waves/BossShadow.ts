/**
 * The calm before the boss: the stage heats up (a warm pulse at its edges, never a dim: the owner
 * found the dark "feels like the end of a chapter"), the ground rumbles, the band swells and the
 * boss's shadow looms. It ends the moment the boss arrives. Pictures only, no words.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { COLOUR, shade } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import { heatUp } from '../bosses/BossHeat';
import { bossDefIdFor } from '../bosses/placeBossRules';
import { shadowLayout, type ViewBox } from './waveLayout';
import { setPicture } from './wavePicture';
import { BOSS_APPROACH } from './waveThemes.data';

const SHADOW_DEPTH = 65;
/** The looming shape is a hot, dark red: a shadow thrown by heat, not by the dark. */
const SHADOW_TINT = shade(COLOUR.danger, 0.42);
const LOOM_FROM = 0.55;
const FADE_MS = 450;

export class BossShadow {
  private _shadow: Phaser.GameObjects.Image | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _view: ViewBox,
    private readonly _placeId: string,
  ) {}

  /** The stage heats up, the ground rumbles, the band swells, the shadow looms. */
  begin(): void {
    this.end(true);
    const sc = this._scene;
    const b = BOSS_APPROACH;
    heatUp(sc, { peak: b.heat, riseMs: b.calmMs, holdMs: b.heatHoldMs, fallMs: 700, rumble: true });
    audioOrchestra.onFrenzyNear();
    const at = shadowLayout(this._view, b.shadowPx, b.shadowUpPx);
    const img = sc.add.image(at.x, at.y, ART.droplet).setDepth(SHADOW_DEPTH).setAlpha(0);
    setPicture(sc, img, bossDefIdFor(this._placeId), b.shadowPx);
    const full = img.scale;
    img.setTintFill(SHADOW_TINT).setScale(full * LOOM_FROM);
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

  /** The boss is here (or the scene is over): the shadow goes (the heat falls away by itself). */
  end(now = false): void {
    const o = this._shadow;
    this._shadow = null;
    if (!o) return;
    if (now) o.destroy();
    else
      this._scene.tweens.add({
        targets: o,
        alpha: 0,
        duration: FADE_MS,
        onComplete: () => o.destroy(),
      });
  }
}
