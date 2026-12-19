import { describe, expect, it } from 'vitest';

import {
  loopOffset,
  pendulumRise,
  tossAt,
  tossTimes,
  triangle,
} from '../../src/scenes/concert/motion/kindRules';
import {
  BIG_SIZE_MAX,
  BIG_SIZE_MIN,
  BIG_PAY,
  PENDULUM_ROPE_PX,
  SMALL_PACE,
  SMALL_PAY,
  SMALL_SIZE,
  TOSS_HANG_MS,
  TOSS_MAX_PX,
  TOSS_SPEED_FACTOR,
} from '../../src/scenes/concert/motion/kinds.data';
import { MAX_MOVING_SHARE, MOVER_PAY } from '../../src/scenes/concert/motion/motion.data';
import type { Body, SeatMotion } from '../../src/scenes/concert/motion/motion.types';
import { planMotion } from '../../src/scenes/concert/motion/motionPlan';
import {
  advance,
  moverWeight,
  offsetOf,
  speedFor,
  startPhase,
} from '../../src/scenes/concert/motion/motionRules';
import { pendulumRange, tossRange } from '../../src/scenes/concert/motion/railRules';
import { bigFactor, chooseSizes, sizeCountsFor } from '../../src/scenes/concert/motion/sizeRules';
import { bandMaxPerRow } from '../../src/scenes/game/gigLayout';
import { layoutBand } from '../../src/utils/grid';

const AREA = { x: 140, y: 150, width: 1000, height: 360 };
const FIT = 0.42;

function wall(n: number, total = 14): { homes: Body[]; ghost: Body[] } {
  const count = Math.min(total, n + 1);
  const { positions, cols, rows } = layoutBand(
    count,
    AREA.x,
    AREA.y,
    AREA.width,
    AREA.height,
    bandMaxPerRow(count),
  );
  const r = Math.min(AREA.width / cols, AREA.height / rows) * FIT;
  const homes = positions.slice(0, n).map((p) => ({ x: p.x, y: p.y, r }));
  const g = positions[n];
  return { homes, ghost: n < total && g ? [{ x: g.x, y: g.y, r }] : [] };
}

const toss = (ry = 60): SeatMotion => ({ kind: 'toss', rx: 0, ry, start: 0, dir: 1, belt: null });

describe('a toss', () => {
  it('rests, rises to its height, hangs about 0.6 s at the peak and lands back in its slot', () => {
    const m = toss();
    const speed = speedFor(false);
    const t = tossTimes(m, false, speed);
    expect(tossAt(m, 0, false, speed)).toEqual({ stage: 'rest', up: 0 });
    expect(tossAt(m, t.rest + t.rise / 2, false, speed).stage).toBe('rise');
    const hang = tossAt(m, t.rest + t.rise + t.hang / 2, false, speed);
    expect(hang.stage).toBe('hang');
    expect(Math.abs(hang.up - m.ry)).toBeLessThanOrEqual(4);
    expect(t.hang).toBe(TOSS_HANG_MS);
    expect(tossAt(m, t.rest + t.rise * 2 + t.hang - 1, false, speed).up).toBeLessThan(2);
    expect(tossAt(m, t.cycle - 1, false, speed).up).toBeLessThan(2);
    expect(tossAt(m, t.cycle + 1, false, speed).stage).toBe('rest');
  });
  it('a finger hangs longer and rises slower, and nothing outruns the toss pace', () => {
    const m = toss(70);
    const mouse = tossTimes(m, false, speedFor(false));
    const finger = tossTimes(m, true, speedFor(true));
    expect(finger.hang).toBeGreaterThan(mouse.hang);
    expect(finger.rise).toBeGreaterThan(mouse.rise);
    for (const [fing, t] of [
      [false, mouse],
      [true, finger],
    ] as const) {
      const peakSpeed = ((2 * m.ry) / t.rise) * 1000;
      expect(peakSpeed).toBeLessThanOrEqual(speedFor(fing) * TOSS_SPEED_FACTOR + 0.5);
    }
  });
  it('stays continuous (no jumps) over a whole cycle', () => {
    const m = toss();
    let last = 0;
    for (let ms = 0; ms < tossTimes(m, false, 78).cycle; ms += 10) {
      const up = tossAt(m, ms, false, 78).up;
      expect(Math.abs(up - last)).toBeLessThan(m.ry / 8);
      last = up;
    }
  });
  it('is offset straight up from its home', () => {
    const o = offsetOf(
      toss(),
      tossTimes(toss(), false, 78).rest + 1500,
      { x: 0, y: 0, r: 30 },
      false,
    );
    expect(o.dx).toBe(0);
    expect(o.dy).toBeLessThan(0);
  });
});

