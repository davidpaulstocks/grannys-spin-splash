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
import { BOSS_LIVE_ENTRY_ON } from '../bossentry/bossEntry.data';
import { bossDefIdFor } from '../bosses/placeBossRules';
import { shadowLayout, type ViewBox } from './waveLayout';
import { setPicture } from './wavePicture';
import { BOSS_APPROACH } from './waveThemes.data';

const SHADOW_DEPTH = 65;
/** While it only hangs over the last wave it stands behind the creatures (theirs is 10), never over them. */
const FORE_DEPTH = 5;
/** The looming shape is a hot, dark red: a shadow thrown by heat, not by the dark. */
const SHADOW_TINT = shade(COLOUR.danger, 0.42);
const LOOM_FROM = 0.55;
const FADE_MS = 450;

export class BossShadow {
  private _shadow: Phaser.GameObjects.Image | null = null;
  /** The shadow's scale at its full size. */
  private _full = 1;
  /** When the loom of `begin` is over (scene time, ms): the shadow fades only after it. */
  private _loomEnds = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _view: ViewBox,
    private readonly _placeId: string,
  ) {}

  /**
   * The round's last wave has begun where the boss lands straight over it: his shadow hangs faint
   * and small over the stage, a promise of what is coming (pictures only).
   */
  foreshadow(): void {
    if (this._shadow) return;
    const b = BOSS_APPROACH;
    const img = this._make().setDepth(FORE_DEPTH);
    this._scene.tweens.add({
      targets: img,
      alpha: b.foreAlpha,
      duration: b.foreMs,
      ease: 'Quad.easeOut',
    });
  }

  /** The stage heats up, the ground rumbles, the band swells, the shadow looms (from where it hangs, if it already does). */
  begin(): void {
    const sc = this._scene;
    const b = BOSS_APPROACH;
    // Gold with the live entrance (`bossentry/`): the boss coming is a party, not a warning.
    const gold = BOSS_LIVE_ENTRY_ON;
    heatUp(sc, {
      peak: b.heat,
      riseMs: b.loomMs,
      holdMs: b.heatHoldMs,
      fallMs: 700,
      rumble: true,
      gold,
    });
    audioOrchestra.onFrenzyNear();
    const img = this._shadow ?? this._make();
    sc.tweens.killTweensOf(img);
    img.setDepth(SHADOW_DEPTH);
    sc.tweens.add({
      targets: img,
      alpha: b.shadowAlpha,
      scale: this._full,
      duration: b.loomMs,
      ease: 'Quad.easeIn',
    });
    sc.cameras.main.shake(b.rumbleMs, b.rumble);
    this._loomEnds = sc.time.now + b.loomMs;
  }

  /** The dark shape, small and unseen, where it looms. */
  private _make(): Phaser.GameObjects.Image {
    const sc = this._scene;
    const b = BOSS_APPROACH;
    const at = shadowLayout(this._view, b.shadowPx, b.shadowUpPx);
    const img = sc.add.image(at.x, at.y, ART.droplet).setDepth(SHADOW_DEPTH).setAlpha(0);
    setPicture(sc, img, bossDefIdFor(this._placeId), b.shadowPx);
    this._full = img.scale;
    img.setTintFill(SHADOW_TINT).setScale(this._full * LOOM_FROM);
    this._shadow = img;
    return img;
  }

  /** The boss is here (or the scene is over): the shadow goes (the heat falls away by itself). */
  end(now = false): void {
    const o = this._shadow;
    this._shadow = null;
    if (!o) return;
    const wait = Math.max(0, Math.min(BOSS_APPROACH.loomMs, this._loomEnds - this._scene.time.now));
    // The loom plays out first (the boss lands the frame after it begins); a faint one simply fades.
    if (now || wait <= 0) this._scene.tweens.killTweensOf(o);
    if (now) o.destroy();
    else
      this._scene.tweens.add({
        targets: o,
        alpha: 0,
        delay: wait,
        duration: FADE_MS,
        onComplete: () => o.destroy(),
      });
  }
}
