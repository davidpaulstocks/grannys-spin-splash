import { describe, expect, it } from 'vitest';

import { DIM, PUNCH, PUNCHES, type PunchKind } from '../../src/systems/screenPunch.data';
import {
  DimGate,
  FlashLimiter,
  aged,
  kickAt,
  layerTransform,
  leftOf,
  overscan,
  planPoses,
  poseAt,
  punchAllowed,
  throwDir,
  zoomAt,
  type Pose,
  type Punch,
  type Size,
} from '../../src/systems/screenPunchRules';

const KINDS = Object.keys(PUNCHES) as PunchKind[];
const SIZES: Size[] = [
  { w: 640, h: 360 },
  { w: 1280, h: 720 },
  { w: 390, h: 844 },
  { w: 844, h: 390 },
];

const punch = (kind: PunchKind, dir = { x: 0, y: -1 }, age = 0, toward = { x: 0, y: 0 }): Punch => {
  const s = PUNCHES[kind];
  const base = { age, dir, kickPx: s.kickPx, kickMs: s.kickMs, toward };
  return s.zoom ? { ...base, zoom: s.zoom } : base;
};

/** The least gap between the moved picture's edges and the place it must cover; below 0 the page shows. */
const cover = (p: Pose, s: Size): number =>
  Math.min(((p.scale - 1) * s.w) / 2 - Math.abs(p.x), ((p.scale - 1) * s.h) / 2 - Math.abs(p.y));

