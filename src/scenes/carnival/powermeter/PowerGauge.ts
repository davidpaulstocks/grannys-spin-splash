/**
 * The classic pull power gauge: one chunky segmented bar beside the launcher that fills green, yellow,
 * orange, red as the pull deepens, with a bold bolt at its end that swells, glows and shakes as power
 * rises, and a clear MAX at a full pull (flash, pulse, a ring of sparks, the word). Where the water will
 * land is the landing mark's job, so the bar carries no marks. Every picture is baked and pooled; the
 * fill is one image cropped to the lit segments.
 */

import Phaser from 'phaser';

import { LOW_POWER, RENDER_SCALE } from '../../../config';
import { setDebugHook } from '../../../utils/debugHook';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { textStyle } from '../../../utils/typography';
import type { DepthFire } from '../depthfire/DepthFire';
import { depthFor } from '../depthfire/depthFireRules';
import { isReady } from '../rig/slingFeelRules';
import { ChargeRing } from '../superbomb/ChargeRing';
import { marksLean } from '../hitfeel/throw/throwRules';
import { superCharge } from '../superbomb/superState';
import { HeatBridge } from '../meterheat/HeatBridge';
import { meterHeatOn } from '../meterheat/heatRules';
import { GAUGE } from './gauge.data';
import { bakeGauge } from './gaugeArt';
import {
  boltScale,
  boltShake,
  gaugeX,
  gaugeY,
  isMax,
  litSegments,
  litWidthPx,
  maxBeatAt,
  maxFlashAt,
  segmentColour,
  sparkAt,
} from './gaugeRules';
import { fillShare, levelStep, meterFade, rowTicks, sideAway } from './meterRules';
import type { MeterField } from './PowerMeter';

