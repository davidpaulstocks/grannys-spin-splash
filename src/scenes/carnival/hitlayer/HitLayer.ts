/**
 * What every heart loss shows on top of the blow's own feel: a red vignette over the whole picture and a
 * picture of WHAT hit her (the creature or thing, in a red ring) that rises from her hands with a "-1".
 * A hit from nothing nameable wears a danger badge, so a heart is never lost without a reason on screen.
 * Pooled pictures, no per-frame drawing; a smaller vignette and picture on a slow phone.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import type { JeopardyHost } from '../jeopardy/jeopardyHost';
import { ICON, VIGNETTE } from './hitLayer.data';
import { scaleFor, shareFor, type HitInfo } from './hitSources';

const DANGER = 0xe5383b;
const GLOW_TEX_PX = 240;

export class HitLayer {
  private readonly _vignette: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _icon: Phaser.GameObjects.Image;
  private readonly _bang: Phaser.GameObjects.Text;
  private readonly _minus: Phaser.GameObjects.Text;
  private _ms = Infinity;
  private _share = 1;
  private _at = { x: 0, y: 0 };
  /** The last hit shown (the debug read-out). */
  last: { source: string; scale: string; icon: string } | null = null;

  constructor(private readonly _h: JeopardyHost) {
    const s = _h.scene;
    this._vignette = s.add
      .image(view.centreX, view.centreY, ART.vignette)
      .setDepth(VIGNETTE.depth)
      .setTint(DANGER)
      .setVisible(false);
    this._ring = s.add
      .image(0, 0, ART.glow)
      .setDepth(ICON.depth - 0.1)
      .setTint(DANGER)
      .setVisible(false);
    this._icon = s.add.image(0, 0, ART.white).setDepth(ICON.depth).setVisible(false);
    this._bang = s.add
      .text(0, 0, '!', textStyle('displayXL', '#FFF6C8', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(ICON.depth + 0.1)
      .setVisible(false);
    this._minus = s.add
      .text(0, 0, '-1', textStyle('displayXL', '#FF5A5A', '#1F2138'))
      .setOrigin(0, 0.5)
      .setDepth(ICON.depth + 0.1)
      .setVisible(false);
  }

  /** A heart was lost at `at` to `info`'s source. */
  hit(info: HitInfo | null, at: { x: number; y: number }, ko: boolean): void {
    const source = info?.source ?? 'unknown';
    const scale = scaleFor(source);
    this._share = shareFor(scale) * (ko ? 1.15 : 1);
    this._at = { x: at.x, y: at.y - 40 };
    this._ms = 0;
    const s = this._h.scene;
    const face = this._h.boss()?.target.image.texture;
    const icon = info?.icon ?? (source === 'boss' && face ? { key: face.key } : undefined);
    const key = icon?.key;
    const have = !!key && s.textures.exists(key);
    if (have && key) this._icon.setTexture(key, icon?.frame);
    this._icon.setData('have', have).setVisible(have);
    this._bang.setVisible(!have);
    this.last = { source, scale, icon: have && key ? key : 'danger' };
  }

  update(dtMs: number): void {
    if (this._ms === Infinity) return;
    this._ms += dtMs;
    const rise = this._ms / ICON.riseMs;
    if (rise >= 1) return this.cancel();
    const v = this._ms / VIGNETTE.ms;
    const peak = (LOW_POWER ? VIGNETTE.lowAlpha : VIGNETTE.alpha) * this._share;
    this._vignette
      .setVisible(v < 1)
      .setPosition(view.centreX, view.centreY)
      .setDisplaySize(view.width * 1.6, view.height * 2)
      .setAlpha(v < 1 ? peak * (1 - v) * (1 - v) : 0);
    const out = 1 - Math.pow(1 - rise, 3);
    const px = (LOW_POWER ? ICON.lowPx : ICON.px) * this._share;
    const pop =
      rise < 0.12 ? 0.5 + (rise / 0.12) * 0.7 : 1.2 - 0.2 * Math.min(1, (rise - 0.12) * 4);
    const x = this._at.x;
    const y = this._at.y - ICON.risePx * out;
    const a = rise < 0.7 ? 1 : 1 - (rise - 0.7) / 0.3;
    this._ring
      .setVisible(true)
      .setPosition(x, y)
      .setAlpha(ICON.ringAlpha * a)
      .setScale((BAKED_SCALE * px * 1.5 * pop) / GLOW_TEX_PX);
    if (this._icon.visible) {
      const w = Math.max(1, this._icon.frame.realWidth);
      this._icon
        .setPosition(x, y)
        .setAlpha(a)
        .setScale((BAKED_SCALE * px * pop) / w);
    } else this._bang.setPosition(x, y).setAlpha(a).setScale(pop);
    this._minus
      .setVisible(true)
      .setPosition(x + px * 0.5, y - px * 0.2)
      .setAlpha(a)
      .setScale(pop);
  }

  /** Everything is put away (a knock-out card, the villain beaten). */
  cancel(): void {
    this._ms = Infinity;
    for (const o of [this._vignette, this._ring, this._icon, this._bang, this._minus])
      o.setVisible(false);
  }

  destroy(): void {
    for (const o of [this._vignette, this._ring, this._icon, this._bang, this._minus]) o.destroy();
  }
}