describe('screen punch', () => {
  it('takes the direction of the throw, and up when there is none', () => {
    expect(throwDir(3, -4)).toEqual({ x: 0.6, y: -0.8 });
    expect(throwDir(0, 0)).toEqual({ x: 0, y: -1 });
    expect(throwDir(Number.NaN, 1)).toEqual({ x: 0, y: -1 });
  });

  it('kicks by the size and time the plan asks for, along the throw', () => {
    const size = { w: 390, h: 844 };
    for (const kind of KINDS) {
      const { ms, poses } = planPoses(
        [{ ...punch(kind, throwDir(1, -2)), toward: { x: 0, y: 0 } }],
        size,
      );
      const peak = poses.reduce((a, b) => (Math.hypot(b.x, b.y) > Math.hypot(a.x, a.y) ? b : a));
      expect(Math.hypot(peak.x, peak.y)).toBeCloseTo(PUNCHES[kind].kickPx, 0);
      expect(Math.atan2(peak.x, -peak.y)).toBeCloseTo(Math.atan2(1, 2), 5);
      expect(PUNCHES[kind].kickMs).toBeGreaterThanOrEqual(80);
      expect(PUNCHES[kind].kickMs).toBeLessThanOrEqual(160);
      expect(ms).toBeGreaterThanOrEqual(PUNCHES[kind].kickMs);
      expect(poses[0]).toEqual({ x: 0, y: 0, scale: 1 });
      expect(poses[poses.length - 1]).toEqual({ x: 0, y: 0, scale: 1 });
    }
    expect(kickAt(0)).toBe(0);
    expect(kickAt(0.2)).toBe(1);
  });

  it('caps the sum of overlapping kicks', () => {
    const size = { w: 390, h: 844 };
    const five = Array.from({ length: 5 }, () => punch('kill', { x: 0, y: -1 }, 20));
    expect(Math.abs(poseAt(five, 0, size).y)).toBeCloseTo(5 * PUNCH.sumOver, 5);
    const big = Array.from({ length: 6 }, () => punch('bossWeak', { x: 1, y: 0 }, 25));
    expect(poseAt(big, 0, size).x).toBeLessThanOrEqual(PUNCH.maxPx + 1e-9);
  });

  it('never shows the page behind, for any mix, at any size, at or between keyframes', () => {
    const corners = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => ({ x, y })));
    for (const size of SIZES)
      for (const a of KINDS)
        for (const b of KINDS)
          for (const c of corners) {
            const toward = { x: (c.x * size.w) / 2, y: (c.y * size.h) / 2 };
            const list = [
              punch(a, throwDir(c.x, c.y), 0, toward),
              punch(b, throwDir(1, -1), 30, toward),
            ];
            const { poses } = planPoses(list, size);
            poses.forEach((p, i) => {
              expect(cover(p, size)).toBeGreaterThanOrEqual(-1e-6);
              const q = poses[i + 1];
              if (!q) return;
              const mid = {
                x: (p.x + q.x) / 2,
                y: (p.y + q.y) / 2,
                scale: (p.scale + q.scale) / 2,
              };
              expect(cover(mid, size)).toBeGreaterThanOrEqual(-1e-6);
            });
          }
    expect(overscan(0, 0, { w: 640, h: 360 })).toBe(1);
  });

  it('carries on from where the last plan had got to', () => {
    const size = { w: 390, h: 844 };
    const first = [punch('bossWeak', { x: 1, y: 0 })];
    const at = poseAt(first, 40, size);
    const next = planPoses([...aged(first, 40), punch('kill')], size).poses[0];
    expect(next?.x).toBeCloseTo(at.x, 6);
    expect(next?.scale).toBeCloseTo(at.scale, 6);
    expect(aged(first, leftOf(first[0] as Punch) + 1)).toEqual([]);
  });

  it('zooms in, holds and lets go', () => {
    const z = { by: 0.07, inMs: 90, holdMs: 240, outMs: 400 };
    expect(zoomAt(z, 0)).toBe(0);
    expect(zoomAt(z, 200)).toBe(0.07);
    expect(zoomAt(z, 730)).toBe(0);
  });

  it('moves a layer with its own box as part of the one picture', () => {
    const picture = { left: 0, top: 0, w: 400, h: 800 };
    const pose = { x: 2, y: -3, scale: 1.1 };
    expect(layerTransform(pose, picture, picture)).toBe(
      'translate3d(2.000px, -3.000px, 0px) scale(1.10000)',
    );
    const corner = { left: 300, top: 700, w: 100, h: 100 };
    expect(layerTransform(pose, corner, picture)).toBe(
      'translate3d(17.000px, 32.000px, 0px) scale(1.10000)',
    );
  });

  it('gives the slowest devices the flash alone, and nothing that moves with reduced motion', () => {
    expect(punchAllowed(false, false)).toEqual({
      move: true,
      dim: true,
      flash: 1,
      screenFlash: true,
    });
    expect(punchAllowed(true, false)).toMatchObject({ move: false, dim: false, flash: 1 });
    expect(punchAllowed(false, true)).toMatchObject({
      move: false,
      dim: false,
      screenFlash: false,
    });
  });

  it('keeps whole-screen flashes 600 ms apart, with a small one in between', () => {
    const l = new FlashLimiter();
    const big = PUNCHES.bossLast.flash;
    expect(l.take(big, 1000, true)?.size).toBe(0);
    expect(l.take(PUNCHES.kill.flash, 1030, true)).toBeNull();
    expect(l.take(big, 1500, true)?.size).toBeGreaterThan(0);
    expect(l.take(big, 1600, true)?.size).toBe(0);
    expect(l.take(big, 9000, false)?.size).toBeGreaterThan(0);
  });

  it.each([90, 150, 250, 333, 480, 520, 700, 1000])(
    'changes the dim at most three times in any second with a kill every %i ms',
    (every) => {
      const gate = new DimGate();
      const changes: number[] = [];
      let until = -1;
      for (let t = 0; t < 12000; t += every) {
        if (until >= 0 && until <= t) {
          changes.push(until);
          until = -1;
        }
        const d = gate.take(t);
        if (!d) continue;
        if (!d.down) changes.push(t);
        until = t + d.holdMs;
      }
      for (const from of changes)
        expect(changes.filter((c) => c >= from && c < from + 1000).length).toBeLessThanOrEqual(3);
      expect(new DimGate().take(5)?.holdMs).toBe(DIM.holdMs);
    },
  );
});
