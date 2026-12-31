/**
 * The boss's health as a row of chunky gold hearts under his name, in the bar's old place: each heart is an equal slice, a part slice a half
 * heart. A hit pops the hearts it takes (a big hit pops several in a cascade: shards, a small shake of
 * the row); the last heart pulses; health coming back refills hearts with a pop;
 * his defeat pops what is left. (The Garden villain's straw hat used to stand at the row's start in every
 * world: it told a player nothing and is gone.) Mapping and timings in `bossHitRules.ts`.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import type { BossBarLayout } from '../bossBarRules';
import { FEEL_ART } from '../jeopardy/feelArt';
import { BOSS_HEART_HALF, HIT_ART, bakeHitArt } from './bossHitArt';
import {
  bossHalves,
  heartChanges,
  heartStates,
  heartsThatFit,
  lastHeartPulses,
} from './bossHitRules';
import { BOSSHEARTS } from './bosshit.data';
import { HEARTS_PER_ROUND } from '../duel/duel.data';
import { pairShift } from '../duel/window/openNow';
import { HeartShards } from '../bossread/HeartShards';
import { bossRead, bossReadOn } from '../bossread/bossReadOn';
import { READ_HEARTS, SHARD } from '../bossread/bossread.data';

interface Shard {
  img: Phaser.GameObjects.Image;
  ms: number;
  vx: number;
  vy: number;
}

const SHARD_LIFE_MS = 460;
/** How far each heart of a won pair swells, against a single heart's pop. */
const PAIR_POP = 1.8;
const TEX: Record<'full' | 'half' | 'empty', string> = {
  full: HIT_ART.heartFull,
  half: HIT_ART.heartHalf,
  empty: HIT_ART.heartEmpty,
};

export class BossHearts {
  private readonly _hearts: Phaser.GameObjects.Image[];
  private readonly _shards: Shard[];
  /** The pop each heart is in (1 swelling, falling to 0) and when its change shows (a cascade delays them). */
  private readonly _pop: number[];
  private readonly _due: ({ at: number; to: 'full' | 'half' | 'empty' } | null)[];
  private _count: number = BOSSHEARTS.count;
  private _halves = -1;
  private _shown: ('full' | 'half' | 'empty')[] = [];
  private _clock = 0;
  private _shakeMs = Infinity;
  /** When the pair of a won round bursts together. */
  private _pairAt = Infinity;
  private _layout = { cx: 0, y: 0, size: 0 };
  private _on = false;
  /** Hits send shards to big hearts (`bossread/`), and the hearts wait for them. */
  private readonly _flying: HeartShards | null;
  private readonly _look: { readonly gapPx: number };
  /** Whole hearts gone since a hit last asked. */
  private _gone = 0;

  constructor(scene: Phaser.Scene) {
    bakeHitArt(scene);
    const read = bossReadOn();
    this._look = read ? READ_HEARTS : BOSSHEARTS;
    this._flying = read ? new HeartShards(scene) : null;
    bossRead.row = read ? this : null;
    const mk = (key: string): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(BOSSHEARTS.depth).setVisible(false);
    this._hearts = Array.from({ length: BOSSHEARTS.count }, () => mk(HIT_ART.heartFull));
    this._pop = this._hearts.map(() => 0);
    this._due = this._hearts.map(() => null);
    this._shards = Array.from({ length: BOSSHEARTS.shards * 3 }, () => ({
      img: mk(FEEL_ART.shard).setTint(BOSSHEARTS.gold),
      ms: Infinity,
      vx: 0,
      vy: 0,
    }));
  }

  /** The row is up at the bar's place `l` with the boss at `share` of its health (0 to 1). Called every frame; only a change does anything. */
  show(l: BossBarLayout, share: number): void {
    const side = view.portrait ? 'portrait' : 'landscape';
    const size = (this._flying ? READ_HEARTS : BOSSHEARTS).sizePx[side];
    const n = heartsThatFit(l.width, size);
    if (!this._on || n !== this._count) {
      this._count = n;
      this._halves = bossHalves(share, n);
      this._shown = heartStates(this._halves, n);
      this._on = true;
      this._hearts.forEach((h, i) => h.setTexture(TEX[this._shown[i] ?? 'empty']));
    }
    this._layout = { cx: l.cx, y: l.barY + (this._flying ? READ_HEARTS.dropPx[side] : 0), size };
    const now = bossHalves(share, n);
    if (now !== this._halves) this._change(this._halves, now);
    this._halves = now;
    for (let i = 0; i < this._hearts.length; i++) this._hearts[i]?.setVisible(i < n);
  }

  private _change(prev: number, now: number): void {
    const changes = heartChanges(prev, now, this._count);
    // A lost heart breaks as its shard arrives.
    const wait = this._flying && now < prev ? SHARD.ms : 0;
    this._gone += now < prev ? changes.filter((c) => c.to === 'empty').length : 0;
    changes.forEach((c, i) => {
      this._due[c.heart] = { at: this._clock + wait + i * BOSSHEARTS.cascadeMs, to: c.to };
    });
    if (now < prev) this._shakeMs = -wait;
  }

