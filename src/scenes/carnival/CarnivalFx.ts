/** The carnival's pooled effects: droplets, confetti, rings, flying coins, floating words, camera kicks. */

import Phaser from 'phaser';

import { LOW_POWER } from '../../config';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';
import { ART } from './carnivalArt';
import { WaterFx } from './water/WaterFx';
import {
  COIN_HOME_AFTER,
  COIN_HOME_PULL,
  CONFETTI,
  DEPTH_FX,
  DEPTH_TEXT,
  TRAIL_LIFE,
  makePool,
  type FloatText,
  type Particle,
} from './fxPool';
import {
  COIN_CAP,
  DROPLET_CAP,
  KICK_SHAKE,
  KICK_SHAKE_BIG,
  KICK_SHAKE_MS,
  RING_CAP,
  TEXT_CAP,
} from './carnival.data';

/** Margin kept between a floating word and the screen edge, px. */
const FLOAT_EDGE_PX = 8;

export class CarnivalFx {
  /** The water bombs' burst, stain and puddle effects. */
  readonly water: WaterFx;
  private readonly _drops: Particle[];
  private readonly _rings: Particle[];
  private readonly _coins: Particle[];
  private readonly _texts: FloatText[];
  /** Where flying coins go, and what to do as each arrives. */
  counter = { x: 120, y: 40 };
  onCoinArrive: (() => void) | null = null;
  private readonly _lowPower = LOW_POWER;

  constructor(private readonly _scene: Phaser.Scene) {
    this.water = new WaterFx(_scene);
    this._drops = makePool(_scene, ART.droplet, DROPLET_CAP, BAKED_SCALE);
    this._rings = makePool(_scene, ART.ring, RING_CAP, BAKED_SCALE);
    this._coins = makePool(_scene, ART.coin, COIN_CAP, BAKED_SCALE);
    for (const c of this._coins) c.img.setDepth(DEPTH_FX + 1);
    this._texts = Array.from({ length: TEXT_CAP }, () => ({
      text: _scene.add
        .text(0, 0, '', textStyle('displayM', '#FFC93C', '#1F2138'))
        .setOrigin(0.5)
        .setDepth(DEPTH_TEXT)
        .setVisible(false),
      on: false,
      life: 0,
      max: 1,
      vy: -90,
    }));
  }

  /** The scene the effects live in (for effects that bring their own pictures). */
  get scene(): Phaser.Scene {
    return this._scene;
  }

  private _take(pool: Particle[]): Particle | null {
    return pool.find((p) => !p.on) ?? null;
  }

  private _emit(
    pool: Particle[],
    x: number,
    y: number,
    o: Partial<Particle> & { tint?: number | undefined },
  ): Particle | null {
    const p = this._take(pool);
    if (!p) return null;
    p.on = true;
    p.vx = o.vx ?? 0;
    p.vy = o.vy ?? 0;
    p.g = o.g ?? 0;
    p.life = 0;
    p.max = o.max ?? 0.5;
    p.s0 = o.s0 ?? 1;
    p.s1 = o.s1 ?? 1;
    p.spin = o.spin ?? 0;
    p.homeAt = o.homeAt ?? Infinity;
    p.img.setPosition(x, y).setVisible(true).setAlpha(1).setRotation(0);
    if (o.tint === undefined) p.img.clearTint();
    else p.img.setTint(o.tint);
    return p;
  }

