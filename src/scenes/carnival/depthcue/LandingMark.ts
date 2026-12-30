/**
 * The landing mark (replaces the faint puddle ring): where the shot comes down, on the lawn, as a
 * bold painted splash target. Its size is the lawn's perspective (far is small), it slides with the
 * finger every frame, an inner ring closes in as the pull deepens and beats gold at a full pull, and
 * it turns warm and glows when a creature is on it. Only there while there is a landing; it swells
 * and fades when the pull is let go. Four pooled pictures, baked once.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { setDebugHook } from '../../../utils/debugHook';
import { BAKED_SCALE } from '../../../utils/bake';
import type { Landing } from '../depthfire/DepthFire';
import { lawnY, type Lawn } from '../depthfire/depthFireRules';
import { fingerMark } from '../firstmin/fingerMark';
import { CUE } from './depthcue.data';
import { breathAt, cueState, fadeStep, innerShare, markHalf, type CueState } from './cueRules';
import { bakeMark } from './markArt';
import { shadowShare } from '../aimread/aimReadRules';
import { AIMREAD } from '../aimread/aimread.data';
import { powerMeterOn } from '../powermeter/meterRules';
import { heatHook } from '../meterheat/heatHook';
import { HEAT } from '../meterheat/meterheat.data';

export class LandingMark {
  private readonly _puddle: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _inner: Phaser.GameObjects.Image;
  private readonly _meter = powerMeterOn();
  private _share = 0;
  private _last = 0;
  private _at: { x: number; y: number; half: number; power: number; state: CueState } = {
    x: 0,
    y: 0,
    half: 0,
    power: 0,
    state: 'calm',
  };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _power: () => number,
  ) {
    bakeMark(_scene);
    setDebugHook('__depthCueDebug', () => ({ ...this._at, share: this._share }));
    const add = (key: string, d: number): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setDepth(d).setVisible(false);
    this._glow = add(CUE.keys.glow, CUE.depth - 0.1).setBlendMode(Phaser.BlendModes.ADD);
    this._puddle = add(CUE.keys.calm, CUE.depth);
    this._inner = add(CUE.keys.inner, CUE.depth + 0.1);
  }

  /** One frame: `at` is this frame's landing (null: none, so it fades where it last was). */
  show(at: Landing | null, lawn: Lawn): void {
    const now = this._scene.time.now;
    const dt = Math.min(100, now - this._last);
    this._last = now;
    if (at) {
      const x = at.x;
      const y = lawnY(at.u, lawn);
      const power = this._power();
      this._at = {
        x,
        y,
        half: markHalf(at.splash, at.u) * shadowShare(),
        power,
        state: cueState(at.locked, power),
      };
    }
    this._share = fadeStep(this._share, !!at, dt);
    if (this._share <= 0) return this._hide();
    this._draw(at === null ? 1 + CUE.fadeSwell * (1 - this._share) : 1);
  }

  private _draw(swell: number): void {
    const { x, y, half, power, state } = this._at;
    const ready = state === 'ready';
    const breath = breathAt(this._scene.time.now, ready, LOW_POWER);
    const mine = fingerMark();
    const a = CUE.alpha * this._share * (shadowShare() < 1 ? AIMREAD.shadowAlpha : 1) * mine.alpha;
    const outer = (half / CUE.bakePx) * BAKED_SCALE * breath.outer * swell * mine.scale;
    const heat = heatHook.colour;
    this._puddle
      .setTexture(
        heat === null ? CUE.keys[state] : state === 'hot' ? HEAT.keys.lock : HEAT.keys.puddle,
      )
      .setTint(heat ?? 0xffffff)
      .setVisible(true)
      .setPosition(x, y)
      .setScale(outer)
      .setAlpha(a);
    // The power meter says how hard the pull is, so the mark's closing inner ring is only there without it.
    const inner = outer * innerShare(power) * breath.inner;
    this._inner
      .setVisible(!this._meter)
      .setPosition(x, y)
      .setScale(inner)
      .setTint(heat ?? (state === 'calm' ? 0xffffff : 0xffc93c))
      .setAlpha(a);
    const glow = CUE.glowAlpha[state];
    this._glow
      .setVisible(glow > 0)
      .setPosition(x, y)
      .setScale((half / (CUE.bakePx * 1.5)) * 1.7 * BAKED_SCALE * swell)
      .setTint(heat ?? (state === 'ready' ? 0xffc93c : 0xff8a3d))
      .setAlpha(glow * this._share * breath.outer);
  }

  private _hide(): void {
    this._puddle.setVisible(false);
    this._inner.setVisible(false);
    this._glow.setVisible(false);
  }

  destroy(): void {
    this._puddle.destroy();
    this._inner.destroy();
    this._glow.destroy();
  }
}