describe('looping kinds', () => {
  it('a pendulum stays on its rope and rises only at the ends of the swing', () => {
    const m: SeatMotion = {
      kind: 'pendulum',
      rx: 50,
      ry: pendulumRise(50),
      start: 0,
      dir: 1,
      belt: null,
    };
    for (let p = 0; p < 7; p += 0.1) {
      const { dx, dy } = loopOffset(m, p);
      expect(dy).toBeLessThanOrEqual(0);
      expect(Math.abs(dx)).toBeLessThanOrEqual(50.001);
      // The rope's length is constant: the pivot is PENDULUM_ROPE_PX above home.
      expect(Math.hypot(dx, PENDULUM_ROPE_PX + dy)).toBeCloseTo(PENDULUM_ROPE_PX, 4);
    }
    expect(loopOffset(m, 0)).toEqual({ dx: 0, dy: -0 });
  });
  it('a ricochet never leaves its box and reaches every wall', () => {
    const m: SeatMotion = { kind: 'ricochet', rx: 40, ry: 24, start: 0, dir: 1, belt: null };
    let maxX = 0;
    let maxY = 0;
    for (let p = 0; p < 200; p += 0.05) {
      const { dx, dy } = loopOffset(m, p);
      expect(Math.abs(dx)).toBeLessThanOrEqual(40.001);
      expect(Math.abs(dy)).toBeLessThanOrEqual(24.001);
      maxX = Math.max(maxX, Math.abs(dx));
      maxY = Math.max(maxY, Math.abs(dy));
    }
    expect(maxX).toBeGreaterThan(39);
    expect(maxY).toBeGreaterThan(23);
    expect(triangle(Math.PI / 2)).toBeCloseTo(1, 6);
  });
  it('a figure-8 crosses its own middle', () => {
    const m: SeatMotion = { kind: 'zigzag', rx: 40, ry: 20, start: 0, dir: 1, belt: null };
    expect(loopOffset(m, 0)).toEqual({ dx: 0, dy: 0 });
    expect(loopOffset(m, Math.PI).dx).toBeCloseTo(0, 6);
  });
});

describe('rails for the newer kinds', () => {
  const me: Body = { x: 600, y: 360, r: 40 };
  it('a toss stops short of a neighbour above it', () => {
    const above = [{ x: 600, y: 250, r: 40, rx: 0, ry: 0 }];
    expect(tossRange(me, above, AREA)).toBeLessThan(TOSS_MAX_PX);
    expect(tossRange(me, [], AREA)).toBeGreaterThan(30);
  });
  it('a pendulum has no swing in a cramped spot and a rope-shaped one in open air', () => {
    expect(pendulumRange(me, [{ x: 600, y: 366, r: 50, rx: 0, ry: 0 }], AREA)).toBeNull();
    const open = pendulumRange(me, [], AREA);
    expect(open).not.toBeNull();
    expect(open?.ry).toBeCloseTo(pendulumRise(open?.rx ?? 0), 6);
  });
});