export class PowerGauge {
  private readonly _track: Phaser.GameObjects.Image;
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _bolt: Phaser.GameObjects.Image;
  private readonly _zap: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _flash: Phaser.GameObjects.Image;
  private readonly _word: Phaser.GameObjects.Text;
  private readonly _sparks: Phaser.GameObjects.Image[] = [];
  private readonly _all: Phaser.GameObjects.GameObject[];
  private readonly _heat: HeatBridge | null;
  private readonly _ring: ChargeRing;
  private _share = 0;
  private _shown = 0;
  private _last = 0;
  private _anchorX: number | null = null;
  private _side: -1 | 1 = 1;
  private _foot = 0;
  private _maxSince = -1;
  private _state = { x: 0, y: 0, lit: 0, max: false };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _live: DepthFire,
    private readonly _field: MeterField,
  ) {
    bakeGauge(_scene);
    const k = GAUGE.keys;
    this._ring = new ChargeRing(_scene, GAUGE.depth + 6);
    this._heat = meterHeatOn() ? new HeatBridge(_scene, GAUGE.depth, false) : null;
    const add = (key: string, d: number): Phaser.GameObjects.Image =>
      _scene.add
        .image(0, 0, key)
        .setScale(BAKED_SCALE)
        .setDepth(GAUGE.depth + d)
        .setVisible(false);
    this._glow = add(k.glow, -3).setBlendMode(Phaser.BlendModes.ADD).setTint(COLOUR.sunnyGold);
    this._flash = add(k.glow, 5).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfff1b0);
    this._track = add(k.track, 0);
    this._fill = add(k.fill, 1).setOrigin(0, 0.5);
    this._bolt = add(k.bolt, 4);
    this._zap = add(k.zap, 5);
    this._word = _scene.add
      .text(0, 0, 'MAX', textStyle('buttonM', '#ffffff', '#1f2138'))
      .setOrigin(0.5)
      .setDepth(GAUGE.depth + 5)
      .setVisible(false);
    if (!LOW_POWER) {
      for (let i = 0; i < GAUGE.burstSparks; i++) this._sparks.push(add(k.spark, 6));
    }
    this._all = [
      this._glow,
      this._flash,
      this._track,
      this._fill,
      this._bolt,
      this._zap,
      this._word,
      ...this._sparks,
    ];
    setDebugHook('__powerMeterDebug', () => ({
      ...this._state,
      share: this._share,
      shown: this._shown,
      side: this._side,
      edges: this._field.sides(),
    }));
  }

  /** The preview line calls this each frame the sling is pulled: the press where the finger went down. */
  pulling(anchorX: number): void {
    this._anchorX = anchorX;
  }

  /** One frame (after the throw plans): shows, follows the pull, or fades. */
  update(): void {
    const now = this._scene.time.now;
    const dt = Math.min(100, now - this._last);
    this._last = now;
    const pulling = this._anchorX !== null;
    if (pulling && this._share <= 0) {
      this._side = sideAway(this._anchorX ?? 0, this._field.sides().centre);
      this._foot = this._field.muzzle().y;
    }
    const target = pulling ? fillShare(depthFor(this._live._power)) : 0;
    this._anchorX = null;
    const ready = pulling && isReady(this._live._power);
    // A full pull held fills the charge ring; it is only ever fed from here.
    superCharge.feed(ready, dt);
    this._share = meterFade(this._share, pulling, dt);
    this._shown = levelStep(this._shown, target, dt);
    if (this._share <= 0 || marksLean()) return this._hide();
    const max = pulling && isMax(this._shown, ready);
    if (max && this._maxSince < 0) this._maxSince = now;
    if (!max) this._maxSince = -1;
    this._draw(now, dt, pulling, ready, max);
  }

  private _draw(now: number, dt: number, pulling: boolean, ready: boolean, max: boolean): void {
    const f = this._field;
    const s = f.sides();
    const lane = f.lanes();
    const level = this._shown;
    const lit = litSegments(level);
    const a = this._share;
    const heat = this._heat?.look(level, rowTicks(lane.top, lane.bottom, f.depthOf), ready, now);
    const half = GAUGE.lengthPx / 2;
    const bolt = GAUGE.boltPx;
    // The bar and its bolt stand as one group centred on `gx`.
    const gx = gaugeX(s.centre, this._side, s.left, s.right, view.portrait);
    const cx = gx - bolt - 3;
    const cy = gaugeY(this._foot, view.portrait, view.bottom);
    const bx = cx + half + bolt + (heat?.shake ?? 0) + boltShake(level, now, LOW_POWER);
    const beat = max && !LOW_POWER ? maxBeatAt(now) : 1;
    this._track.setVisible(true).setPosition(cx, cy).setAlpha(a);
    const w = litWidthPx(lit);
    this._fill
      .setVisible(lit > 0)
      .setPosition(cx - half - 2, cy)
      .setAlpha(a)
      .setCrop(0, 0, (w + 2) * RENDER_SCALE, this._fill.frame.realHeight);
    // The bolt: the colour of the segment the bar has reached, swelling as it fills.
    const tint = max ? (heat?.colour ?? COLOUR.sunnyGold) : segmentColour(Math.max(0, lit - 1));
    this._bolt
      .setVisible(true)
      .setPosition(bx, cy)
      .setAlpha(a)
      .setTint(lit > 0 ? tint : 0x8a8fb5)
      .setScale(BAKED_SCALE * boltScale(level) * beat);
    this._zap
      .setVisible(true)
      .setPosition(bx, cy)
      .setAlpha(a)
      .setScale(BAKED_SCALE * boltScale(level) * beat * (lit > 0 ? 1 : 0.9));
    this._ring.show(bx, cy, superCharge.share, superCharge.charged, now, a);
    this._heat?.step(
      { now, dtMs: dt, x: cx, footY: cy, topY: cy, stage: heat?.stage ?? 0, room: 0, alpha: a },
      level,
      pulling,
    );
    // The glow grows with the pull; at MAX it blazes.
    const glow = max
      ? GAUGE.haloAlpha * (0.75 + 0.25 * Math.sin(now / 90))
      : GAUGE.haloAlpha * 0.45 * level * level;
    this._glow
      .setVisible(glow > 0.01)
      .setPosition(cx, cy)
      .setAlpha(glow * a)
      .setTint(lit > 0 ? tint : COLOUR.sunnyGold);
    const since = this._maxSince < 0 ? -1 : now - this._maxSince;
    const fl = since >= 0 && !LOW_POWER ? maxFlashAt(since) : 0;
    this._flash
      .setVisible(fl > 0)
      .setPosition(cx, cy)
      .setAlpha(fl * a);
    this._word
      .setVisible(max)
      .setPosition(cx, cy - GAUGE.thicknessPx / 2 - 22)
      .setAlpha(a)
      .setScale(beat);
    this._sparks.forEach((sp, i) => {
      const p = since >= 0 ? sparkAt(i, since) : null;
      if (!p || p.alpha <= 0) return void sp.setVisible(false);
      sp.setVisible(true)
        .setPosition(bx + p.dx, cy + p.dy)
        .setAlpha(p.alpha * a);
    });
    this._state = { x: cx, y: cy, lit, max };
  }

  private _hide(): void {
    for (const i of this._all) (i as Phaser.GameObjects.Image).setVisible(false);
    this._heat?.hide();
    this._ring.hide();
    this._maxSince = -1;
    this._shown = 0;
  }

  destroy(): void {
    this._heat?.destroy();
    this._ring.destroy();
    for (const i of this._all) i.destroy();
  }
}
