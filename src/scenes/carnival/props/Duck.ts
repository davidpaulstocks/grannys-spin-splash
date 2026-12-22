/** The rubber duck: every touch of water is a squeak a step higher up a scale; the tenth turns it giant. */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { saveManager } from '../../../systems/SaveManager';
import { propUsed } from '../../../systems/funnelBreakthrough';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { segmentHitsCircle } from './propRules';
import { duckWidth, newDuck, squeak, squeakHz } from './duckRules';
import { DUCK } from './fixture.data';
import type { Rect } from './fixtureRules';
import { PROP_ART } from './propArt';
import type { PropHost } from './propHost.types';
import { playSqueak } from './propSounds';

const DEPTH = 21;
const POP_MS = 320;
const REACH_PX = 10;
const GIANT_PX = DUCK.smallPx * DUCK.giantMul;
/** The drawn duck's body bottom and its centre, px above the floor at the giant's size. */
const BOTTOM_UP = 0.88 * (GIANT_PX / 2);
const BODY_CENTRE_UP = BOTTOM_UP - 0.28 * (GIANT_PX / 2);

export class Duck {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _d = newDuck();
  private readonly _floor: number;
  private readonly _shelf: Phaser.GameObjects.Image;
  private _started = false;
  private _popMs = 0;
  private _best: number;

  constructor(
    private readonly _h: PropHost,
    private readonly _spot: Rect,
  ) {
    this._floor = _spot.y + _spot.hh;
    this._shelf = _h.scene.add
      .image(_spot.x, this._floor + 6, PROP_ART.shelf)
      .setScale(BAKED_SCALE * 0.5, BAKED_SCALE)
      .setDepth(DEPTH - 1)
      .setVisible(false);
    this._img = _h.scene.add
      .image(_spot.x, this._floor, PROP_ART.duck)
      .setDepth(DEPTH)
      .setVisible(false);
    this._img.setOrigin(0.5, 0.5);
    this._layout(1);
    this._best = saveManager.load().propBests?.duck ?? 0;
  }

  show(): void {
    this._img.setVisible(true);
    this._shelf.setVisible(true);
  }

  /** Puts it away while a boss has the stage. */
  hide(): void {
    this._img.setVisible(false);
    this._shelf.setVisible(false);
  }

  /** The picture's scale now (1 is the giant's own size). */
  private _factor(): number {
    return duckWidth(this._d) / GIANT_PX;
  }

  private _radius(): number {
    return duckWidth(this._d) * DUCK.hitShare * 0.5;
  }

  /** The body's centre: the picture's bottom edge stands on the floor. */
  private _centreY(): number {
    return this._floor - BODY_CENTRE_UP * this._factor();
  }

  /** Sizes and places the picture, squashed to `bounce` (1 is at rest). */
  private _layout(bounce: number): void {
    const f = this._factor();
    this._img.setScale(f * BAKED_SCALE, f * BAKED_SCALE * bounce);
    this._img.setPosition(this._spot.x, this._floor - BOTTOM_UP * f * bounce);
  }

  /** A bolt moved from (x0, y0) to (x1, y1): water touching the duck squeaks it. */
  bolt(x0: number, y0: number, x1: number, y1: number, now: number): void {
    if (!this._img.visible) return;
    const hit = segmentHitsCircle(
      x0,
      y0,
      x1,
      y1,
      this._spot.x,
      this._centreY(),
      this._radius() + REACH_PX,
    );
    if (!hit) return;
    this._press(squeak(this._d, now));
  }

  private _press(r: ReturnType<typeof squeak>): void {
    if (r.kind === 'none') return;
    const x = this._spot.x;
    const y = this._centreY();
    if (!this._started) {
      this._started = true;
      propUsed('duck');
    }
    this._popMs = POP_MS;
    if (r.kind === 'squeak') {
      playSqueak(squeakHz(r.semitones));
      this._h.fx.splash(x, y - 10, 5, 0.6, COLOUR.waterBlue);
    } else if (r.kind === 'honk') {
      playSqueak(squeakHz(r.semitones), 0.28);
      this._h.fx.splash(x, y, 8, 1, COLOUR.waterBlue);
    } else if (r.kind === 'giant') {
      playSqueak(squeakHz(19), 0.3);
      audioOrchestra.accent('full', 4);
      this._h.fx.ring(x, y, 3, COLOUR.sunnyGold);
      this._h.fx.confetti(x, y - 40, 24);
      this._h.fx.coinRain(DUCK.giantCoins);
      this._h.fx.kick(true);
      this._h.fx.float(x, y - duckWidth(this._d) * 0.6, 'GIANT DUCK!', '#FFC93C', true);
      this._h.pay(DUCK.giantPay, x, y);
    } else if (r.kind === 'shrink') {
      playSqueak(squeakHz(24), 0.2);
      this._h.fx.splash(x, y, 14, 1.4, COLOUR.waterBlue);
    }
    if (this._d.total > this._best) {
      this._best = this._d.total;
      const save = saveManager.load();
      saveManager.save({ ...save, propBests: { ...save.propBests, duck: this._best } });
    }
  }

  update(dtS: number): void {
    if (!this._img.visible) return;
    this._popMs = Math.max(0, this._popMs - dtS * 1000);
    const k = this._popMs / POP_MS;
    this._layout(1 - 0.22 * Math.sin(k * Math.PI));
  }

  /** The duck's state, for tests and the debug hook. */
  info(): { squeaks: number; giant: boolean; total: number; x: number; y: number; r: number } {
    return {
      squeaks: this._d.squeaks,
      giant: this._d.giant,
      total: this._d.total,
      x: this._spot.x,
      y: this._centreY(),
      r: this._radius(),
    };
  }

  destroy(): void {
    this._img.destroy();
    this._shelf.destroy();
  }
}
