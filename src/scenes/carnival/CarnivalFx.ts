/** The carnival's pooled effects: droplets, confetti, rings, flying coins, floating words, camera kicks. */

import { ONE_FX } from './onebomb/onebomb.data';
import { oneBombNow, oneCoins, oneFew } from './onebomb/onebombRules';
import { CALM_FX } from './calm/calm.data';
import { calmNow, fewer } from './calm/calmRules';
import Phaser from 'phaser';

import { lightFx, lightTripped } from '../../systems/lightFx';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { ART } from './carnivalArt';
import { CoinFx } from './coins/CoinFx';
import type { PieceKind } from './purse/goldPieces';
import { HitFeel } from './hitfeel/HitFeel';
import { inHit } from './hitfeel/hitState';
import { ImpactFx } from './impact/ImpactFx';
import { bindSwarmLight } from './waves/openingSwarm';
import { coinArrived } from './music/active';
import { asDroplet, asPaper, flutter, splashRing } from './standins/paintedWater';
import { WaterFx } from './water/WaterFx';
import { WordStage } from './words/WordStage';
import { CONFETTI, TRAIL_LIFE, makePool, type Particle } from './fxPool';
import { FX_BOSS_BUDGET, FX_FRAME_BUDGET, FrameBudget } from './fxBudget';
import { DROPLET_CAP, KICK_SHAKE, KICK_SHAKE_BIG, KICK_SHAKE_MS, RING_CAP } from './carnival.data';
import { keepWord } from './verb/simpleRules';
import { simpleOn } from './verb/verbArms';

/** The swarm sizes its wall by the session's light mode (a slow phone gets two thirds of the extra creatures and the old chain cap). */
bindSwarmLight(lightFx);

export class CarnivalFx {
  /** The water bombs' burst, stain and puddle effects. */
  readonly water: WaterFx;
  /** The hit's flash, shockwave, spray and camera nudge. */
  readonly impact: ImpactFx;
  /** The blow itself: the struck body's hold, the one splat, what waits for it. */
  readonly blow: HitFeel;
  /** The painted flying coins. */
  readonly coinFx: CoinFx;
  private readonly _drops: Particle[];
  private readonly _rings: Particle[];
  /** Every floating word, through one set of rules (no pile-ups). */
  readonly words: WordStage;
  /** Where flying coins go, and what to do as each arrives. */
  counter = { x: 120, y: 40 };
  /** Where they land instead (the launcher shop's bar), when set; coins taken still leave from the counter. */
  coinHome: (() => { x: number; y: number } | null) | null = null;
  onCoinArrive: (() => void) | null = null;
  /** How a flying piece worth `worth` gold is drawn (the purse sets it: coin, gold bar or money bag against the next price). */
  pieceKind: ((worth: number) => PieceKind) | null = null;
  private get _lowPower(): boolean {
    return lightFx();
  }
  /** What one frame's hits may start between them (`fxBudget.ts`): many hits in a frame share. */
  private readonly _budget = new FrameBudget(undefined, lightTripped);
  /** A boss fight is on (the aim cursor sets it): each frame's effect budget is the smaller one. */
  bossFight = false;