  /** A hit at (x, y) has left him `share` of his health: a shard flies to each heart it breaks (to the one he is down to, if none). Returns the whole hearts gone. */
  struck(x: number, y: number, weak: boolean, share: number): number {
    if (!this._on || !this._flying) return 0;
    const now = bossHalves(share, this._count);
    if (now !== this._halves) {
      this._change(this._halves, now);
      this._halves = now;
    }
    const breaking = this._due.flatMap((d, i) => (d && d.to !== 'full' ? [i] : [])).reverse();
    const to = breaking.length > 0 ? breaking : [Math.max(0, this._lastIndex())];
    for (const i of to.slice(0, SHARD.most)) {
      const end = this._due[i]?.at ?? this._clock + SHARD.ms;
      this._flying.fly({ x, y }, () => this._slot(i), this._clock, end, weak);
    }
    const gone = this._gone;
    this._gone = 0;
    return gone;
  }

  /** A round of the duel is won: the pair it took bursts together, as the last shard arrives. */
  pairFalls(): void {
    if (!this._on) return;
    this._pairAt = this._clock + SHARD.ms + BOSSHEARTS.cascadeMs;
  }

  private _pairBursts(): void {
    if (this._clock < this._pairAt) return;
    this._pairAt = Infinity;
    const first = Math.ceil(this._halves / 2);
    for (let i = first; i < Math.min(this._count, first + HEARTS_PER_ROUND); i++) {
      this._pop[i] = PAIR_POP;
      this._burst(this._slot(i));
    }
    this._shakeMs = 0;
  }

  private _slot(i: number): { x: number; y: number } {
    const { cx, y, size } = this._layout;
    const step = size + this._look.gapPx;
    const total = this._count * step - this._look.gapPx;
    const left = cx - total / 2;
    return { x: left + i * step + size / 2 + pairShift(i, this._count), y };
  }

  private _burst(at: { x: number; y: number }): void {
    let n = 0;
    for (const s of this._shards) {
      if (s.ms !== Infinity || n >= BOSSHEARTS.shards) continue;
      // Its picture may be baked after the row is built.
      if (s.img.scene.textures.exists(FEEL_ART.shard)) s.img.setTexture(FEEL_ART.shard);
      n++;
      const a = Math.random() * Math.PI * 2;
      const v = 90 + Math.random() * 140;
      s.ms = 0;
      s.vx = Math.cos(a) * v;
      s.vy = Math.sin(a) * v - 80;
      s.img
        .setVisible(true)
        .setPosition(at.x, at.y)
        .setScale(BAKED_SCALE * (0.5 + Math.random() * 0.5));
    }
  }

  /** One frame, real ms. */
  update(dtMs: number): void {
    if (!this._on) return;
    this._clock += dtMs;
    const dt = dtMs / 1000;
    let shake = 0;
    if (this._shakeMs !== Infinity) {
      this._shakeMs += dtMs;
      const k = this._shakeMs / BOSSHEARTS.shakeMs;
      if (k >= 1) this._shakeMs = Infinity;
      else if (k > 0) shake = Math.sin(this._shakeMs / 24) * BOSSHEARTS.shakePx * (1 - k);
    }
    const pulse = lastHeartPulses(this._halves)
      ? 0.5 + 0.5 * Math.sin((this._clock / BOSSHEARTS.pulseMs) * Math.PI * 2)
      : 0;
    const unit = (BAKED_SCALE * this._layout.size) / (BOSS_HEART_HALF * 2 - 8);
    this._hearts.forEach((img, i) => {
      const due = this._due[i];
      if (due && this._clock >= due.at) {
        this._due[i] = null;
        this._shown[i] = due.to;
        img.setTexture(TEX[due.to]);
        this._pop[i] = 1;
        const at = this._slot(i);
        if (due.to !== 'full' || this._halves > 0) this._burst(at);
      }
      this._pop[i] = Math.max(0, (this._pop[i] ?? 0) - dt * 4);
      const p = this._slot(i);
      const last = pulse > 0 && this._shown[i] !== 'empty' && i === this._lastIndex();
      img
        .setPosition(p.x + shake, p.y)
        .setScale(unit * (1 + 0.45 * (this._pop[i] ?? 0) + (last ? 0.22 * pulse : 0)));
    });
    this._pairBursts();
    this._stepShards(dt);
    this._flying?.update(this._clock);
  }

  private _lastIndex(): number {
    for (let i = this._count - 1; i >= 0; i--) if (this._shown[i] !== 'empty') return i;
    return -1;
  }

  private _stepShards(dt: number): void {
    for (const s of this._shards) {
      if (s.ms === Infinity) continue;
      s.ms += dt * 1000;
      if (s.ms >= SHARD_LIFE_MS) {
        s.ms = Infinity;
        s.img.setVisible(false);
        continue;
      }
      s.vy += 600 * dt;
      s.img.x += s.vx * dt;
      s.img.y += s.vy * dt;
      s.img.setAlpha(1 - s.ms / SHARD_LIFE_MS);
    }
  }

  /** The row is put away (the boss is gone). */
  hide(): void {
    this._on = false;
    this._halves = -1;
    this._pairAt = Infinity;
    this._shakeMs = Infinity;
    for (const h of this._hearts) h.setVisible(false);
    for (const s of this._shards) {
      s.ms = Infinity;
      s.img.setVisible(false);
    }
    this._due.fill(null);
    this._flying?.hide();
    this._gone = 0;
  }

  destroy(): void {
    if (bossRead.row === this) bossRead.row = null;
    this._flying?.destroy();
    for (const o of [...this._hearts, ...this._shards.map((s) => s.img)]) o.destroy();
  }
}