  /** A burst of water droplets from (x, y); `power` scales how many, how far, how big. */
  splash(x: number, y: number, count: number, power = 1, tint?: number): void {
    const n = this._lowPower ? Math.ceil(count / 2) : count;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (160 + Math.random() * 380) * power;
      this._emit(this._drops, x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 120 * power,
        g: 900,
        max: 0.45 + Math.random() * 0.3,
        s0: (0.7 + Math.random() * 0.7) * power,
        s1: 0.1,
        tint,
      });
    }
  }

  /** Coloured paper. */
  confetti(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 220 + Math.random() * 420;
      this._emit(this._drops, x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 220,
        g: 700,
        max: 0.9,
        s0: 0.9,
        s1: 0.5,
        spin: (Math.random() - 0.5) * 14,
        tint: CONFETTI[i % CONFETTI.length],
      });
    }
  }

  /** A ring that swells and fades. */
  ring(x: number, y: number, scale = 1, tint: number = COLOUR.cloud): void {
    this._emit(this._rings, x, y, { max: 0.38, s0: 0.2 * scale, s1: 1.6 * scale, tint });
  }

  /** A small wake puff behind a flying body. */
  trail(x: number, y: number): void {
    this._emit(this._drops, x, y, { max: TRAIL_LIFE, s0: 1.3, s1: 0.2, tint: COLOUR.cloud });
  }

  /** `n` coins burst out of (x, y) and fly to the counter. */
  coins(x: number, y: number, n: number): void {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const sp = 260 + Math.random() * 380;
      this._emit(this._coins, x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        g: 1300,
        max: 1.6,
        s0: 1.15,
        s1: 0.8,
        spin: 6,
        homeAt: COIN_HOME_AFTER + i * 0.025,
      });
    }
  }

  /** A shower of coins falling from the top across the screen (the boss's defeat). */
  coinRain(n: number): void {
    for (let i = 0; i < n; i++) {
      this._emit(
        this._coins,
        view.left + Math.random() * view.width,
        view.top - 20 - Math.random() * 300,
        {
          vx: (Math.random() - 0.5) * 80,
          vy: 300 + Math.random() * 300,
          g: 500,
          max: 1.7,
          s0: 1.3,
          s1: 1,
          spin: 5,
          homeAt: 1.0 + Math.random() * 0.4,
        },
      );
    }
  }

  /** A coin flies out of the counter toward (x, y) (a thief's or missile's take). */
  coinsFromCounter(toX: number, toY: number, n: number): void {
    for (let i = 0; i < n; i++) {
      const p = this._emit(this._coins, this.counter.x, this.counter.y, {
        vx: (toX - this.counter.x) * 1.6 + (Math.random() - 0.5) * 200,
        vy: (toY - this.counter.y) * 1.6 - 120,
        max: 0.8,
        s0: 1,
        s1: 0.6,
        spin: 8,
      });
      if (p) p.g = 200;
    }
  }

  /** A word that floats up and fades. */
  float(x: number, y: number, str: string, colour = '#FFC93C', big = false): void {
    const t = this._texts.find((f) => !f.on);
    if (!t) return;
    t.on = true;
    t.life = 0;
    t.max = big ? 1.1 : 0.75;
    t.vy = big ? -70 : -110;
    t.text
      .setText(str)
      .setColor(colour)
      .setPosition(x, y)
      .setScale(big ? 1.5 : 1)
      .setAlpha(1)
      .setVisible(true);
    // Keep the whole word on screen (a perch near an edge put "DROPPED IT!" half outside).
    const half = t.text.displayWidth / 2 + FLOAT_EDGE_PX;
    t.text.x = Math.min(Math.max(x, view.left + half), view.right - half);
  }

  /** A small camera kick; `big` for a boss-sized one. */
  kick(big = false): void {
    if (this._lowPower) return;
    this._scene.cameras.main.shake(
      KICK_SHAKE_MS * (big ? 2.5 : 1),
      big ? KICK_SHAKE_BIG : KICK_SHAKE,
    );
  }

  /** Steps every particle by `dt` real seconds. */
  update(dt: number): void {
    this.water.update(dt);
    this._step(this._drops, dt, false);
    this._step(this._rings, dt, false);
    this._step(this._coins, dt, true);
    for (const t of this._texts) {
      if (!t.on) continue;
      t.life += dt;
      t.text.y += t.vy * dt;
      t.text.setAlpha(Math.max(0, 1 - Math.max(0, t.life / t.max - 0.45) / 0.55));
      if (t.life >= t.max) {
        t.on = false;
        t.text.setVisible(false);
      }
    }
  }

  private _step(pool: Particle[], dt: number, coin: boolean): void {
    for (const p of pool) {
      if (!p.on) continue;
      p.life += dt;
      if (coin && p.life >= p.homeAt) {
        const dx = this.counter.x - p.img.x;
        const dy = this.counter.y - p.img.y;
        const d = Math.hypot(dx, dy) || 1;
        p.vx += (dx / d) * COIN_HOME_PULL * dt;
        p.vy += (dy / d) * COIN_HOME_PULL * dt;
        p.vx *= 0.9;
        p.vy *= 0.9;
        if (d < 36) {
          this._kill(p);
          this.onCoinArrive?.();
          continue;
        }
      } else {
        p.vy += p.g * dt;
      }
      p.img.x += p.vx * dt;
      p.img.y += p.vy * dt;
      p.img.rotation += p.spin * dt;
      const k = Math.min(1, p.life / p.max);
      const s = (p.s0 + (p.s1 - p.s0) * k) * BAKED_SCALE;
      p.img.setScale(s);
      if (!coin) p.img.setAlpha(1 - k * k);
      if (p.life >= p.max) this._kill(p);
    }
  }

  private _kill(p: Particle): void {
    p.on = false;
    p.img.setVisible(false);
  }

  destroy(): void {
    this.water.destroy();
    for (const p of [...this._drops, ...this._rings, ...this._coins]) p.img.destroy();
    for (const t of this._texts) t.text.destroy();
  }
}
