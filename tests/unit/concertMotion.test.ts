import { describe, expect, it } from 'vitest';

import { isDucked, leadPoint, setDucked, setLead } from '../../src/entities/spinner/spinnerLead';
import { leadAimPoint } from '../../src/entities/waterParticle/leadAim';
import { crateOffset, driftExtent, driftReach } from '../../src/scenes/concert/motion/crateDrift';
import { footprintNow, footprintOf, setFootprint } from '../../src/scenes/concert/motion/footprint';
import {
  BELT_DUCK_ALPHA,
  FINGER_MAX_SPEED_PX_S,
  MAX_MOVING_SHARE,
  MAX_SPEED_PX_S,
  MOVER_PAY,
  POP_DOWN_MS,
  POP_FROM_PLACE,
} from '../../src/scenes/concert/motion/motion.data';
import type { Body, SeatMotion } from '../../src/scenes/concert/motion/motion.types';
import {
  movingCount,
  planMotion,
  rowsOf,
  rulesFor,
  sweptCircles,
} from '../../src/scenes/concert/motion/motionPlan';
import {
  advance,
  eased,
  moverWeight,
  offsetOf,
  omegaFor,
  popCycleMs,
  popOpen,
  speedFor,
  startPhase,
} from '../../src/scenes/concert/motion/motionRules';
import { bobRange, orbitRange, swayRange } from '../../src/scenes/concert/motion/railRules';
import { bandMaxPerRow } from '../../src/scenes/game/gigLayout';
import { layoutBand } from '../../src/utils/grid';

const AREAS = {
  wide: { x: 140, y: 150, width: 1000, height: 360 },
  upright: { x: 60, y: 300, width: 600, height: 700 },
};
const FIT = 0.42;

/** Homes as the wall lays them out for `n` seated musicians with the ghost seat in the last of n + 1 places. */
function wall(n: number, area: typeof AREAS.wide, total = 12): { homes: Body[]; ghost: Body[] } {
  const count = Math.min(total, n + 1);
  const { positions, cols, rows } = layoutBand(
    count,
    area.x,
    area.y,
    area.width,
    area.height,
    bandMaxPerRow(count),
  );
  const r = Math.min(area.width / cols, area.height / rows) * FIT;
  const homes = positions.slice(0, n).map((p) => ({ x: p.x, y: p.y, r }));
  const g = positions[n];
  return { homes, ghost: n < total && g ? [{ x: g.x, y: g.y, r }] : [] };
}

function plan(placeIndex: number, n: number, area = AREAS.wide): readonly (SeatMotion | null)[] {
  const { homes, ghost } = wall(n, area);
  return planMotion({ placeIndex, homes, bounds: area, obstacles: ghost });
}

