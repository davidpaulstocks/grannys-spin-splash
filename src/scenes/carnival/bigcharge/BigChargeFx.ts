/**
 * The charge, seen: after a full pull is held a beat, a big ring fills round the pouch (gold to white-hot),
 * sparks spiral in, an orb swells where the bomb waits, the screen's edges warm and the pouch shakes; at READY
 * the ring bursts and a flash lands. All pictures are baked once; the ring is one image whose frame changes.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { LOW_POWER } from '../../../config';
import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { CHG } from '../charge/chargeArt';
import { BIG_FX, BIG_RING } from './bigcharge.data';
import { BigParticles } from './BigParticles';
import {
  burstFrame,
  eased,
  heatColour,
  jitterAmp,
  ringRadius,
  ringShare,
  sparkRate,
} from './bigRules';
import { pouchSeam } from './pouchSeam';

const ARC = 'bc_arc';
const TRACK = 'bc_track';
const R = BIG_RING.bakePx;
const HALF = R + BIG_RING.strokePx;

export class BigChargeFx {
  private readonly _arc: Phaser.GameObjects.Image;
  private readonly _track: Phaser.GameObjects.Image;
  private readonly _head: Phaser.GameObjects.Image;
  private readonly _orb: Phaser.GameObjects.Image;
  private readonly _core: Phaser.GameObjects.Image;
  private readonly _burst: Phaser.GameObjects.Image;
  private readonly _flash: Phaser.GameObjects.Image;
  private readonly _vig: Phaser.GameObjects.Image;
  private readonly _bits: BigParticles;
  private _sparkDebt = 0;
  private _camAt = 0;
  private _burstMs: number = BIG_RING.burstMs;
  private _flashMs = 999;
  private _was = false;

  constructor(private readonly _scene: Phaser.Scene) {
    for (let i = 0; i <= BIG_RING.steps; i++)
      bakeGraphicsRect(_scene, `${ARC}_${i}`, HALF + 4, HALF + 4, (g) => {
        if (i === 0) return;
        g.lineStyle(BIG_RING.strokePx, 0xffffff, 1);
        g.beginPath();
        const end = i === BIG_RING.steps ? Math.PI * 2 : (Math.PI * 2 * i) / BIG_RING.steps;
        g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + end);
        g.strokePath();
      });
    bakeGraphicsRect(_scene, TRACK, HALF + 4, HALF + 4, (g) => {
      g.lineStyle(BIG_RING.strokePx + 6, 0x1f2138, 0.55).strokeCircle(0, 0, R);
      g.lineStyle(BIG_RING.strokePx, 0xffffff, 1).strokeCircle(0, 0, R);
    });
    const d = BIG_RING.depth;
    this._track = _scene.add.image(0, 0, TRACK).setDepth(d).setVisible(false);
    this._arc = _scene.add
      .image(0, 0, `${ARC}_1`)
      .setDepth(d + 0.1)
      .setVisible(false);
    const add = Phaser.BlendModes.ADD;
    this._head = _scene.add
      .image(0, 0, CHG.glow)
      .setDepth(d + 0.2)
      .setBlendMode(add)
      .setVisible(false);
    this._orb = _scene.add
      .image(0, 0, CHG.glow)
      .setDepth(BIG_FX.depth)
      .setBlendMode(add)
      .setVisible(false);
    this._core = _scene.add
      .image(0, 0, CHG.glow)
      .setDepth(BIG_FX.depth + 0.1)
      .setBlendMode(add)
      .setVisible(false);
    this._burst = _scene.add
      .image(0, 0, CHG.ring)
      .setDepth(d + 0.3)
      .setVisible(false);
    this._flash = _scene.add
      .image(0, 0, CHG.flare)
      .setDepth(d + 0.4)
      .setBlendMode(add)
      .setVisible(false);
    this._vig = _scene.add.image(0, 0, CHG.vignette).setDepth(88).setVisible(false);
    this._bits = new BigParticles(_scene, BIG_FX.depth + 0.2, BIG_FX.sparks[LOW_POWER ? 1 : 0]);
  }

  /** A frame of a hold: `share` of the whole hold, round `at`; `charged` once ready. Returns true the frame it becomes ready. */
  update(
    dtMs: number,
    now: number,
    share: number,
    charged: boolean,
    at: { x: number; y: number },
    orb: { x: number; y: number } = at,
  ): boolean {
    const dt = dtMs / 1000;
    this._bits.update(dt);
    this._burstFrame(dtMs, at);
    const s = ringShare(share);
    const ready = charged && !this._was;
    this._was = charged;
    if (s <= 0 && !charged) {
      this._hold();
      pouchSeam.jitter = { x: 0, y: 0 };
      return false;
    }
    const e = eased(s);
    const heat = heatColour(s);
    const rad = ringRadius(Math.min(view.width, view.height));
    const beat = charged && !LOW_POWER ? 1 + BIG_RING.beat * Math.sin(now / 55) : 1;
    const amp = jitterAmp(charged ? 1 : s) * (charged ? 1.2 : 1);
    pouchSeam.jitter = { x: (Math.random() - 0.5) * 2 * amp, y: (Math.random() - 0.5) * 2 * amp };
    const cx = at.x + pouchSeam.jitter.x;
    const cy = at.y + pouchSeam.jitter.y;
    const k = (rad / R) * BAKED_SCALE * beat;
    this._track
      .setVisible(true)
      .setPosition(cx, cy)
      .setScale(k)
      .setAlpha(BIG_RING.trackAlpha + 0.25 * e);
    const frame = charged ? BIG_RING.steps : Math.max(1, Math.round(s * BIG_RING.steps));
    this._arc
      .setVisible(true)
      .setTexture(`${ARC}_${frame}`)
      .setPosition(cx, cy)
      .setScale(k)
      .setTint(charged ? 0xffffff : heat)
      .setAlpha(1);
    // The bright head leads the arc.
    const a = -Math.PI / 2 + Math.PI * 2 * (charged ? (now / 380) % 1 : s);
    this._head
      .setVisible(true)
      .setPosition(cx + Math.cos(a) * rad * beat, cy + Math.sin(a) * rad * beat)
      .setTint(heat)
      .setScale((0.9 + 0.5 * e) * 1.4)
      .setAlpha(1);
    const ox = orb.x + pouchSeam.jitter.x;
    const oy = orb.y + pouchSeam.jitter.y;
    // The orb: the bomb swelling in the pouch.
    const swell = (0.55 + (BIG_FX.orbScale - 0.55) * e) * (charged ? beat : 1);
    this._orb
      .setVisible(true)
      .setPosition(ox, oy)
      .setTint(heat)
      .setScale(swell)
      .setAlpha(BIG_FX.orbAlpha * (0.3 + 0.7 * e));
    this._core
      .setVisible(true)
      .setPosition(ox, oy)
      .setTint(0xffffff)
      .setScale(0.3 + 0.8 * e)
      .setAlpha(0.35 + 0.6 * e);
    this._edges(e, heat, charged, now);
    this._sparks(dt, s, heat, { x: cx, y: cy }, rad);
    if (ready) this._ready(cx, cy, rad);
    return ready;
  }

  private _edges(e: number, heat: number, charged: boolean, now: number): void {
    const light = lightFx();
    this._vig.setVisible(!light);
    if (!light) {
      this._vig
        .setPosition(view.centreX, view.centreY)
        .setDisplaySize(view.width * 1.25, view.height * 1.25)
        .setTint(heat)
        .setAlpha(BIG_FX.vignetteAlpha * e * (charged ? 0.8 + 0.2 * Math.sin(now / 60) : 1));
    }
    if (!light && e > 0.2 && now - this._camAt > BIG_FX.shakeGapMs) {
      this._camAt = now;
      this._scene.cameras.main.shake(100, BIG_FX.rumble * e * e, true);
    }
  }

  private _sparks(
    dt: number,
    s: number,
    heat: number,
    c: { x: number; y: number },
    rad: number,
  ): void {
    this._sparkDebt += sparkRate(s) * dt;
    while (this._sparkDebt >= 1) {
      this._sparkDebt -= 1;
      const a = Math.random() * Math.PI * 2;
      const r = rad * (1.5 + Math.random() * 0.7);
      this._bits.emit(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, {
        lifeMs: BIG_FX.sparkLifeMs,
        s0: 0.22 + Math.random() * 0.16,
        s1: 0.06,
        tint: Math.random() < 0.4 ? 0xffffff : heat,
        pull: { x: c.x, y: c.y, spin: 1.3 + Math.random() },
      });
    }
  }

  /** READY: the ring bursts outward, a flare lands, a few sparks fly. */
  private _ready(cx: number, cy: number, rad: number): void {
    this._burstMs = 0;
    this._flashMs = 0;
    this._burst.setPosition(cx, cy);
    this._flash.setPosition(cx, cy);
    if (!lightFx()) this._scene.cameras.main.shake(140, 0.007, true);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      this._bits.emit(cx, cy, {
        vx: Math.cos(a) * rad * 3,
        vy: Math.sin(a) * rad * 3,
        lifeMs: 420,
        s0: 0.35,
        s1: 0.05,
        tint: i % 2 ? 0xffffff : 0xffc93c,
      });
    }
  }

  private _burstFrame(dtMs: number, at: { x: number; y: number }): void {
    this._burstMs += dtMs;
    const t = this._burstMs / BIG_RING.burstMs;
    if (t >= 1) {
      this._burst.setVisible(false);
    } else {
      const f = burstFrame(t);
      const rad = ringRadius(Math.min(view.width, view.height));
      this._burst
        .setVisible(true)
        .setTint(0xfff1c4)
        .setScale((rad / 64) * f.scale)
        .setAlpha(f.alpha);
    }
    this._flashMs += dtMs;
    const ft = this._flashMs / 380;
    this._flash
      .setVisible(ft < 1 && !!at)
      .setScale(0.5 + 2.2 * ft)
      .setAlpha(Math.max(0, 1 - ft))
      .setTint(0xfff1c4);
  }

  /** The hold is over: the ring and glows go; the spark pool lets its last bits fade. */
  private _hold(): void {
    for (const i of [this._track, this._arc, this._head, this._orb, this._core, this._vig])
      i.setVisible(false);
  }

  /** Where the pouch's orb is, and how big (the bomb leaving the muzzle starts from it). */
  stop(): void {
    this._hold();
    pouchSeam.jitter = { x: 0, y: 0 };
  }

  destroy(): void {
    for (const i of [
      this._track,
      this._arc,
      this._head,
      this._orb,
      this._core,
      this._burst,
      this._flash,
      this._vig,
    ])
      i.destroy();
    this._bits.destroy();
  }
}
