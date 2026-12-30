/**
 * The pull power meter: a chunky vertical gauge beside the launcher, shown only while the sling is pulled.
 * It fills as the pull deepens (the same depth the landing mark is drawn at: `depthFor(power)` from
 * DepthFire), has a tick and pips for each of the three creature rows, a gold handle at the current
 * level, a mint band where the nearest live creature stands, and a gold flash and glow at a full pull.
 * Gauge = how hard; the landing mark = where. Every picture is baked and pooled.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { setDebugHook } from '../../../utils/debugHook';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { DepthFire } from '../depthfire/DepthFire';
import { depthFor } from '../depthfire/depthFireRules';
import { isReady } from '../rig/slingFeelRules';
import { bakeMeter, meterHeight, meterKeys, TICK_HALF } from './meterArt';
import {
  barX,
  fillShare,
  flashAt,
  levelStep,
  meterFade,
  readyBeatAt,
  rowTicks,
  sideAway,
  sweetSpot,
} from './meterRules';
import { METER } from './powermeter.data';
import { ChargeRing } from '../superbomb/ChargeRing';
import { marksLean } from '../hitfeel/throw/throwRules';
import { superCharge } from '../superbomb/superState';
import { HeatBridge } from '../meterheat/HeatBridge';
import { meterHeatOn } from '../meterheat/heatRules';

/** What the scene tells the meter about the field. */
export interface MeterField {
  muzzle(): { x: number; y: number };
  /** The screen's left and right edges and centre. */
  sides(): { left: number; right: number; centre: number };
  /** The creatures' lanes (top and bottom y). */
  lanes(): { top: number; bottom: number };
  /** The depths of the live creatures. */
  depths(): number[];
  depthOf(y: number): number;
}

