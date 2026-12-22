/** The thing under the dust sheet: it breathes, shifts toward shots that land near it, shows a foot at 20 s, billows into a silhouette when hit and comes off at 36 s as the first singer. */

import type Phaser from 'phaser';

import { loopEvent } from '../../../systems/funnelBreakthrough';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { footOut, nudgeToward, shouldUnveil, silhouetteFor } from './sheetRules';
import { PROP_ART } from './propArt';
import { SHEET, PROP_DEPTH } from './sheet.data';
import type { StageProp } from './StageProp';

const PIC_BOX_PX = 160;
const DEPTH = PROP_DEPTH;
const UNVEIL_RISE_PX = 160;
const UNVEIL_MS = 450;

export class Sheet implements StageProp {
  readonly radius = SHEET.hitRadius;
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _foot: Phaser.GameObjects.Image;
  private readonly _sil: Phaser.GameObjects.Image;
  private _hits = 0;
  private _silMs = 0;
  private _billow = 0;
  private _nx = 0;
  private _ny = 0;
  private _unveiled = false;
  private _goneMs = 0;

  /** `onUnveil` is told where the sheet stood when it comes off. */
  constructor(
    private readonly _scene: Phaser.Scene,
    readonly x: number,
    readonly y: number,
    private readonly _onUnveil: (x: number, y: number) => void,
  ) {
    const s = BAKED_SCALE * (SHEET.sizePx / PIC_BOX_PX);
    this._foot = _scene.add
      .image(x + 30, y + 58, PROP_ART.foot)
      .setDepth(DEPTH - 1)
      .setScale(BAKED_SCALE)
      .setAlpha(0);
    this._img = _scene.add.image(x, y, PROP_ART.sheet).setDepth(DEPTH).setScale(s);
    this._sil = _scene.add
      .image(x, y, PROP_ART.silhouette(0))
      .setDepth(DEPTH + 1)
      .setScale(s * 0.8)
      .setAlpha(0);
  }

  get unveiled(): boolean {
    return this._unveiled;
  }

  /** A shot landed at (px, py): it billows and, if it hit the sheet itself, shows a silhouette. */
  hitAt(px: number, py: number): void {
    if (this._unveiled) return;
    if (this._hits === 0) loopEvent('sheet', 'start');
    this._billow = 1;
    const n = nudgeToward(px - this.x, py - this.y);
    this._nx += n.x * 0.4;
    this._ny += n.y * 0.4;
    this._sil.setTexture(PROP_ART.silhouette(silhouetteFor(this._hits++)));
    this._silMs = SHEET.silhouetteMs;
  }

  update(dtMs: number, nowMs: number): void {
    if (this._unveiled) {
      this._goneMs += dtMs;
      const k = Math.min(1, this._goneMs / UNVEIL_MS);
      this._img.setAlpha(1 - k).setY(this.y - k * UNVEIL_RISE_PX);
      if (k >= 1) this._img.setVisible(false);
      this._foot.setAlpha(0);
      this._sil.setAlpha(0);
      return;
    }
    const settle = Math.min(1, (SHEET.settlePerS * dtMs) / 1000);
    this._billow = Math.max(0, this._billow - settle * 0.5);
    this._nx -= this._nx * settle * 0.5;
    this._ny -= this._ny * settle * 0.5;
    this._silMs = Math.max(0, this._silMs - dtMs);
    const breath =
      1 + Math.sin((nowMs / 1000) * SHEET.breathPerS * Math.PI * 2) * SHEET.breathAmount;
    const s = BAKED_SCALE * (SHEET.sizePx / PIC_BOX_PX);
    this._img
      .setPosition(this.x + this._nx, this.y + this._ny)
      .setScale(
        s * (1 + this._billow * SHEET.billow * 0.5),
        s * breath * (1 - this._billow * SHEET.billow),
      );
    this._sil
      .setPosition(this.x + this._nx, this.y + this._ny)
      .setAlpha(this._silMs > 0 ? 0.62 * (this._silMs / SHEET.silhouetteMs + 0.3) : 0);
    this._foot.setAlpha(footOut(nowMs)).setPosition(this.x + 30, this.y + 58 - footOut(nowMs) * 6);
    if (shouldUnveil(nowMs, this._unveiled)) {
      this._unveiled = true;
      loopEvent('sheet', 'complete');
      this._img.setTint(COLOUR.cloud);
      this._onUnveil(this.x, this.y);
    }
  }

  destroy(): void {
    for (const o of [this._img, this._foot, this._sil]) o.destroy();
    void this._scene;
  }
}
