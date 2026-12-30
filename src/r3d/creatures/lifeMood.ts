/** The crowd's moods and the species' idles (pure, unit-tested): who flinches when a neighbour is hit, cheers on a chain, looks to the villain and scatters when he roars. Only poses change: nobody's place or hit circle does. */

import { IDLES, MOOD, type IdleStyle } from './lifeMood.data';

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const TAU = Math.PI * 2;

/** Added to a creature's pose. */
export interface Extra {
  yaw: number;
  pitch: number;
  roll: number;
  /** Share of its size. */
  rise: number;
  swing: number;
}

export const blankExtra = (): Extra => ({ yaw: 0, pitch: 0, roll: 0, rise: 0, swing: 0 });

interface Hit {
  x: number;
  at: number;
  force: number;
}

export interface Watched {
  readonly key: object;
  readonly x: number;
  readonly squash: number;
  readonly flung: boolean;
  /** The villain, and whether he is winding up. */
  readonly boss: boolean;
  readonly winding: boolean;
}

/** The crowd's memory of what has just happened to it. */
export class CrowdMood {
  now = 0;
  private _hits: Hit[] = [];
  private _prev = new WeakMap<object, number>();
  private _cheerTo = -1;
  private _chain: number[] = [];
  private _bossWas = false;
  private _lookX: number | null = null;
  private _lookTo = -1;
  private _scareAt = -1;
  private _scareX = 0;
  /** Counts for the probe. */
  readonly seen = { hits: 0, cheers: 0, scares: 0, looks: 0 };

  constructor(private readonly _low = false) {}

  /** One frame: reads who was hit or is winding up. */
  update(list: readonly Watched[], dt: number): void {
    this.now += dt;
    const t = this.now;
    let boss: Watched | null = null;
    for (const w of list) {
      const was = this._prev.get(w.key) ?? 0;
      const fresh = w.squash - was > MOOD.hitRise || (w.flung && was < 0.99 && w.squash >= 0.99);
      this._prev.set(w.key, w.squash);
      if (w.boss) boss = w;
      if (fresh) this._hit(w.x, w.flung ? 1.3 : 1, t);
    }
    const winding = !!boss?.winding;
    if (boss && winding) {
      this._lookX = boss.x;
      this._lookTo = t + MOOD.lookS;
      if (!this._bossWas) this.seen.looks++;
    }
    if (boss && this._bossWas && !winding) {
      this._scareAt = t;
      this._scareX = boss.x;
      this.seen.scares++;
    }
    this._bossWas = winding;
    const keep = this._low ? MOOD.eventsMaxLow : MOOD.eventsMax;
    this._hits = this._hits.filter((h) => t - h.at < MOOD.flinchS + 0.3).slice(-keep);
  }

  private _hit(x: number, force: number, t: number): void {
    this.seen.hits++;
    this._hits.push({ x, at: t, force });
    this._chain = this._chain.filter((c) => t - c < MOOD.chainWindowS);
    this._chain.push(t);
    if (this._chain.length >= MOOD.chainHits) {
      const more = (this._chain.length - MOOD.chainHits) * MOOD.cheerMoreS;
      if (t >= this._cheerTo) this.seen.cheers++;
      this._cheerTo = Math.min(t + MOOD.cheerS + more, t + MOOD.cheerMaxS);
    }
  }

  /** Whether a cheer is on. */
  get cheering(): boolean {
    return this.now < this._cheerTo;
  }

