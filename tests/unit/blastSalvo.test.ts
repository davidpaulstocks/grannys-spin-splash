import { describe, expect, it } from 'vitest';

import { BLAST } from '../../src/scenes/carnival/charge/charge.data';
import { blastShape, type BlastShape } from '../../src/scenes/carnival/charge/chargeRules';
import { SALVO } from '../../src/scenes/carnival/charge/salvo/salvo.data';
import { swellAt } from '../../src/scenes/carnival/charge/salvo/pressure';
import {
  fanHalf,
  planSalvo,
  popDelay,
  salvoOf,
  type SalvoOrder,
} from '../../src/scenes/carnival/charge/salvo/salvoRules';

const UP = -Math.PI / 2;
const muzzle = { x: 640, y: 640 };

function shape(share: number): BlastShape {
  const s = blastShape(share, 300, 560, 1280, 720);
  if (!s) throw new Error('no shape');
  return s;
}

function order(share: number, more: Partial<SalvoOrder> = {}): SalvoOrder {
  const s = shape(share);
  const marks = [200, 260, 330, 420].map((up, i) => ({
    x: 560 + i * 50,
    y: muzzle.y - up,
    delayMs: popDelay(up, s.length),
  }));
  return { muzzle, angle: UP, shape: s, seen: 520, marks, boss: null, low: false, ...more };
}

describe('salvoOf', () => {
  it('throws more and bigger bombs the longer it is held', () => {
    let last = salvoOf(0.12, false);
    expect(last.count).toBe(2);
    for (let s = 0.13; s <= 1; s += 0.01) {
      const now = salvoOf(s, false);
      expect(now.count).toBeGreaterThanOrEqual(last.count);
      expect(now.size).toBeGreaterThanOrEqual(last.size);
      last = now;
    }
    expect(salvoOf(0.5, false).count).toBe(6);
    expect(salvoOf(1, false)).toEqual({ count: 10, size: 1.8 });
  });

  it('never throws more than six on a phone', () => {
    for (let s = 0.12; s <= 1; s += 0.02) expect(salvoOf(s, true).count).toBeLessThanOrEqual(6);
    expect(salvoOf(1, true).count).toBe(6);
  });
});

describe('popDelay', () => {
  it('sweeps outward and ends within 120 ms of the plain sweep', () => {
    let last = -1;
    for (let at = 0; at <= 900; at += 30) {
      const d = popDelay(at, 800);
      expect(d).toBeGreaterThanOrEqual(last);
      expect(d).toBeLessThanOrEqual(BLAST.sweepMs + 120);
      last = d;
    }
  });
});

describe('planSalvo', () => {
  it('lands the aimed bombs on what pops, exactly as it pops', () => {
    const o = order(1);
    const plan = planSalvo(o);
    expect(plan).toHaveLength(10);
    const hits = plan.filter((b) => b.onMark);
    expect(hits.length).toBeGreaterThan(1);
    for (const b of hits) {
      const m = o.marks.find((q) => q.x === b.x && q.y === b.y);
      expect(b.leaveMs + b.flyMs).toBeCloseTo(m?.delayMs ?? -1);
      expect(b.flyMs).toBeGreaterThanOrEqual(SALVO.minFlyMs);
    }
    // No two bombs go for the same thing.
    expect(new Set(hits.map((b) => `${b.x},${b.y}`)).size).toBe(hits.length);
  });

  it('lets them leave one after another and keeps the rest inside the fan and on the screen', () => {
    for (const low of [false, true]) {
      const o = order(1, { marks: [], low });
      const plan = planSalvo(o);
      const gap = low ? SALVO.staggerLowMs : SALVO.staggerMs;
      plan.forEach((b, i) => {
        expect(b.leaveMs).toBe(i * gap);
        const off = Math.abs(Math.atan2(b.y - muzzle.y, b.x - muzzle.x) - UP);
        expect(off).toBeLessThanOrEqual(fanHalf(o.shape) + 1e-6);
        expect(muzzle.y - b.y).toBeLessThanOrEqual(o.seen);
      });
      const xs = plan.map((b) => b.x);
      expect(Math.min(...xs)).toBeLessThan(muzzle.x);
      expect(Math.max(...xs)).toBeGreaterThan(muzzle.x);
    }
  });

  it('sends the lead bomb at a boss in the way, landing with the blow', () => {
    const boss = { x: 640, y: 240, r: 100, delayMs: 180 };
    const plan = planSalvo(order(1, { boss }));
    expect(plan[0]).toMatchObject({ x: 640, y: 240, onMark: true });
    expect((plan[0]?.leaveMs ?? 0) + (plan[0]?.flyMs ?? 0)).toBe(180);
    const near = plan.filter((b) => Math.hypot(b.x - 640, b.y - 240) <= 100);
    expect(near.length).toBeGreaterThanOrEqual(5);
  });
});

describe('the pouch balloon', () => {
  it('swells with the pressure', () => {
    expect(swellAt(0, 0)).toBe(1);
    expect(swellAt(0.5, 0)).toBeGreaterThan(1.3);
    expect(swellAt(0.99, 0)).toBeGreaterThan(swellAt(0.5, 0));
  });
});