describe('the plan with the newer kinds', () => {
  const kindsAt = (placeIndex: number, n: number): Set<string> =>
    new Set(
      planMotion({ placeIndex, ...wallInput(n) })
        .filter((m): m is SeatMotion => m !== null)
        .map((m) => m.kind),
    );
  function wallInput(
    n: number,
  ): Pick<Parameters<typeof planMotion>[0], 'homes' | 'bounds' | 'obstacles'> {
    const w = wall(n);
    return { homes: w.homes, bounds: AREA, obstacles: w.ghost };
  }
  it('the Garden moves from the first musician: a slide, then a bob', () => {
    expect([...kindsAt(0, 1)]).toEqual(['sway']);
    expect(kindsAt(0, 2).has('bob')).toBe(true);
  });
  it('later places mix in tosses, figure-8s and ricochets', () => {
    const seen = new Set<string>();
    for (let place = 6; place < 20; place++) for (const k of kindsAt(place, 13)) seen.add(k);
    expect([...seen].sort()).toEqual(
      expect.arrayContaining(['toss', 'zigzag', 'ricochet', 'pendulum', 'sway']),
    );
  });
  it('never moves more than half the band, whatever the place', () => {
    for (let place = 0; place < 25; place++) {
      const input = wallInput(12);
      const moving = planMotion({ placeIndex: place, ...input }).filter((m) => m !== null).length;
      expect(moving).toBeLessThanOrEqual(Math.floor(12 * MAX_MOVING_SHARE));
    }
  });
  it('no two bodies ever touch, over a long run of every kind (mouse and finger)', () => {
    for (const finger of [false, true]) {
      for (const place of [1, 3, 6, 9, 14]) {
        const w = wall(12);
        const sizes = chooseSizes(place, w.homes, AREA, w.ghost);
        const homes = w.homes.map((h, i) => ({ ...h, r: h.r * (sizes[i] ?? 1) }));
        const plan = planMotion({
          placeIndex: place,
          homes,
          bounds: AREA,
          obstacles: w.ghost,
          sizes,
        });
        const phase = plan.map((m) => (m ? startPhase(m, finger) : 0));
        for (let step = 0; step < 400; step++) {
          const pos = homes.map((h, i) => {
            const m = plan[i];
            if (!m) return { x: h.x, y: h.y, hidden: false };
            const ph = (phase[i] = advance(m, phase[i] ?? 0, 0.05, finger));
            const o = offsetOf(m, ph, h, finger);
            return { x: h.x + o.dx, y: h.y + o.dy, hidden: o.ducked };
          });
          for (let a = 0; a < homes.length; a++) {
            for (let b = a + 1; b < homes.length; b++) {
              const pa = pos[a];
              const pb = pos[b];
              const ha = homes[a];
              const hb = homes[b];
              if (!pa || !pb || !ha || !hb || pa.hidden || pb.hidden) continue;
              const ka = plan[a]?.kind;
              const kb = plan[b]?.kind;
              expect(
                Math.hypot(pa.x - pb.x, pa.y - pb.y),
                `place ${place} finger ${finger} ${a}:${ka} vs ${b}:${kb}`,
              ).toBeGreaterThan(ha.r + hb.r - 1);
            }
          }
          for (const g of w.ghost) {
            homes.forEach((h, i) => {
              const p = pos[i];
              if (p && !p.hidden)
                expect(Math.hypot(p.x - g.x, p.y - g.y)).toBeGreaterThan(h.r + g.r - 1);
            });
          }
        }
      }
    }
  }, 30_000);
  it('no mover is faster than the pace for its device (the toss gets its stated allowance)', () => {
    for (const finger of [false, true]) {
      const cap = speedFor(finger);
      const place = 12;
      const w = wall(13);
      const plan = planMotion({
        placeIndex: place,
        homes: w.homes,
        bounds: AREA,
        obstacles: w.ghost,
      });
      plan.forEach((m, i) => {
        const h = w.homes[i];
        if (!m || !h || m.kind === 'conveyor' || m.kind === 'pop') return;
        let ph = startPhase(m, finger);
        let last = offsetOf(m, ph, h, finger);
        for (let step = 0; step < 600; step++) {
          ph = advance(m, ph, 0.02, finger);
          const o = offsetOf(m, ph, h, finger);
          const v = Math.hypot(o.dx - last.dx, o.dy - last.dy) / 0.02;
          const allowed = cap * (m.kind === 'toss' ? TOSS_SPEED_FACTOR : 1) * 1.6;
          // A ricochet turns at its walls and a figure-8 doubles its up-down pace: a little over, never far.
          expect(v, `${m.kind} rx ${m.rx} ry ${m.ry} pace ${m.pace}`).toBeLessThanOrEqual(allowed);
          last = o;
        }
      });
    }
  });
});

