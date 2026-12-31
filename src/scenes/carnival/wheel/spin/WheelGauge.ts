/**
 * The game's power gauge on the wheel's screen: the same baked bar, bolt and MAX as beside the launcher
 * (`powermeter/gaugeArt.ts`, `gaugeRules.ts`), filled by the pull on the wheel's knob and by nothing
 * else. It comes with the knob, keeps the strength it was let go at for a moment, and is gone before the
 * wheel lands. It says how hard, never where.
 */

import Phaser from 'phaser';

import { LOW_POWER, RENDER_SCALE } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { textStyle } from '../../../../utils/typography';
import { GAUGE } from '../../powermeter/gauge.data';
import { bakeGauge } from '../../powermeter/gaugeArt';
import {
  boltScale,
  boltShake,
  litSegments,
  litWidthPx,
  maxBeatAt,
  maxFlashAt,
  segmentColour,
  sparkAt,
} from '../../powermeter/gaugeRules';
import type { RewardMode } from '../../reward/rewardRules';
import type { Screen } from '../upliftRules';
import { gaugeSide, gaugeSpot, maxPull } from './powerRules';
import { WHEEL_GAUGE } from './spin.data';

const HALF = GAUGE.lengthPx / 2;
const BOLT_X = HALF + GAUGE.boltPx;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export class WheelGauge {
  readonly root: Phaser.GameObjects.Container;
  private readonly _bar: Phaser.GameObjects.Container;
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _bolt: Phaser.GameObjects.Image;
  private readonly _zap: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _word: Phaser.GameObjects.Text;
  /** The MAX flash, its sparks and the bolt that leaps: none on the lite wheel or with reduced motion. */
  private readonly _flash: Phaser.GameObjects.Image | null = null;
  private readonly _leap: Phaser.GameObjects.Container | null = null;
  private readonly _sparks: Phaser.GameObjects.Image[] = [];
  private _from: number | null = null;
  private _maxAt: number | null = null;
  private _goneAt: number | null = null;
  private _level = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly _screen: Screen,
    private readonly _knob: { readonly x: number; readonly y: number },
    private readonly _hub: { readonly x: number; readonly y: number },
    private readonly _mode: RewardMode,
  ) {
    bakeGauge(scene);
    const k = GAUGE.keys;
    const img = (key: string, x = 0): Phaser.GameObjects.Image =>
      scene.add.image(x, 0, key).setScale(BAKED_SCALE);
    const add = Phaser.BlendModes.ADD;
    this.root = scene.add.container(0, 0);
    this._bar = scene.add.container(0, 0);
    this._glow = img(k.glow).setBlendMode(add).setVisible(false);
    this._fill = img(k.fill, -HALF - 2).setOrigin(0, 0.5);
    this._bolt = img(k.bolt, BOLT_X);
    this._zap = img(k.zap, BOLT_X);
    this._word = scene.add
      .text(0, -GAUGE.thicknessPx / 2 - 22, 'MAX', textStyle('buttonM', '#ffffff', '#1f2138'))
      .setOrigin(0.5)
      .setScale(WHEEL_GAUGE.word)
      .setVisible(false);
    this._bar.add([this._glow, img(k.track), this._fill, this._bolt, this._zap]);
    this.root.add(this._bar);
    if (!_mode.lite && !_mode.reduced) {
      this._flash = img(k.glow).setBlendMode(add).setTint(0xfff1b0).setVisible(false);
      this._bar.add(this._flash);
      const spark = LOW_POWER ? 0 : GAUGE.burstSparks;
      for (let i = 0; i < spark; i++) this._sparks.push(img(k.spark, BOLT_X).setVisible(false));
      this._bar.add(this._sparks);
      const disc = img(k.bolt).setTint(COLOUR.sunnyGold);
      this._leap = scene.add.container(0, 0, [disc, img(k.zap)]).setVisible(false);
      this.root.add(this._leap);
    }
    // Over its own flash, or the word is lost in it.
    this._bar.add(this._word);
    this.side(0);
  }

  /** For the dev checks. */
  get debug(): { lit: number; max: boolean; alpha: number; x: number; y: number; scale: number } {
    const { x, y, scaleX: scale, alpha } = this._bar;
    return { lit: litSegments(this._level), max: maxPull(this._level), alpha, x, y, scale };
  }

  /** A press began `px` right of the knob: the gauge stands where the hand is not. */
  side(px: number): void {
    const at = gaugeSpot(this._screen, this._knob, gaugeSide(px));
    this._bar.setPosition(at.x, at.y).setScale(at.scale);
  }

  /** The wheel was let go at `charge`: that is what the gauge shows until it has faded. */
  release(ms: number, charge: number): void {
    this._goneAt = ms;
    this._level = charge;
  }

  update(ms: number, drawn: number): void {
    this._from ??= ms;
    if (this._goneAt === null) this._level = drawn;
    const into = this._goneAt === null ? -1 : ms - this._goneAt;
    const alpha = Math.min(
      clamp01((ms - this._from) / WHEEL_GAUGE.fadeInMs),
      into < 0 ? 1 : clamp01(1 - into / WHEEL_GAUGE.fadeOutAfterReleaseMs),
    );
    this._bar.setAlpha(alpha).setVisible(alpha > 0);
    this._leapTo(into);
    if (alpha > 0) this._draw(ms);
  }

  private _draw(ms: number): void {
    const level = this._level;
    const lit = litSegments(level);
    const max = maxPull(level);
    const still = this._mode.reduced || this._mode.lite;
    if (max) this._maxAt ??= ms;
    else this._maxAt = null;
    const since = this._maxAt === null ? -1 : ms - this._maxAt;
    this._fill
      .setVisible(lit > 0)
      .setCrop(0, 0, (litWidthPx(lit) + 2) * RENDER_SCALE, this._fill.frame.realHeight);
    const tint = max ? COLOUR.sunnyGold : segmentColour(Math.max(0, lit - 1));
    const size = BAKED_SCALE * boltScale(level) * (max && !still ? maxBeatAt(since) : 1);
    const x = BOLT_X + boltShake(level, ms, still);
    this._bolt
      .setX(x)
      .setScale(size)
      .setTint(lit > 0 ? tint : 0x8a8fb5);
    this._zap.setX(x).setScale(size);
    this._glow
      .setVisible(lit > 0)
      .setTint(tint)
      .setAlpha(GAUGE.haloAlpha * (max ? 1 : 0.45 * level * level));
    this._word.setVisible(max);
    const flash = since >= 0 ? maxFlashAt(since) : 0;
    this._flash?.setVisible(flash > 0).setAlpha(flash);
    this._sparks.forEach((s, i) => {
      const p = since >= 0 ? sparkAt(i, since) : null;
      s.setVisible(!!p && p.alpha > 0);
      if (p) s.setPosition(BOLT_X + p.dx, p.dy).setAlpha(p.alpha);
    });
  }

  /** After a full pull the bolt leaps from the gauge into the wheel's hub, `into` ms after it was let go. */
  private _leapTo(into: number): void {
    const k = into / WHEEL_GAUGE.boltToHubMs;
    const on = !!this._leap && maxPull(this._level) && into >= 0 && k < 1.6;
    this._leap?.setVisible(on);
    if (!on) return;
    const go = clamp01(k);
    const x0 = this._bar.x + BOLT_X * this._bar.scaleX;
    this._leap
      ?.setPosition(
        x0 + (this._hub.x - x0) * go,
        this._bar.y + (this._hub.y - this._bar.y) * go - Math.sin(go * Math.PI) * 70,
      )
      .setScale(1.2 + 0.8 * go + Math.max(0, k - 1) * 2)
      .setAlpha(k <= 1 ? 1 : 1 - (k - 1) / 0.6);
  }
}
