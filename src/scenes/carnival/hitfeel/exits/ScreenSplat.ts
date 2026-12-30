/** The creature that hits the glass: the still taken from its 3D model (its painting where it has none) flies at the eye, flattens, slides down with a squeak and drops off; a wet smear is wiped after it. One picture and one smear, on the glass, over the play. */

import type Phaser from 'phaser';

import { view } from '../../../../utils/view';
import type { Bounds } from '../../behaviours';
import { ART } from '../../carnivalArt';
import { FX_ART } from '../fxArt.data';
import { fxReady } from '../fxLoad';
import { squeak } from './exitSound';
import { GLASS_HIT_MS, glassLook, glassWide } from './glassRules';
import { GLASS } from './reactions.data';

const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

export interface GlassFrom {
  readonly key: string;
  /** The part of it to show (a still taken from its model); the whole picture without. */
  readonly frame?: string;
  readonly flip: boolean;
  readonly x: number;
  readonly y: number;
  /** Its size on the stage, px. */
  readonly size: number;
  readonly tint: number;
  /** Released in this long, ms (what is left of its hold). */
  readonly waitMs: number;
}

export class ScreenSplat {
  private readonly _body: Phaser.GameObjects.Image;
  private readonly _smear: Phaser.GameObjects.Image;
  private _from: GlassFrom | null = null;
  private _ms = 0;
  private _x = 0;
  private _y = 0;
  private _wide = 0;
  private _tilt = 0;
  private _clear = 1;
  private _landed = false;
  /** Splats so far, and when the last one began (real ms). */
  count = 0;
  lastAt = -Infinity;

  constructor(private readonly _scene: Phaser.Scene) {
    this._smear = _scene.add.image(0, 0, ART.droplet).setDepth(GLASS.depth).setVisible(false);
    this._body = _scene.add.image(0, 0, ART.droplet).setDepth(GLASS.depth).setVisible(false);
  }

  get busy(): boolean {
    return this._from !== null;
  }

  /** Sends it at the glass over a play area of `area`. */
  start(from: GlassFrom, area: Bounds, now: number): void {
    this._from = from;
    this._ms = -from.waitMs;
    this._landed = false;
    this._clear = 1;
    this.lastAt = now;
    this.count++;
    this._wide = glassWide(view.width, view.height);
    const side = this._wide * GLASS.sideClear;
    this._x = Math.max(view.left + side, Math.min(view.right - side, from.x));
    this._y = mix(area.top, area.bottom, GLASS.downAt);
    this._tilt = (Math.random() - 0.5) * 2 * GLASS.tilt;
    this._body.setTexture(from.key, from.frame).setFlipX(from.flip).setAlpha(1).setVisible(false);
    // Cut to its own whole frame: the stage swaps an uncut picture of a creature for a portrait it bakes from
    // the model when first asked, which would change the creature half way down the glass.
    this._body.setCrop(0, 0, this._body.width, this._body.height);
    const art = FX_ART.splat;
    if (fxReady(this._scene, art)) this._smear.setTexture(art.key, 2);
    else this._smear.setTexture(ART.droplet);
    this._smear
      .setTint(from.tint)
      .setRotation(Math.random() * Math.PI * 2)
      .setVisible(false);
  }

  /** `dtMs` real ms on; a boss winding up (`danger`) has the glass cleared at once. */
  update(dtMs: number, danger: boolean): void {
    const f = this._from;
    if (!f) return;
    this._ms += dtMs;
    if (this._ms < 0) return;
    if (danger) this._clear = Math.max(0, this._clear - dtMs / GLASS.clearMs);
    const o = this._clear > 0 ? glassLook(this._ms) : null;
    if (!o) return this.stop();
    if (this._ms >= GLASS_HIT_MS && !this._landed) {
      this._landed = true;
      squeak(this._x, (GLASS.flatMs + GLASS.slideMs) / 1000);
    }
    const wide = mix(f.size, this._wide, o.come);
    const fit = wide / Math.max(1, this._body.width, this._body.height);
    const y = mix(f.y, this._y, o.come) + o.down * this._wide;
    this._body
      .setPosition(mix(f.x, this._x, o.come), y)
      .setScale(fit * o.sx, fit * o.sy)
      .setRotation(mix(this._tilt * 6, this._tilt, o.come))
      .setAlpha(o.alpha * this._clear)
      .setVisible(o.alpha > 0);
    const s = (this._wide * GLASS.smearWide) / Math.max(1, this._smear.width);
    this._smear
      .setPosition(this._x, this._y + o.drawn * this._wide * GLASS.slide * 0.5)
      .setScale(s)
      .setAlpha(o.smear * this._clear)
      .setVisible(o.smear > 0);
  }

  /** The glass is clean. */
  stop(): void {
    this._from = null;
    this._body.setVisible(false);
    this._smear.setVisible(false);
  }

  destroy(): void {
    this._from = null;
    this._body.destroy();
    this._smear.destroy();
  }
}