  constructor(private readonly _scene: Phaser.Scene) {
    this.water = new WaterFx(_scene);
    this._drops = makePool(_scene, ART.droplet, DROPLET_CAP, BAKED_SCALE);
    this._rings = makePool(_scene, splashRing(ART.ring), RING_CAP, BAKED_SCALE);
    this.impact = new ImpactFx(_scene);
    this.blow = new HitFeel(
      _scene,
      (id) => this.water.takeBurst(id),
      () => this,
    );
    this.coinFx = new CoinFx(
      _scene,
      () => this.coinHome?.() ?? this.counter,
      () => {
        this.onCoinArrive?.();
        coinArrived();
      },
      () => this.counter,
    );
    this.words = new WordStage(_scene);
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
    const want = oneFew(fewer(count, CALM_FX.splash), ONE_FX.splash);
    const n = this._budget.take('drops', this._lowPower ? Math.ceil(want / 2) : want);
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
    const want = oneFew(fewer(count, CALM_FX.confetti), ONE_FX.confetti);
    const n = this._budget.take('drops', this._lowPower ? Math.ceil(want / 2) : want);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 220 + Math.random() * 420;
      const p = this._emit(this._drops, x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 220,
        g: 700,
        max: 0.9,
        s0: 0.9,
        s1: 0.5,
        spin: (Math.random() - 0.5) * 14,
        tint: CONFETTI[i % CONFETTI.length],
      });
      asPaper(p?.img, i);
    }
  }

  /** A ring that swells and fades. */
  ring(x: number, y: number, scale = 1, tint: number = COLOUR.cloud): void {
    // One bomb a throw: a pop has its own ring, so none is drawn over another (a warning always is).
    if (oneBombNow() && tint !== COLOUR.danger) return;
    if (this._budget.take('rings', 1) === 0) return;
    this._emit(this._rings, x, y, { max: 0.38, s0: 0.2 * scale, s1: 1.6 * scale, tint });
  }

  /** A small wake puff behind a flying body. */
  trail(x: number, y: number): void {
    this._emit(this._drops, x, y, { max: TRAIL_LIFE, s0: 1.3, s1: 0.2, tint: COLOUR.cloud });
  }

  /** `n` coins burst out of (x, y) and fly to the counter; carrying `gold`, they fly as coins, gold bars or money bags by its worth. */
  coins(x: number, y: number, n: number, gold = 0): void {
    n = oneCoins(n);
    const got = n > 0 ? this._budget.take('coins', n) : 0;
    const kind = gold > 0 && n > 0 && this.pieceKind ? this.pieceKind(gold / n) : 'coin';
    if (got > 0 || n <= 0) this.coinFx.burst(x, y, got, kind);
  }

  /** A shower of coins falling from the top across the screen (the boss's defeat). */
  coinRain(n: number): void {
    this.coinFx.rain(n, view.left, view.width, view.top);
  }

  /** A coin flies out of the counter toward (x, y) (a thief's or missile's take). */
  coinsFromCounter(toX: number, toY: number, n: number): void {
    this.coinFx.fromCounter(toX, toY, n);
  }

  /** A word that floats up and fades (the word stage decides whether, where, or merges it). */
  float(x: number, y: number, str: string, colour = '#FFC93C', big = false): void {
    if (simpleOn() && !keepWord(str)) return;
    this.words.float(x, y, str, colour, big);
  }

  /** A small camera kick; `big` for a boss-sized one. */
  kick(big = false): void {
    // A hit's own kick is the page's, along the throw (`hitfeel/`).
    if (this._lowPower || inHit() || (calmNow() && !big)) return;
    this._scene.cameras.main.shake(
      KICK_SHAKE_MS * (big ? 2.5 : 1),
      big ? KICK_SHAKE_BIG : KICK_SHAKE,
    );
  }

  /** Runs `run` in `ms`, real time; never once the effects are gone. */
  after(ms: number, run: () => void): void {
    this.blow.after(ms, run);
  }

  /** Steps every particle by `dt` real seconds. */
  update(dt: number): void {
    this._budget.reset(this.bossFight ? FX_BOSS_BUDGET : FX_FRAME_BUDGET);
    this.blow.update(dt);
    this.water.update(dt);
    this._step(this._drops, dt);
    this._step(this._rings, dt);
    this.coinFx.update(dt);
    this.impact.update(dt);
    this.words.update(dt);
  }

  private _step(pool: Particle[], dt: number): void {
    for (const p of pool) {
      if (!p.on) continue;
      p.life += dt;
      p.vy += p.g * dt;
      p.img.x += p.vx * dt;
      p.img.y += p.vy * dt;
      p.img.rotation += p.spin * dt;
      const k = Math.min(1, p.life / p.max);
      const s = (p.s0 + (p.s1 - p.s0) * k) * BAKED_SCALE;
      p.img.setScale(s);
      flutter(p.img, s, p.life);
      p.img.setAlpha(1 - k * k);
      if (p.life >= p.max) this._kill(p);
    }
  }

  private _kill(p: Particle): void {
    p.on = false;
    asDroplet(p.img.setVisible(false), ART.droplet);
  }

  destroy(): void {
    this.blow.destroy();
    this.water.destroy();
    this.impact.destroy();
    this.coinFx.destroy();
    for (const p of [...this._drops, ...this._rings]) p.img.destroy();
    this.words.destroy();
  }
}