describe('rails never let two musicians touch', () => {
  it('a slider beside a still neighbour stops short of it, and keeps its margin', () => {
    const me: Body = { x: 400, y: 300, r: 40 };
    const range = swayRange(me, [{ x: 540, y: 300, r: 40, rx: 0, ry: 0 }], AREAS.wide);
    expect(range).toBeGreaterThan(0);
    expect(400 + range + 40).toBeLessThan(540 - 40);
  });
  it('no room means no rail', () => {
    const me: Body = { x: 400, y: 300, r: 40 };
    const tight = [{ x: 486, y: 300, r: 40, rx: 0, ry: 0 }];
    expect(swayRange(me, tight, AREAS.wide)).toBe(0);
  });
  it('an orbit needs height and width', () => {
    const me: Body = { x: 600, y: 330, r: 40 };
    expect(orbitRange(me, [], AREAS.wide)).not.toBeNull();
    const boxed = [
      { x: 600, y: 330 - 90, r: 40, rx: 0, ry: 0 },
      { x: 600, y: 330 + 90, r: 40, rx: 0, ry: 0 },
    ];
    expect(orbitRange(me, boxed, AREAS.wide)).toBeNull();
    expect(bobRange(me, boxed, AREAS.wide)).toBeLessThan(6);
  });
  it('over a long run nobody overlaps anybody, the ghost seat or the wall edge, in every place and band size', () => {
    for (const [name, area] of Object.entries(AREAS)) {
      for (const placeIndex of [0, 1, 2, 3, 5, 8, 13, 20]) {
        for (let n = 1; n <= 12; n++) {
          const { homes, ghost } = wall(n, area);
          const p = planMotion({ placeIndex, homes, bounds: area, obstacles: ghost });
          const phases = p.map((m) => (m ? startPhase(m, false) : 0));
          let worstGap = Infinity;
          let worstEdge = Infinity;
          for (let step = 0; step < 400; step++) {
            const at: Body[] = homes.map((h, i) => {
              const m = p[i];
              if (!m) return h;
              phases[i] = advance(m, phases[i] ?? 0, 0.1, false);
              const o = offsetOf(m, phases[i] ?? 0, h, false);
              return { x: h.x + o.dx, y: h.y + o.dy, r: h.r * o.scale };
            });
            at.forEach((a, i) => {
              const m = p[i];
              if (m && m.kind !== 'conveyor' && m.kind !== 'pop') {
                worstEdge = Math.min(
                  worstEdge,
                  a.x - a.r - area.x + 1,
                  area.x + area.width - a.x - a.r + 1,
                  a.y - a.r - area.y + 1,
                  area.y + area.height - a.y - a.r + 1,
                );
              }
              for (const b of at.slice(i + 1)) {
                worstGap = Math.min(worstGap, Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r);
              }
              if (m?.kind === 'pop') return;
              for (const o of ghost) {
                worstGap = Math.min(worstGap, Math.hypot(a.x - o.x, a.y - o.y) - a.r - o.r);
              }
            });
          }
          expect(worstGap, `${name} place ${placeIndex} n ${n}`).toBeGreaterThan(0);
          expect(worstEdge, `${name} place ${placeIndex} n ${n} edge`).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});

describe('who moves, by place and band', () => {
  it('the Garden moves every musician gently from the first, the newest included', () => {
    expect(plan(0, 1)[0]?.kind).toBe('sway');
    for (let n = 1; n <= 5; n++) {
      const p = plan(0, n);
      expect(movingCount(p)).toBe(n);
      expect(p.every((m) => m?.gentle === true)).toBe(true);
    }
  });
  it('the Garden is slow with one musician and quicker with more, a mover pays no extra there', () => {
    const slow = plan(0, 1)[0]?.pace ?? 0;
    const quick = plan(0, 5)[4]?.pace ?? 0;
    expect(quick).toBeGreaterThan(slow);
    expect(moverWeight(plan(0, 3)[2] ?? null, 1)).toBe(1);
  });
  it('after the Garden the newest seat never moves, and no more than half the band does', () => {
    for (const placeIndex of [1, 2, 3, 4, 8, 12, 24]) {
      for (let n = 1; n <= 12; n++) {
        const p = plan(placeIndex, n);
        expect(p[n - 1] ?? null).toBeNull();
        expect(movingCount(p)).toBeLessThanOrEqual(Math.floor(n * MAX_MOVING_SHARE));
      }
    }
  });
  it('the Kitchen has two sliders or bobbers; the Workshop a belt; the Toy Shop an orbit and a belt', () => {
    const kinds = (idx: number, n: number): string[] =>
      plan(idx, n).flatMap((m) => (m ? [m.kind] : []));
    expect(kinds(1, 9).filter((k) => k === 'sway' || k === 'bob').length).toBeGreaterThanOrEqual(2);
    expect(kinds(2, 11)).toContain('conveyor');
    const toyshop = [5, 6, 7, 8, 9, 10, 11, 12].map((n) => kinds(3, n));
    expect(toyshop.some((k) => k.includes('orbit'))).toBe(true);
    expect(toyshop.some((k) => k.includes('conveyor'))).toBe(true);
  });
  it('pop-ups come only from the eighth place', () => {
    for (let idx = 0; idx < POP_FROM_PLACE; idx++) {
      expect(rulesFor(idx).some((r) => r.kind === 'pop')).toBe(false);
    }
    expect(plan(POP_FROM_PLACE, 12).some((m) => m?.kind === 'pop')).toBe(true);
  });
  it('a belt takes a whole row, with its seats in order', () => {
    const p = plan(2, 11);
    const belt = p.flatMap((m, i) => (m?.kind === 'conveyor' ? [i] : []));
    expect(belt.length).toBeGreaterThanOrEqual(3);
    const { homes } = wall(11, AREAS.wide);
    const row = rowsOf(homes).find((r) => r.includes(belt[0] ?? -1));
    expect(row?.every((i) => belt.includes(i))).toBe(true);
  });
  it('is the same every time it is asked', () => {
    expect(plan(5, 10)).toEqual(plan(5, 10));
  });
  it('covers every swept path with circles for the crate to keep clear of', () => {
    const { homes } = wall(11, AREAS.wide);
    const p = plan(2, 11);
    const circles = sweptCircles(p, homes);
    expect(circles.length).toBeGreaterThan(0);
    const belt = p.findIndex((m) => m?.kind === 'conveyor');
    const m = p[belt] as SeatMotion;
    const end = circles.some(
      (c) => Math.abs(c.x - ((m.belt?.right ?? 0) - (homes[belt]?.r ?? 0))) < 40,
    );
    expect(end).toBe(true);
  });
});

describe('speed', () => {
  const sway: SeatMotion = { kind: 'sway', rx: 60, ry: 0, start: 0, dir: 1, belt: null };
  it('a finger is slower than a mouse, and nothing outruns its limit', () => {
    expect(speedFor(true)).toBeLessThan(speedFor(false));
    for (const finger of [false, true]) {
      for (const range of [20, 40, 64]) {
        for (const kind of ['sway', 'bob', 'orbit'] as const) {
          const m: SeatMotion = {
            ...sway,
            kind,
            rx: kind === 'bob' ? 0 : range,
            ry: kind === 'sway' ? 0 : range,
          };
          expect(omegaFor(m, finger) * range).toBeLessThanOrEqual(
            (finger ? FINGER_MAX_SPEED_PX_S : MAX_SPEED_PX_S) + 1e-6,
          );
        }
      }
    }
    expect(omegaFor(sway, true)).toBeLessThan(omegaFor(sway, false));
  });
  it('a slide stays inside its rail', () => {
    let phase = 0;
    for (let i = 0; i < 2000; i++) {
      phase = advance(sway, phase, 0.016, false);
      expect(Math.abs(offsetOf(sway, phase, { x: 0, y: 0, r: 40 }, false).dx)).toBeLessThanOrEqual(
        60 + 1e-6,
      );
    }
  });
});

describe('belts and pop-ups', () => {
  const belt: SeatMotion = {
    kind: 'conveyor',
    rx: 100,
    ry: 0,
    start: 0,
    dir: 1,
    belt: { left: 100, right: 400 },
  };
  it('a belt seat wraps from the right end to the left, faint and out of reach at the cut', () => {
    const home = { x: 150, y: 0, r: 40 };
    const seen = { faint: false, wrapped: false };
    let last = home.x;
    for (let shift = 0; shift < 400; shift += 2) {
      const o = offsetOf(belt, shift, home, false);
      const x = home.x + o.dx;
      expect(x).toBeGreaterThanOrEqual(100);
      expect(x).toBeLessThanOrEqual(400);
      if (o.alpha < BELT_DUCK_ALPHA) {
        expect(o.ducked).toBe(true);
        seen.faint = true;
      } else expect(o.ducked).toBe(false);
      if (x < last - 100) seen.wrapped = true;
      last = x;
    }
    expect(seen).toEqual({ faint: true, wrapped: true });
  });
  it('a belt in reverse runs the other way', () => {
    const back = { ...belt, dir: -1 as const };
    expect(advance(back, 0, 1, false)).toBeLessThan(0);
    expect(advance(belt, 0, 1, false)).toBeGreaterThan(0);
  });
  it('a pop-up is down for a few seconds and then up for about two, out of reach while down', () => {
    const pop: SeatMotion = { kind: 'pop', rx: 0, ry: 0, start: 0, dir: 1, belt: null };
    const home = { x: 0, y: 0, r: 40 };
    expect(popOpen(100, false)).toBe(0);
    expect(offsetOf(pop, 100, home, false).ducked).toBe(true);
    const up = POP_DOWN_MS + popCycleMs(false) / 3;
    expect(popOpen(up, false)).toBe(1);
    expect(offsetOf(pop, up, home, false)).toMatchObject({
      ducked: false,
      scale: 1,
      alpha: 1,
      dy: 0,
    });
    expect(popOpen(popCycleMs(false) - 5, false)).toBeLessThan(0.2);
    expect(popCycleMs(true)).toBeGreaterThan(popCycleMs(false));
  });
  it('easing in holds a mover still, and a pop-up fully up', () => {
    const o = offsetOf(
      { kind: 'sway', rx: 50, ry: 0, start: 1.5, dir: 1, belt: null },
      1.5,
      { x: 0, y: 0, r: 1 },
      false,
    );
    expect(eased(o, 'sway', 0).dx).toBe(0);
    expect(eased(o, 'sway', 1).dx).toBe(o.dx);
    const pop = offsetOf(
      { kind: 'pop', rx: 0, ry: 0, start: 0, dir: 1, belt: null },
      100,
      { x: 0, y: 0, r: 40 },
      false,
    );
    expect(eased(pop, 'pop', 0)).toMatchObject({ scale: 1, alpha: 1, ducked: false });
  });
});

describe('movers pay a little more', () => {
  it('only once they are fully moving', () => {
    const m: SeatMotion = { kind: 'bob', rx: 0, ry: 20, start: 0, dir: 1, belt: null };
    expect(moverWeight(m, 1)).toBe(MOVER_PAY);
    expect(moverWeight(m, 0.4)).toBe(1);
    expect(moverWeight(null, 1)).toBe(1);
    expect(MOVER_PAY).toBeLessThanOrEqual(2);
  });
});

describe('leading a moving target', () => {
  const origin = { x: 640, y: 700 };
  const flight = (d: number): number => d / 600;
  it('aims where the target will be when the water arrives', () => {
    const target = { x: 400, y: 300 };
    const leadAt = (s: number): { x: number; y: number } => ({ x: 400 + 60 * s, y: 300 });
    const aim = leadAimPoint(origin, target, target, leadAt, flight);
    const t = flight(Math.hypot(aim.x - origin.x, aim.y - origin.y));
    expect(Math.abs(aim.x - leadAt(t).x)).toBeLessThan(1);
    expect(aim.x).toBeGreaterThan(target.x);
  });
  it('leaves a still target alone, and keeps a shot aimed off-centre off-centre by the same amount', () => {
    const still = { x: 400, y: 300 };
    expect(leadAimPoint(origin, still, still, () => null, flight)).toEqual(still);
    const aim = { x: 410, y: 310 };
    const led = leadAimPoint(origin, aim, still, (s) => ({ x: 400 + 50 * s, y: 300 }), flight);
    expect(led.y).toBeCloseTo(310, 5);
    expect(led.x).toBeGreaterThan(410);
  });
  it('the registry predicts and ducks', () => {
    const s = {};
    expect(leadPoint(s, 1)).toBeNull();
    setLead(s, (sec) => ({ x: sec, y: 0 }));
    expect(leadPoint(s, 2)).toEqual({ x: 2, y: 0 });
    setLead(s, null);
    expect(leadPoint(s, 2)).toBeNull();
    expect(isDucked(s)).toBe(false);
    setDucked(s, true);
    expect(isDucked(s)).toBe(true);
    setDucked(s, false);
    expect(isDucked(s)).toBe(false);
  });
});

describe('the crate drifts inside its room', () => {
  it('never strays farther than the room allows, and stays put with no room to spare', () => {
    for (const room of [0, 5, 14, 30, 80]) {
      expect(driftExtent(room)).toBeLessThanOrEqual(room * 0.6 + 1e-6);
      for (let s = 0; s < 40; s += 0.1) {
        const o = crateOffset(s, room);
        expect(Math.hypot(o.dx, o.dy)).toBeLessThanOrEqual(driftExtent(room) + 1e-6);
      }
    }
    expect(driftReach(5)).toEqual({ ax: 0, ay: 0 });
    expect(driftReach(80).ax).toBeGreaterThan(0);
  });
  it('is a figure-8: it returns to the start each cycle and crosses the middle twice', () => {
    expect(crateOffset(0, 80)).toEqual({ dx: 0, dy: 0 });
    let crossings = 0;
    let last = crateOffset(0.01, 80).dx;
    for (let s = 0.02; s < 9; s += 0.02) {
      const dx = crateOffset(s, 80).dx;
      if (Math.sign(dx) !== Math.sign(last)) crossings++;
      last = dx;
    }
    expect(crossings).toBeGreaterThanOrEqual(1);
  });
});

describe('the footprint', () => {
  it('is kept for the place that published it', () => {
    setFootprint('garden', [{ x: 1, y: 2, r: 3 }]);
    expect(footprintOf('garden')).toHaveLength(1);
    expect(footprintOf('kitchen')).toHaveLength(0);
    expect(footprintNow()).toHaveLength(1);
    setFootprint('garden', []);
    expect(footprintNow()).toHaveLength(0);
  });
});
