/**
 * The strike's water-lightning chain: from the creature the bomb hit it leaps to the nearest creature within
 * reach, and on, one arc at a time, each creature hit in turn (paying a little more each leap). Only a super
 * strike starts one. Arcs are drawn by one Graphics that is only drawn while an arc is alive.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { Bolt, Hittable } from '../controls/fire.types';
import type { ScenePieces } from '../sceneHosts';
import { CHAIN } from './bigcharge.data';
import { BigParticles } from './BigParticles';
import { chainEnd, chainTargets, hopPay, hopTimes, reachFor, type ChainSpot } from './chainRules';
import { chainBusyFor } from './chainSeam';

interface Arc {
  readonly pts: { x: number; y: number }[];
  age: number;
}

const GOLD = '#FFC93C';

const plainTarget = (h: Hittable): boolean => {
  const t = h.ref as CarnivalTarget | null;
  return h.kind === 'target' && !!t && !t.isBoss;
};

/** A creature the chain may leap to: not the boss, and one water can hit now (not hidden, ghosted or already popping). */
const solidTarget = (h: Hittable): boolean => plainTarget(h) && (h.ref as CarnivalTarget).solid;

/** What the last chain did (the dev read-out): creatures leapt to, and the ids in order. */
export const lastChain: { hops: number; ids: number[]; info: string } = {
  hops: 0,
  ids: [],
  info: '',
};

export class BigChain {
  private readonly _g: Phaser.GameObjects.Graphics;
  private readonly _arcs: Arc[] = [];
  private _timers: Phaser.Time.TimerEvent[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: Pick<ScenePieces, 'fx' | 'hits' | 'fire'>,
    private readonly _bits: BigParticles,
  ) {
    this._g = _scene.add.graphics().setDepth(CHAIN.depth).setVisible(false);
  }

  /** The landing of super bomb `b`: plan the leaps from the creature it hit and play them out. Returns how many creatures it will leap to. */
  start(b: Bolt): number {
    const host = this._p.fire().host;
    const things = host.hittables();
    const first = [...b.hits]
      .map((id) => things.find((h) => h.id === id))
      .find((h) => h && plainTarget(h));
    if (!first) {
      lastChain.hops = -1;
      return 0;
    }
    const spots: ChainSpot[] = things
      .filter(solidTarget)
      .map((h) => ({ id: h.id, x: h.x, y: h.y, r: h.r }));
    const list = chainTargets(first, spots, b.hits, reachFor(view.portrait));
    lastChain.info = `first ${Math.round(first.x)},${Math.round(first.y)} hit ${b.hits.size} spots ${spots.map((s) => `${Math.round(s.x)},${Math.round(s.y)}`).join(' ')}`;
    lastChain.hops = list.length;
    lastChain.ids = list.map((s) => s.id);
    if (list.length === 0) return 0;
    chainBusyFor(chainEnd(list.length) + 80);
    const times = hopTimes(list.length);
    let from: { x: number; y: number } = first;
    list.forEach((s, k) => {
      const origin = from;
      from = s;
      this._timers.push(
        this._scene.time.delayedCall(times[k], () => this._hop(b, s.id, origin, k)),
      );
    });
    const last = list[list.length - 1];
    this._timers.push(
      this._scene.time.delayedCall(times[list.length - 1] + CHAIN.arcMs * 0.6, () =>
        this._flourish(last.x, last.y, list.length),
      ),
    );
    return list.length;
  }

  private _hop(b: Bolt, id: number, from: { x: number; y: number }, k: number): void {
    const p = this._p;
    const h = p
      .fire()
      .host.hittables()
      .find((q) => q.id === id);
    if (!h || !solidTarget(h)) return;
    this._arc(from, h);
    const hits = p.hits();
    const was = hits.payScale;
    hits.payScale = was * hopPay(k);
    try {
      p.fire().host.onHit(h, { ...b, hits: new Set(b.hits) }, 0, h.x, h.y);
    } finally {
      hits.payScale = was;
    }
    b.hits.add(id);
    p.fx().float(h.x, h.y - h.r - 24, `x${k + 2}`, GOLD, false);
    const n = lightFx() ? 6 : 14;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 140 + Math.random() * 260;
      this._bits.emit(h.x, h.y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 100,
        g: 700,
        lifeMs: 360,
        s0: 0.34,
        s1: 0.06,
        tint: i % 3 === 0 ? 0xffffff : 0x9fe0ff,
      });
    }
    if (!lightFx()) this._scene.cameras.main.shake(70, 0.004, true);
  }

  private _arc(from: { x: number; y: number }, to: { x: number; y: number }): void {
    const n = CHAIN.arcSegments;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const pts = [{ x: from.x, y: from.y }];
    for (let i = 1; i < n; i++) {
      const j = (Math.random() - 0.5) * 2 * CHAIN.arcJitterPx * Math.sin((i / n) * Math.PI);
      pts.push({ x: from.x + (dx * i) / n + nx * j, y: from.y + (dy * i) / n + ny * j });
    }
    pts.push({ x: to.x, y: to.y });
    this._arcs.push({ pts, age: 0 });
  }

  private _flourish(x: number, y: number, n: number): void {
    const fx = this._p.fx();
    fx.float(x, y - 60, `CHAIN x${n + 1}!`, GOLD, true);
    fx.coins(x, y, lightFx() ? 6 : 14, 0);
    for (let i = 0; i < (lightFx() ? 10 : 24); i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 200 + Math.random() * 380;
      this._bits.emit(x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 140,
        g: 800,
        lifeMs: 560,
        s0: 0.4,
        s1: 0.08,
        tint: i % 2 ? 0xffd25a : 0xffffff,
      });
    }
    if (!lightFx()) this._scene.cameras.main.shake(120, 0.007, true);
  }

  update(dtMs: number): void {
    if (this._arcs.length === 0) return void this._g.setVisible(false);
    const g = this._g.setVisible(true).clear();
    const [w0, w1, w2] = CHAIN.arcWidths;
    for (let i = this._arcs.length - 1; i >= 0; i--) {
      const a = this._arcs[i];
      a.age += dtMs;
      const t = a.age / CHAIN.arcMs;
      if (t >= 1) {
        this._arcs.splice(i, 1);
        continue;
      }
      const alpha = 1 - t * t;
      const flick = 0.75 + 0.25 * Math.sin(a.age * 0.09);
      for (const [w, col, al] of [
        [w0, 0x4db3e5, 0.45],
        [w1, 0xffd25a, 0.9],
        [w2, 0xffffff, 1],
      ] as const) {
        g.lineStyle(w, col, al * alpha * flick);
        g.beginPath();
        g.moveTo(a.pts[0].x, a.pts[0].y);
        for (let q = 1; q < a.pts.length; q++) g.lineTo(a.pts[q].x, a.pts[q].y);
        g.strokePath();
      }
    }
  }

  clear(): void {
    for (const t of this._timers) t.remove(false);
    this._timers = [];
    this._arcs.length = 0;
    this._g.clear().setVisible(false);
  }

  destroy(): void {
    this.clear();
    this._g.destroy();
  }
}