  /** What the mood adds to the one at `x` (fills `o`). `phase` is the creature's own 0..1, so a crowd is never in step. */
  react(x: number, phase: number, o: Extra): Extra {
    const t = this.now;
    o.yaw = o.pitch = o.roll = o.rise = o.swing = 0;
    for (const h of this._hits) {
      const d = Math.abs(x - h.x);
      if (d < 4 || d > MOOD.flinchReach) continue;
      const age = t - h.at - d * MOOD.rippleSPerPx - phase * 0.06;
      if (age < 0 || age > MOOD.flinchS) continue;
      const k = (1 - d / MOOD.flinchReach) * (1 - age / MOOD.flinchS) * h.force;
      const away = x > h.x ? 1 : -1;
      o.roll += away * MOOD.flinchRoll * k;
      o.pitch += MOOD.flinchPitch * k;
      o.yaw += -away * 0.3 * k;
      o.rise += MOOD.flinchHop * k * Math.sin((age / MOOD.flinchS) * Math.PI);
    }
    if (this.cheering) {
      const left = clamp((this._cheerTo - t) / MOOD.cheerS, 0, 1);
      const beat = (t * MOOD.cheerHz + phase) * TAU;
      o.rise += Math.abs(Math.sin(beat * 0.5)) * MOOD.cheerHop * left;
      o.roll += Math.sin(beat * 0.5 + 1) * MOOD.cheerRoll * left;
      o.swing += Math.sin(beat) * MOOD.cheerSwing * left;
    }
    if (this._lookX !== null && t < this._lookTo) {
      const k = clamp((this._lookTo - t) / MOOD.lookS, 0, 1);
      o.yaw += MOOD.lookYaw * clamp((this._lookX - x) / MOOD.lookAt, -1, 1) * k;
    }
    const sa = t - this._scareAt - phase * 0.1;
    if (this._scareAt >= 0 && sa >= 0 && sa < MOOD.scareS) {
      const k = 1 - sa / MOOD.scareS;
      const away = x >= this._scareX ? 1 : -1;
      o.roll += away * MOOD.scareRoll * k + Math.sin(sa * MOOD.scareShakeHz * TAU) * MOOD.scareShake * k;
      o.pitch += MOOD.scarePitch * k;
      o.yaw += -away * 0.5 * k;
      o.rise += MOOD.scareHop * k * Math.abs(Math.sin(sa * 9 + phase * 5));
      o.swing += k * 1.2;
    }
    return o;
  }
}

/** The species' idle: a short burst every few seconds, never the whole crowd at once. `still` is 0 to 1 (1: standing). */
export function idleExtra(style: IdleStyle, tS: number, phase: number, still: number, o: Extra): Extra {
  const s = IDLES[style];
  const u = (((tS / s.every + phase * 7.31) % 1) + 1) % 1;
  const gate = u < s.burst ? Math.sin((u / s.burst) * Math.PI) ** 2 : 0;
  const w = gate * clamp(still, 0, 1);
  const wave = Math.sin((tS * s.hz + phase * 3) * TAU);
  const sign = Math.floor(tS / s.every + phase * 7.31) % 2 === 0 ? 1 : -1;
  o.yaw += s.yaw * w * (style === 'peek' ? sign : wave);
  o.pitch += s.pitch * w * (style === 'sniff' ? Math.abs(wave) : wave);
  o.roll += s.roll * w * wave;
  o.rise += s.rise * w * Math.abs(wave);
  return o;
}

/** The springy settle after a hit: `sinceS` is the seconds since it was struck. */
export function recoverExtra(sinceS: number, dir: number, o: Extra): Extra {
  if (sinceS < 0 || sinceS > MOOD.recoverS) return o;
  const k = Math.exp((-3 * sinceS) / MOOD.recoverS) * Math.sin(sinceS * MOOD.recoverHz * TAU);
  o.pitch -= MOOD.recoverPitch * k;
  o.roll += MOOD.recoverRoll * k * dir;
  return o;
}

/** Motion variance probe (test builds): per creature, how its pose moves over a stretch. */
export class MotionProbe {
  private readonly _by = new Map<number, { n: number; mean: number[]; m2: number[]; clips: Set<string> }>();
  /** Samples [yaw, pitch, roll, x, y] for creature `id`. */
  sample(id: number, v: readonly number[]): void {
    let r = this._by.get(id);
    if (!r) this._by.set(id, (r = { n: 0, mean: v.map(() => 0), m2: v.map(() => 0), clips: new Set() }));
    r.n++;
    v.forEach((x, i) => {
      const d = x - (r.mean[i] ?? 0);
      r.mean[i] = (r.mean[i] ?? 0) + d / r.n;
      r.m2[i] = (r.m2[i] ?? 0) + d * (x - (r.mean[i] ?? 0));
    });
  }
  clip(id: number, name: string): void {
    this._by.get(id)?.clips.add(name);
  }
  reset(): void {
    this._by.clear();
  }
  report(): { creatures: number; sd: number[]; clips: string[] } {
    const rows = [...this._by.values()].filter((r) => r.n > 20);
    const sd = [0, 1, 2, 3, 4].map((i) => {
      const s = rows.map((r) => Math.sqrt((r.m2[i] ?? 0) / r.n));
      return s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
    });
    return { creatures: rows.length, sd, clips: [...new Set(rows.flatMap((r) => [...r.clips]))].sort() };
  }
}