export class PowerMeter {
  private readonly _keys = meterKeys();
  private readonly _h = meterHeight();
  private readonly _well = this._h - 2 * (METER.inkPx + METER.rimPx);
  private readonly _halo: Phaser.GameObjects.Image;
  private readonly _flash: Phaser.GameObjects.Image;
  private readonly _frame: Phaser.GameObjects.Image;
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _cap: Phaser.GameObjects.Image;
  private readonly _sweet: Phaser.GameObjects.Image;
  private readonly _ticks: Phaser.GameObjects.Image[];
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private readonly _level: Phaser.GameObjects.Image;
  private readonly _knob: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private readonly _all: Phaser.GameObjects.Image[];
  private readonly _heat: HeatBridge | null;
  private readonly _ring: ChargeRing;
  private _share = 0;
  private _shown = 0;
  private _last = 0;
  private _dt = 0;
  private _readySince = -1;
  private _anchorX: number | null = null;
  private _side: -1 | 1 = 1;
  private _foot = 0;
  private _target = 0;
  private _state = {
    x: 0,
    bottom: 0,
    level: 0,
    sweet: null as null | { u: number; lit: boolean },
    ready: false,
  };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _live: DepthFire,
    private readonly _field: MeterField,
  ) {
    bakeMeter(_scene);
    this._ring = new ChargeRing(_scene, METER.depth + 6);
    this._heat = meterHeatOn() ? new HeatBridge(_scene, METER.depth) : null;
    const k = this._keys;
    const add = (key: string, d: number): Phaser.GameObjects.Image =>
      _scene.add
        .image(0, 0, key)
        .setScale(BAKED_SCALE)
        .setDepth(METER.depth + d)
        .setVisible(false);
    this._halo = add(k.halo, -3).setBlendMode(Phaser.BlendModes.ADD).setTint(COLOUR.sunnyGold);
    this._flash = add(k.flash, 5).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfff1b0);
    this._frame = add(k.frame, 0);
    this._fill = add(k.fill, 1).setOrigin(0.5, 1);
    this._cap = add(k.foot, 1);
    this._sweet = add(k.sweet, 2);
    this._ticks = [0, 1, 2].map(() => add(k.tick, 3));
    for (let i = 0; i < 6; i++) this._pips.push(add(k.pip, 3));
    this._level = add(k.tick, 4).setTint(COLOUR.sunnyGold);
    this._knob = add(k.knob, 5);
    this._arrow = add(k.arrow, 4);
    this._all = [
      this._halo,
      this._flash,
      this._frame,
      this._fill,
      this._cap,
      this._sweet,
      ...this._ticks,
      ...this._pips,
      this._level,
      this._knob,
      this._arrow,
    ];
    setDebugHook('__powerMeterDebug', () => ({
      ...this._state,
      share: this._share,
      shown: this._shown,
      side: this._side,
      h: this._h,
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
    this._dt = dt;
    const pulling = this._anchorX !== null;
    if (pulling && this._share <= 0) {
      this._side = sideAway(this._anchorX ?? 0, this._field.sides().centre);
      this._foot = this._field.muzzle().y;
    }
    this._target = pulling ? fillShare(depthFor(this._live._power)) : 0;
    this._anchorX = null;
    // A full pull held fills the charge ring; it is only ever fed from here.
    superCharge.feed(pulling && isReady(this._live._power), dt);
    this._share = meterFade(this._share, pulling, dt);
    this._shown = levelStep(this._shown, this._target, dt);
    if (this._share <= 0 || marksLean()) return this._hide();
    const ready = pulling && isReady(this._live._power);
    if (ready && this._readySince < 0) this._readySince = now;
    if (!ready) this._readySince = -1;
    this._draw(now, pulling, ready);
  }

  private _draw(now: number, pulling: boolean, ready: boolean): void {
    const f = this._field;
    const s = f.sides();
    const lane = f.lanes();
    const ticks = rowTicks(lane.top, lane.bottom, f.depthOf);
    const heat = this._heat?.look(this._shown, ticks, ready, now);
    const x = barX(f.muzzle().x, this._side, s.left, s.right) + (heat?.shake ?? 0);
    const bottom = this._foot - METER.liftPx;
    const wall = METER.inkPx + METER.rimPx;
    const foot = bottom - wall;
    const at = (u: number): number => foot - u * this._well;
    const level = this._shown;
    const a = this._share * METER.alpha;
    const beat = ready && !LOW_POWER ? readyBeatAt(now) : 1;
    const inward = -this._side;
    const place = (img: Phaser.GameObjects.Image, px: number, py: number, alpha = a): void => {
      img.setVisible(true).setPosition(px, py).setAlpha(alpha);
    };
    place(this._frame, x, bottom - this._h / 2);
    // The liquid: a round foot, and a body stretched from it to the level.
    const fp = METER.footPx;
    const lifted = level * this._well;
    this._cap
      .setVisible(level > 0.004)
      .setPosition(x, foot - fp / 2)
      .setAlpha(a);
    this._cap.setScale(BAKED_SCALE, BAKED_SCALE * Math.min(1, lifted / fp));
    const body = Math.max(0, lifted - fp);
    this._fill
      .setVisible(body > 0.5)
      .setPosition(x, foot - fp)
      .setAlpha(a);
    this._fill.setScale(BAKED_SCALE * (ready ? beat : 1), body / this._fill.frame.realHeight);
    if (heat) {
      this._fill.setTint(heat.colour);
      this._cap.setTint(heat.colour);
      this._heat?.step(
        {
          now,
          dtMs: this._dt,
          x,
          footY: foot - fp,
          topY: foot - lifted,
          stage: heat.stage,
          room: 10,
          alpha: a,
        },
        level,
        pulling,
      );
    }
    // The row ticks, each with 1, 2 or 3 pips on the outer side.
    let pip = 0;
    ticks.forEach((u, i) => {
      place(this._ticks[i] as Phaser.GameObjects.Image, x, at(u));
      const from = i === 0 ? 0 : (ticks[i - 1] as number);
      const mid = at((from + u) / 2);
      const step = METER.pipPx * 2 + METER.pipGapPx;
      for (let j = 0; j <= i; j++) {
        const py = mid + (j - i / 2) * step;
        place(
          this._pips[pip++] as Phaser.GameObjects.Image,
          x - inward * (METER.widthPx / 2 + 24),
          py,
          a * 0.95,
        );
      }
    });
    while (pip < this._pips.length)
      (this._pips[pip++] as Phaser.GameObjects.Image).setVisible(false);
    // The sweet spot: where the nearest live creature stands.
    const sweet = sweetSpot(f.depths(), level);
    const lit = !!sweet && sweet.lit && pulling;
    if (sweet) {
      place(this._sweet, x, at(sweet.u), a * (lit ? 1 : 0.6));
      this._sweet.setScale(BAKED_SCALE * (lit ? 1.1 : 1), BAKED_SCALE * (lit ? 1.25 : 1));
      // The arrow points in from the inner side; once the level is on it, the knob turns mint instead.
      this._arrow
        .setVisible(!lit)
        .setPosition(x + inward * (METER.widthPx / 2 + 20), at(sweet.u))
        .setAlpha(a);
      this._arrow.setFlipX(inward < 0);
    } else {
      this._sweet.setVisible(false);
      this._arrow.setVisible(false);
    }
    // The handle at the current level.
    // The handle stays inside the bar's top and no wider than the bar itself, so a full pull never overhangs it.
    const handleY = Math.max(at(1) + TICK_HALF.h * 1.15, at(level));
    place(this._level, x, handleY, a);
    this._level.setScale(
      BAKED_SCALE * ((METER.widthPx + 8) / (TICK_HALF.w * 2)),
      BAKED_SCALE * 1.15,
    );
    place(this._knob, x + inward * (METER.widthPx / 2 + TICK_HALF.h + 22), at(level), a);
    this._knob.setScale(BAKED_SCALE * (ready ? beat : 1));
    this._ring.show(this._knob.x, this._knob.y, superCharge.share, superCharge.charged, now, a);
    if (lit) this._knob.setTint(COLOUR.mintGreen);
    else this._knob.clearTint();
    // A full pull: the glow, and a short flash as it fills.
    const glow = ready
      ? METER.haloAlpha * (0.75 + 0.25 * Math.sin(now / 90)) * (superCharge.charged ? 1.3 : 1)
      : 0;
    if (heat) this._halo.setTint(heat.colour);
    this._halo
      .setVisible(glow > 0)
      .setPosition(x, bottom - this._h / 2)
      .setAlpha(glow * this._share);
    const fl = ready && this._readySince >= 0 && !LOW_POWER ? flashAt(now - this._readySince) : 0;
    this._flash
      .setVisible(fl > 0)
      .setPosition(x, bottom - this._h / 2)
      .setAlpha(fl * this._share);
    this._state = { x, bottom, level, sweet, ready };
  }

  private _hide(): void {
    for (const i of this._all) i.setVisible(false);
    this._heat?.hide();
    this._ring.hide();
    this._readySince = -1;
    this._shown = 0;
  }

  destroy(): void {
    this._heat?.destroy();
    this._ring.destroy();
    for (const i of this._all) i.destroy();
  }
}
