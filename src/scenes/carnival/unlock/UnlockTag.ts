/**
 * The ribbon (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md section 6): a rounded band in the tier's colour
 * with an ink rim, the tier's pips (a crown for the last tier) and the launcher's name, the one kind
 * of word the Carnival allows. It rides under the launcher held up at OPEN, travels to its dock
 * during the dive, rises into place at the catch, stays two seconds and fades. Gone at once when a
 * villain's warning begins or a heart is lost. Three pictures, the band baked per width step.
 */

import type Phaser from 'phaser';

import { COLOUR_HEX } from '../../../utils/colour';
import { BAKED_SCALE } from '../../../utils/bake';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { TAG } from './unlock.data';
import { bakeBand, bakePips, bandWidth, pipsWidth } from './unlockArt';
import { tagMaxWidth } from './unlockPlace';

interface Pt {
  readonly x: number;
  readonly y: number;
}

/** Ranks with a crown in place of pips. */
const CROWN_RANK = 8;
const STROKE_PX = 6;

type Phase = 'off' | 'ride' | 'travel' | 'docked';

export class UnlockTag {
  private readonly _band: Phaser.GameObjects.Image;
  private readonly _pips: Phaser.GameObjects.Image;
  private readonly _text: Phaser.GameObjects.Text;
  private _phase: Phase = 'off';
  private _t = 0;
  private _from: Pt = { x: 0, y: 0 };
  private _to: Pt = { x: 0, y: 0 };
  private _travelMs = 1;
  private _at: Pt = { x: 0, y: 0 };
  private _w: number = TAG.minPx;
  private _pipsW = 0;
  private _pop = false;

  constructor(private readonly _scene: Phaser.Scene) {
    this._band = _scene.add.image(0, 0, '__DEFAULT').setDepth(TAG.depth).setVisible(false);
    this._pips = _scene.add
      .image(0, 0, '__DEFAULT')
      .setDepth(TAG.depth + 0.1)
      .setVisible(false);
    this._text = _scene.add
      .text(0, 0, '', textStyle('menuBody', COLOUR_HEX.cloud, COLOUR_HEX.ink))
      .setOrigin(0, 0.5)
      .setDepth(TAG.depth + 0.1)
      .setVisible(false);
  }

  /** Shown (riding, travelling or docked). */
  get shown(): boolean {
    return this._phase !== 'off';
  }

  /** The ribbon's width now, px. */
  get width(): number {
    return this._w;
  }

  /** Makes the ribbon for launcher `name` of tier `rank` in `colour`, riding at `at` (its centre). */
  show(name: string, rank: number, colour: number, at: Pt): void {
    const crown = rank >= CROWN_RANK;
    this._pipsW = pipsWidth(rank + 1, crown);
    this._pips.setTexture(bakePips(this._scene, rank + 1, crown)).setScale(BAKED_SCALE);
    const max = tagMaxWidth(view);
    const room = max - TAG.sidePadPx * 2 - this._pipsW - TAG.pipGapPx;
    let size: number = view.portrait ? TAG.fontPx.portrait : TAG.fontPx.landscape;
    this._text.setText(name).setFontSize(size).setStroke(COLOUR_HEX.ink, STROKE_PX);
    while (this._text.width > room && size > TAG.minFontPx) this._text.setFontSize(--size);
    this._text.setScale(Math.min(1, room / Math.max(1, this._text.width)));
    const inner = this._pipsW + TAG.pipGapPx + this._text.displayWidth;
    this._w = bandWidth(Math.max(TAG.minPx, inner + TAG.sidePadPx * 2));
    this._band.setTexture(bakeBand(this._scene, this._w)).setScale(BAKED_SCALE).setTint(colour);
    this._phase = 'ride';
    this._place(at, 1);
  }

  /** While riding: under the launcher held up, its centre at `at`. */
  ride(at: Pt): void {
    if (this._phase === 'ride') this._place(at, 1);
  }

  /** Travels from where it is to `dock` (raised by the rise it will make) over `ms`. */
  travel(dock: Pt, ms: number): void {
    if (this._phase === 'off') return;
    this._phase = 'travel';
    this._t = 0;
    this._from = this._at;
    this._to = { x: dock.x, y: dock.y + TAG.risePx };
    this._travelMs = Math.max(1, ms);
  }

  /** At the catch: settles into `dock` with a small overshoot, stays, fades; a big moment's pips pop in. */
  dock(dock: Pt, big = false): void {
    if (this._phase === 'off') return;
    this._pop = big;
    this._phase = 'docked';
    this._t = 0;
    this._to = dock;
    this._from = { x: dock.x, y: dock.y + TAG.risePx };
  }

  /** Gone at once (a villain's warning, a heart lost). */
  hide(): void {
    this._phase = 'off';
    for (const o of [this._band, this._pips, this._text]) o.setVisible(false);
  }

  /** One frame of real time, ms. */
  update(dtMs: number): void {
    if (this._phase === 'travel') {
      this._t += dtMs;
      const k = Math.min(1, this._t / this._travelMs);
      const e = k * k * (3 - 2 * k);
      this._place(lerp(this._from, this._to, e), 1);
    } else if (this._phase === 'docked') {
      this._t += dtMs;
      const k = Math.min(1, this._t / TAG.riseMs);
      const back =
        1 + (TAG.overshoot + 1) * Math.pow(k - 1, 3) + TAG.overshoot * Math.pow(k - 1, 2);
      const fadeAt = TAG.riseMs + TAG.stayMs;
      const alpha = this._t < fadeAt ? 1 : 1 - (this._t - fadeAt) / TAG.fadeMs;
      if (alpha <= 0) return this.hide();
      this._place(lerp(this._from, this._to, back), alpha);
      const pop = this._pop ? 1 + (TAG.pipsPop - 1) * (1 - back) : 1;
      this._pips.setScale(BAKED_SCALE * Math.max(0, pop));
    }
  }

  private _place(at: Pt, alpha: number): void {
    this._at = at;
    const left = at.x - this._w / 2 + TAG.sidePadPx;
    this._band.setPosition(at.x, at.y).setAlpha(alpha).setVisible(true);
    this._pips
      .setPosition(left + this._pipsW / 2, at.y)
      .setAlpha(alpha)
      .setVisible(true);
    this._text
      .setPosition(left + this._pipsW + TAG.pipGapPx, at.y)
      .setAlpha(alpha)
      .setVisible(true);
  }

  destroy(): void {
    this._band.destroy();
    this._pips.destroy();
    this._text.destroy();
  }
}

function lerp(a: Pt, b: Pt, k: number): Pt {
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}
