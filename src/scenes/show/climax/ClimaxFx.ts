/**
 * The pieces every big moment is made of: a gold flash across the screen, a soft glow, a ring
 * that swells and fades, a spray of shards or coins, a comet with a trail, and a camera shake.
 * Everything is a baked picture: the particles share one capped pool (`ClimaxParticles`), the rings
 * and the flash are a few reused pictures tweened in scale and alpha. A phone (`LOW_POWER`) has
 * about a third of the particles and neither the full-screen flash nor the shake.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { EASE } from '../../../utils/tween';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../../../utils/view';
import type { Pt } from '../cageRules';
import {
  CAPS,
  CLIMAX_DEPTH,
  COMET,
  FLASH,
  GOLD_PALE,
  LOCK_BREAK,
  LOW_POWER_SHARE,
} from './climax.data';
import {
  bakeClimaxArt,
  CLIMAX_ART,
  climaxCoinFrames,
  CLIMAX_GLOW_RADIUS,
  CLIMAX_RING_RADIUS,
} from './climaxArt';
import { ClimaxParticles } from './ClimaxParticles';
import { cometPoint, particleCount, shardFlights } from './climaxRules';

/** Gravity of shards and fountain coins, px a second squared. */
const GRAVITY = 1300;

export class ClimaxFx {
  readonly particles: ClimaxParticles;
  private readonly _rings: Phaser.GameObjects.Image[] = [];
  private readonly _glows: Phaser.GameObjects.Image[] = [];
  private readonly _flash: Phaser.GameObjects.Rectangle;
  private _ringNext = 0;
  private _glowNext = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    readonly lowPower: boolean = LOW_POWER,
  ) {
    bakeClimaxArt(_scene);
    const cap = lowPower ? Math.round(CAPS.particles * LOW_POWER_SHARE) : CAPS.particles;
    this.particles = new ClimaxParticles(_scene, cap, CLIMAX_DEPTH);
    for (let i = 0; i < CAPS.rings; i++) {
      this._rings.push(
        _scene.add
          .image(0, 0, CLIMAX_ART.ring)
          .setDepth(CLIMAX_DEPTH + 2)
          .setVisible(false),
      );
      this._glows.push(
        _scene.add
          .image(0, 0, CLIMAX_ART.glow)
          .setDepth(CLIMAX_DEPTH + 1)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setVisible(false),
      );
    }
    this._flash = _scene.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, GOLD_PALE, 1)
      .setOrigin(0)
      .setDepth(CLIMAX_DEPTH + 3)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0)
      .setVisible(false);
  }

  /** The gold flash across the whole screen (not on a phone). */
  flash(): void {
    if (this.lowPower) return;
    this._scene.tweens.killTweensOf(this._flash);
    this._flash.setVisible(true).setAlpha(FLASH.alpha);
    this._scene.tweens.add({
      targets: this._flash,
      alpha: 0,
      duration: FLASH.ms,
      ease: EASE.standardOut,
      onComplete: () => this._flash.setVisible(false),
    });
  }

  /** A soft glow at a point that swells to `reach` px and fades. */
  glowAt(x: number, y: number, reach: number): void {
    const glow = this._glows[this._glowNext++ % this._glows.length];
    if (!glow) return;
    this._scene.tweens.killTweensOf(glow);
    glow
      .setPosition(x, y)
      .setVisible(true)
      .setAlpha(1)
      .setScale(BAKED_SCALE * 0.3);
    this._scene.tweens.add({
      targets: glow,
      scale: BAKED_SCALE * (reach / CLIMAX_GLOW_RADIUS) * FLASH.glowReach * 0.5,
      alpha: 0,
      duration: FLASH.glowMs,
      ease: EASE.standardOut,
      onComplete: () => glow.setVisible(false),
    });
  }

  /** A gold ring at a point that swells to `reach` px and fades: the shockwave. */
  ringAt(x: number, y: number, reach: number): void {
    const ring = this._rings[this._ringNext++ % this._rings.length];
    if (!ring) return;
    this._scene.tweens.killTweensOf(ring);
    ring
      .setPosition(x, y)
      .setVisible(true)
      .setAlpha(1)
      .setScale(BAKED_SCALE * 0.2);
    this._scene.tweens.add({
      targets: ring,
      scale: BAKED_SCALE * (reach / CLIMAX_RING_RADIUS),
      alpha: 0,
      duration: LOCK_BREAK.swellMs * 2.4,
      ease: EASE.standardOut,
      onComplete: () => ring.setVisible(false),
    });
  }

  /** `count` gold shards (a third as many on a phone) flying out of a point at `speed` px a second. */
  shardsAt(
    x: number,
    y: number,
    count: number,
    speed: number,
    texture: string = CLIMAX_ART.shard,
  ): void {
    const flights = shardFlights(particleCount(count, this.lowPower), speed, Math.round(x + y));
    for (const f of flights) {
      this.particles.emit({
        texture,
        x,
        y,
        vx: Math.cos(f.angle) * f.speed,
        vy: Math.sin(f.angle) * f.speed - speed * 0.25,
        gravity: GRAVITY,
        spin: f.spin,
        lifeMs: 800,
        scale0: 1,
        scale1: 0.5,
      });
    }
  }

  /**
   * A gold coin flying (a fountain's or a burst's): visual only. A `big` one (a payout) is the
   * full painted coin turning through its frames, when loaded; a small one is the mini coin.
   */
  coin(
    x: number,
    y: number,
    vx: number,
    vy: number,
    lifeMs: number,
    gravity = GRAVITY,
    big = false,
  ): void {
    const frames = big ? climaxCoinFrames(this._scene) : undefined;
    this.particles.emit({
      texture: CLIMAX_ART.coin,
      frames,
      x,
      y,
      vx,
      vy,
      gravity,
      spin: frames ? 0 : (vx > 0 ? 1 : -1) * 420,
      lifeMs,
      scale0: 1,
      scale1: 0.9,
    });
  }

  /** The comet: a gold star from `from` to `to` on an arc, leaving a trail; `onHit` is called when it lands. */
  comet(from: Pt, to: Pt, big: boolean, onHit: () => void): void {
    const scene = this._scene;
    const head = scene.add
      .image(from.x, from.y, CLIMAX_ART.star)
      .setDepth(CLIMAX_DEPTH + 2)
      .setScale(BAKED_SCALE * (big ? COMET.bigHeadScale : COMET.headScale));
    const glow = scene.add
      .image(from.x, from.y, CLIMAX_ART.glow)
      .setDepth(CLIMAX_DEPTH + 1)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(BAKED_SCALE * (big ? 1.4 : 0.9));
    const gap = COMET.trailGapPx * (big ? 0.6 : 1);
    const t = { v: 0 };
    let last: Pt = { ...from };
    scene.tweens.add({
      targets: t,
      v: 1,
      duration: big ? COMET.bigFlightMs : COMET.flightMs,
      ease: 'Sine.In',
      onUpdate: () => {
        const p = cometPoint(from, to, t.v);
        head.setPosition(p.x, p.y).setAngle(t.v * 720);
        glow.setPosition(p.x, p.y);
        const travelled = Math.hypot(p.x - last.x, p.y - last.y);
        if (travelled < gap) return;
        const steps = Math.floor(travelled / gap);
        for (let i = 1; i <= steps; i++) {
          const k = (i * gap) / travelled;
          this.particles.emit({
            texture: CLIMAX_ART.spark,
            x: last.x + (p.x - last.x) * k,
            y: last.y + (p.y - last.y) * k,
            vx: (Math.random() - 0.5) * 40,
            vy: (Math.random() - 0.5) * 40,
            lifeMs: COMET.trailLifeMs,
            scale0: big ? 2.2 : 1.5,
            scale1: 0.2,
            add: true,
          });
        }
        const k = (steps * gap) / travelled;
        last = { x: last.x + (p.x - last.x) * k, y: last.y + (p.y - last.y) * k };
      },
      onComplete: () => {
        head.destroy();
        glow.destroy();
        onHit();
      },
    });
  }

  /** A shake of the camera (not on a phone). */
  shake(ms: number, intensity: number): void {
    if (!this.lowPower) this._scene.cameras.main.shake(ms, intensity);
  }

  /** One frame. */
  update(deltaMs: number): void {
    this.particles.update(deltaMs);
  }

  destroy(): void {
    this.particles.destroy();
    for (const image of [...this._rings, ...this._glows]) image.destroy();
    this._flash.destroy();
  }
}
