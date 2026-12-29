/**
 * The super bomb's flight and landing: a white-gold core, a flame halo and a steam trail on the way; at the
 * landing a flash, a hold, shock rings across the lawn, a stain, a burst of droplets and coins, a camera
 * punch and the chain (`BigChain`). Pooled and baked pictures only.
 */

import Phaser from 'phaser';

import { gardenSound } from '../../../audio/garden/gardenSound';
import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import { ChargeAudio } from '../charge/chargeAudio';
import { CHG } from '../charge/chargeArt';
import type { Bolt } from '../controls/fire.types';
import { rowAt } from '../onebomb/oneAir';
import { drawRadius } from '../projlook/lookRules';
import type { ScenePieces } from '../sceneHosts';
import { BIG_BOMB, BIG_HIT } from './bigcharge.data';
import { BigChain } from './BigChain';
import { BigParticles } from './BigParticles';
import { blastRadius } from './bigRules';

type Pieces = Pick<ScenePieces, 'fx' | 'hits' | 'fire' | 'state'>;

export class BigStrike {
  private readonly _core: Phaser.GameObjects.Image;
  private readonly _halo: Phaser.GameObjects.Image;
  private readonly _flame: Phaser.GameObjects.Image;
  private readonly _flash: Phaser.GameObjects.Rectangle;
  private readonly _rings: Phaser.GameObjects.Image[] = [];
  private readonly _stain: Phaser.GameObjects.Image;
  private readonly _bits: BigParticles;
  private readonly _chain: BigChain;
  private readonly _audio = new ChargeAudio();
  private _puffAt = 0;
  private _flashMs = 999;
  private _ringT: number[] = [];
  private _ringAt = { x: 0, y: 0, r: 1 };
  private _stainMs: number = BIG_HIT.stainMs;
  private _stainBase = { x: 0, y: 0, r: 1 };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: Pieces,
  ) {
    const add = Phaser.BlendModes.ADD;
    this._flame = _scene.add
      .image(0, 0, CHG.glow)
      .setDepth(BIG_BOMB.depth - 0.3)
      .setVisible(false);
    this._halo = _scene.add
      .image(0, 0, CHG.glow)
      .setBlendMode(add)
      .setDepth(BIG_BOMB.depth)
      .setVisible(false);
    this._core = _scene.add
      .image(0, 0, CHG.glow)
      .setBlendMode(add)
      .setDepth(BIG_BOMB.depth + 0.5)
      .setVisible(false);
    this._flash = _scene.add
      .rectangle(view.centreX, view.centreY, view.width * 1.4, view.height * 1.4, 0xfff6d8, 1)
      .setDepth(90)
      .setVisible(false);
    for (let i = 0; i < BIG_HIT.rings; i++)
      this._rings.push(_scene.add.image(0, 0, CHG.ring).setDepth(BIG_HIT.depth).setVisible(false));
    this._stain = _scene.add.image(0, 0, CHG.glow).setDepth(2.5).setVisible(false);
    this._bits = new BigParticles(_scene, BIG_HIT.depth + 0.2);
    this._chain = new BigChain(_scene, _p, this._bits);
  }

  /** A frame: the bomb `b` in the air (or null), `scale` its depth's draw scale. */
  update(dtMs: number, now: number, b: Bolt | null, scale: number): void {
    this._bits.update(dtMs / 1000);
    this._chain.update(dtMs);
    this._after(dtMs);
    if (!b) {
      this._halo.setVisible(false);
      this._flame.setVisible(false);
      this._core.setVisible(false);
      return;
    }
    const r = drawRadius(b.size) * scale;
    const flick = 0.85 + 0.15 * Math.sin(now / 45);
    this._flame
      .setVisible(b.img.visible)
      .setPosition(b.img.x, b.img.y)
      .setTint(0xffb52e)
      .setAlpha(BIG_BOMB.flameAlpha * flick)
      .setScale(((r * BIG_BOMB.flameRadii) / 64) * flick);
    this._halo
      .setVisible(b.img.visible)
      .setPosition(b.img.x, b.img.y)
      .setTint(0xff8a3d)
      .setAlpha(BIG_BOMB.haloAlpha * flick)
      .setScale(((r * BIG_BOMB.haloRadii) / 64) * flick);
    this._core
      .setVisible(b.img.visible)
      .setPosition(b.img.x, b.img.y)
      .setTint(0xffffff)
      .setAlpha(BIG_BOMB.coreAlpha)
      .setScale((r * BIG_BOMB.coreRadii) / 64);
    if (now - this._puffAt > BIG_BOMB.puffEveryMs) {
      this._puffAt = now;
      this._bits.emit(b.img.x + (Math.random() - 0.5) * r, b.img.y + (Math.random() - 0.5) * r, {
        vx: (Math.random() - 0.5) * 60,
        vy: -30 - Math.random() * 40,
        lifeMs: BIG_BOMB.puffLifeMs,
        s0: (r * 1.1) / 64,
        s1: (r * 2.4) / 64,
        alpha: 0.55,
        tint: Math.random() < 0.5 ? 0xffffff : 0xffd25a,
        add: false,
      });
    }
  }

  /** The bomb leaves the muzzle: a bloom and a thud, one line of sound. */
  launched(m: { x: number; y: number }): void {
    this._audio.blast(0.35);
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      this._bits.emit(m.x, m.y, {
        vx: Math.cos(a) * (200 + Math.random() * 300),
        vy: Math.sin(a) * (200 + Math.random() * 300),
        lifeMs: 380,
        s0: 0.4,
        s1: 0.06,
        tint: i % 2 ? 0xffffff : 0xffc93c,
      });
    }
  }

  /** The super bomb `b` has come down. */
  landed(b: Bolt): void {
    const light = lightFx();
    const row = rowAt(b.y);
    const gy = row?.y ?? b.y;
    const rad = blastRadius(view.portrait);
    this._audio.blast(1);
    gardenSound.superBoom();
    if (!light) this._p.state.freezeMs = Math.max(this._p.state.freezeMs, BIG_HIT.holdMs);
    this._flashMs = 0;
    this._ringT = this._rings.map((_, i) => -i * BIG_HIT.ringGapMs);
    this._ringAt = { x: b.x, y: gy, r: rad };
    this._stainMs = 0;
    this._stainBase = { x: b.x, y: gy, r: rad * BIG_HIT.stainRadii };
    const cam = this._scene.cameras.main;
    if (!light) {
      cam.shake(BIG_HIT.shake[0], BIG_HIT.shake[1]);
      const base = cam.zoom;
      this._scene.tweens.add({
        targets: cam,
        zoom: base * (1 + BIG_HIT.zoomPunch),
        duration: BIG_HIT.zoomMs,
        yoyo: true,
        ease: 'Quad.Out',
        onComplete: () => cam.setZoom(base),
      });
    }
    this._burst(b.x, b.y);
    const fx = this._p.fx();
    fx.float(b.x, b.y - 70, BIG_HIT.word, '#FFC93C', true);
    fx.coins(b.x, b.y, BIG_HIT.coins[light ? 1 : 0], 0);
    this._chain.start(b);
  }

  private _burst(x: number, y: number): void {
    const light = lightFx();
    const n = BIG_HIT.droplets[light ? 1 : 0];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 220 + Math.random() * 640;
      this._bits.emit(x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 260,
        g: 1100,
        lifeMs: 620 + Math.random() * 380,
        s0: 0.7 + Math.random() * 0.9,
        s1: 0.15,
        tint: i % 4 === 0 ? 0xffffff : 0x9fe0ff,
        add: false,
        drop: true,
      });
    }
    for (let i = 0; i < n / 2; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 160 + Math.random() * 380;
      this._bits.emit(x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 200,
        g: 600,
        lifeMs: 700,
        s0: 0.5,
        s1: 0.05,
        tint: i % 2 ? 0xffd25a : 0xffffff,
      });
    }
  }

  private _after(dtMs: number): void {
    this._flashMs += dtMs;
    const ft = this._flashMs / BIG_HIT.flashMs;
    this._flash.setVisible(ft < 1 && !lightFx()).setAlpha(BIG_HIT.flashAlpha * Math.max(0, 1 - ft));
    this._ringT = this._ringT.map((t) => t + dtMs);
    this._rings.forEach((img, i) => {
      const t = this._ringT[i] ?? BIG_HIT.ringMs;
      const k = t / BIG_HIT.ringMs;
      if (t < 0 || k >= 1) return void img.setVisible(false);
      const half = this._ringAt.r * (0.3 + (BIG_HIT.ringReach - 0.3) * (1 - (1 - k) * (1 - k)));
      img
        .setVisible(true)
        .setPosition(this._ringAt.x, this._ringAt.y)
        .setTint(i === 0 ? 0xffffff : i === 1 ? 0xffd25a : 0x9fe0ff)
        .setScale(half / 64, (half / 64) * 0.42)
        .setAlpha(1 - k);
    });
    this._stainMs += dtMs;
    const st = this._stainMs / BIG_HIT.stainMs;
    if (st >= 1) return void this._stain.setVisible(false);
    const grow = Math.min(1, this._stainMs / 160);
    this._stain
      .setVisible(true)
      .setTint(0x9fe0ff)
      .setPosition(this._stainBase.x, this._stainBase.y)
      .setScale((this._stainBase.r / 64) * grow, (this._stainBase.r / 64) * grow * 0.4)
      .setAlpha(0.55 * (1 - st));
  }

  destroy(): void {
    this._chain.destroy();
    this._bits.destroy();
    this._audio.stop();
    for (const i of [this._core, this._halo, this._flame, this._flash, this._stain, ...this._rings])
      i.destroy();
  }
}