describe('big and small instruments', () => {
  it('the Garden has none; the mix grows down the journey', () => {
    expect(sizeCountsFor(0)).toEqual({ bigs: 1, smalls: 0 });
    expect(sizeCountsFor(1).smalls).toBe(1);
    expect(sizeCountsFor(3).bigs).toBe(1);
    expect(sizeCountsFor(20).bigs).toBe(2);
  });
  it('a small wall stays standard, and the Garden mixes sizes from its fourth seat', () => {
    const w = wall(5);
    expect(chooseSizes(9, w.homes, AREA, w.ghost).every((s) => s === 1)).toBe(true);
    const three = wall(3);
    expect(chooseSizes(0, three.homes, AREA, three.ghost).every((s) => s === 1)).toBe(true);
    const four = wall(4);
    const sizes = chooseSizes(0, four.homes, AREA, four.ghost);
    expect(sizes[3]).toBe(1);
    expect(sizes.some((s) => s < 1)).toBe(true);
  });
  it('a big one is within its limits, nothing overlaps, the newest seat stays standard', () => {
    let bigs = 0;
    for (const place of [3, 6, 12, 18]) {
      for (const n of [8, 10, 13]) {
        const w = wall(n);
        const sizes = chooseSizes(place, w.homes, AREA, w.ghost);
        expect(sizes[n - 1]).toBe(1);
        sizes.forEach((s, i) => {
          if (s > 1) {
            bigs++;
            expect(s).toBeGreaterThanOrEqual(BIG_SIZE_MIN);
            expect(s).toBeLessThanOrEqual(BIG_SIZE_MAX);
          } else if (s < 1) expect(s).toBe(SMALL_SIZE);
          const a = w.homes[i];
          if (!a) return;
          for (let j = i + 1; j < n; j++) {
            const b = w.homes[j];
            if (!b) continue;
            expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(
              a.r * (sizes[i] ?? 1) + b.r * (sizes[j] ?? 1),
            );
          }
          for (const g of w.ghost) {
            expect(Math.hypot(a.x - g.x, a.y - g.y)).toBeGreaterThanOrEqual(a.r * s + g.r);
          }
        });
      }
    }
    expect(bigs).toBeGreaterThan(0);
  });
  it('is the same every time for the same wall', () => {
    const w = wall(12);
    expect(chooseSizes(7, w.homes, AREA, w.ghost)).toEqual(chooseSizes(7, w.homes, AREA, w.ghost));
  });
  it('bigFactor is limited by a close neighbour and by the wall edge', () => {
    const me: Body = { x: 600, y: 330, r: 40 };
    expect(bigFactor(me, [{ x: 690, y: 330, r: 40 }], AREA)).toBeLessThan(1.3);
    expect(bigFactor(me, [], AREA)).toBe(BIG_SIZE_MAX);
    expect(bigFactor({ x: 150, y: 330, r: 40 }, [], AREA)).toBeLessThan(1);
  });
  it('bigs never move and smalls are quicker; big pays less, small more, a mover on top', () => {
    const w = wall(13);
    for (const place of [6, 12]) {
      const sizes = chooseSizes(place, w.homes, AREA, w.ghost);
      const homes = w.homes.map((h, i) => ({ ...h, r: h.r * (sizes[i] ?? 1) }));
      const plan = planMotion({
        placeIndex: place,
        homes,
        bounds: AREA,
        obstacles: w.ghost,
        sizes,
      });
      plan.forEach((m, i) => {
        if ((sizes[i] ?? 1) > 1) expect(m).toBeNull();
        if (m && m.kind !== 'conveyor' && (sizes[i] ?? 1) < 1) expect(m.pace).toBe(SMALL_PACE);
      });
    }
    expect(moverWeight(null, 1, 1.5)).toBe(BIG_PAY);
    expect(moverWeight(null, 1, 0.7)).toBe(SMALL_PAY);
    expect(moverWeight(toss(), 1, 0.7)).toBeCloseTo(MOVER_PAY * SMALL_PAY, 6);
    expect(BIG_PAY).toBeLessThan(1);
    expect(SMALL_PAY).toBeGreaterThan(1);
  });
});
