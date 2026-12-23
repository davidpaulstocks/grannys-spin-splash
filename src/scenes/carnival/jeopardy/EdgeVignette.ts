/**
 * The colour at the screen's edges: a red pulse when a heart is lost (strongest on the edge the hit
 * landed by), a slow red heartbeat at one heart, and a warm green glow when a heart comes back. It
 * is a soft frame round the screen plus one strip on the nearest edge; the middle of the screen is
 * never covered, no red is more opaque than the cap, and it sits under the HUD. The band's shape
 * (solid from the view's edge, then fading; a hit held a moment) is `edgeLook.ts`.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { FLASH } from './damageFeel.data';
import {
  capRed,
  edgePulse,
  frameAlpha,
  nearestEdge,
  stripAlpha,
  type EdgeName,
} from './damageFeelRules';
import { edgeBand, hitPulse, type EdgeBand } from './edgeLook';
import { FEEL_ART } from './feelArt';

const HIDE_UNDER = 0.004;

interface Pulse {
  ms: number;
  peak: number;
  fadeMs: number;
}

const idle = (): Pulse => ({ ms: Infinity, peak: 0, fadeMs: 1 });

export class EdgeVignette {
  /** Top, bottom, left, right, then the four corners. */
  private readonly _frame: Phaser.GameObjects.Image[];
  private readonly _stripV: Phaser.GameObjects.Image;
  private readonly _stripH: Phaser.GameObjects.Image;
  private _hit = idle();
  private _warm = idle();
  private _warmColour: number = FLASH.colour;
  private _edge: EdgeName = 'bottom';
  private _low = 0;
  private _laid = '';

  constructor(
    scene: Phaser.Scene,
    private readonly _lowPower: boolean,
  ) {
    const img = (key: string): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(FLASH.depth).setVisible(false);
    this._frame = [
      img(FEEL_ART.edgeV).setOrigin(0.5, 0),
      img(FEEL_ART.edgeV).setOrigin(0.5, 1).setFlipY(true),
      img(FEEL_ART.edgeH).setOrigin(0, 0.5),
      img(FEEL_ART.edgeH).setOrigin(1, 0.5).setFlipX(true),
      img(FEEL_ART.corner).setOrigin(0, 0),
      img(FEEL_ART.corner).setOrigin(1, 0).setFlipX(true),
      img(FEEL_ART.corner).setOrigin(0, 1).setFlipY(true),
      img(FEEL_ART.corner).setOrigin(1, 1).setFlipX(true).setFlipY(true),
    ];
    this._stripV = img(FEEL_ART.edgeV).setDepth(FLASH.depth + 1);
    this._stripH = img(FEEL_ART.edgeH).setDepth(FLASH.depth + 1);
  }

  /** A heart was lost to a hit at (x, y): the red rises to `peak` on the nearest edge and fades over `fadeMs`. */
  pulse(x: number, y: number, peak: number, fadeMs: number): void {
    this._edge = nearestEdge(x, y, view);
    this._hit = { ms: 0, peak: capRed(peak), fadeMs };
  }

  /** The low-health glow's alpha now (0 puts it away); the caller keeps it under its own cap. */
  setLow(alpha: number): void {
    this._low = capRed(alpha);
  }

  /** A warm glow of `colour` round the whole screen (a heart came back). */
  warm(peak: number, fadeMs: number, colour: number): void {
    this._warm = { ms: 0, peak: Math.min(FLASH.maxAlpha, peak), fadeMs };
    this._warmColour = colour;
  }

  /** The band for the view now: what shows, the overhang and the strip's whole length, px. */
  private _band(): EdgeBand {
    return edgeBand(Math.min(view.width, view.height), this._lowPower);
  }

  /** Places every piece for the view as it is (only when it has changed). */
  private _layout(): void {
    const key = `${view.left}|${view.top}|${view.width}|${view.height}`;
    if (key === this._laid) return;
    this._laid = key;
    const { overhang: o, length: band } = this._band();
    const l = view.left - o;
    const r = view.right + o;
    const top = view.top - o;
    const bot = view.bottom + o;
    const [fTop, fBot, fLeft, fRight, c0, c1, c2, c3] = this._frame;
    fTop?.setPosition(view.centreX, top).setDisplaySize(r - l - band * 2, band);
    fBot?.setPosition(view.centreX, bot).setDisplaySize(r - l - band * 2, band);
    fLeft?.setPosition(l, view.centreY).setDisplaySize(band, bot - top - band * 2);
    fRight?.setPosition(r, view.centreY).setDisplaySize(band, bot - top - band * 2);
    c0?.setPosition(l, top).setDisplaySize(band, band);
    c1?.setPosition(r, top).setDisplaySize(band, band);
    c2?.setPosition(l, bot).setDisplaySize(band, band);
    c3?.setPosition(r, bot).setDisplaySize(band, band);
  }

  /** Puts the one strip on the edge the hit was nearest. */
  private _placeStrip(alpha: number, colour: number): void {
    const v = this._edge === 'top' || this._edge === 'bottom';
    const s = v ? this._stripV : this._stripH;
    (v ? this._stripH : this._stripV).setVisible(false);
    if (alpha <= HIDE_UNDER) return void s.setVisible(false);
    const { overhang: o, length: band } = this._band();
    s.setVisible(true).setAlpha(alpha).setTint(colour);
    if (this._edge === 'top')
      s.setOrigin(0.5, 0)
        .setFlipY(false)
        .setPosition(view.centreX, view.top - o)
        .setDisplaySize(view.width + o * 2, band);
    else if (this._edge === 'bottom')
      s.setOrigin(0.5, 1)
        .setFlipY(true)
        .setPosition(view.centreX, view.bottom + o)
        .setDisplaySize(view.width + o * 2, band);
    else if (this._edge === 'left')
      s.setOrigin(0, 0.5)
        .setFlipX(false)
        .setPosition(view.left - o, view.centreY)
        .setDisplaySize(band, view.height + o * 2);
    else
      s.setOrigin(1, 0.5)
        .setFlipX(true)
        .setPosition(view.right + o, view.centreY)
        .setDisplaySize(band, view.height + o * 2);
  }

  /** One frame of real time, ms. */
  update(dtMs: number): void {
    this._hit.ms += dtMs;
    this._warm.ms += dtMs;
    const target = hitPulse(this._hit.ms, this._hit.peak, this._hit.fadeMs);
    const red = Math.max(frameAlpha(target), this._low);
    const warm = edgePulse(this._warm.ms, this._warm.peak, this._warm.fadeMs);
    // Red wins over the warm glow: a hit is the news that must be seen.
    const useWarm = warm > red && target <= HIDE_UNDER;
    const frame = useWarm ? warm : red;
    const colour = useWarm ? this._warmColour : FLASH.colour;
    const on = frame > HIDE_UNDER;
    if (on || target > HIDE_UNDER) this._layout();
    for (const f of this._frame) {
      f.setVisible(on);
      if (on) f.setAlpha(frame).setTint(colour);
    }
    this._placeStrip(useWarm ? 0 : stripAlpha(target, red), FLASH.colour);
  }

  /** The most opaque the red is anywhere now (frame and strip together), for the debug read-out. */
  get redNow(): number {
    const target = hitPulse(this._hit.ms, this._hit.peak, this._hit.fadeMs);
    const red = Math.max(frameAlpha(target), this._low);
    return 1 - (1 - red) * (1 - stripAlpha(target, red));
  }

  destroy(): void {
    for (const f of this._frame) f.destroy();
    this._stripV.destroy();
    this._stripH.destroy();
  }
}
