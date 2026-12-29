import { describe, expect, it } from 'vitest';

import { bombAt, legOf } from '../../src/r3d/bomb/bombPath';
import { STILL, stepCam, type CamInput } from '../../src/r3d/camRules';
import {
  bandLine,
  forkTip,
  poseLauncher,
  toOwn,
  toWorld,
  type RigSnap,
} from '../../src/r3d/launcher/launcherPose';
import { size, sub } from '../../src/r3d/launcher/vec';
import { eyeDistance, spanAt, toLogic } from '../../src/r3d/project';
import { BAND, CAM, LAYER } from '../../src/r3d/r3d.data';
import { R3D_ON, r3dWanted } from '../../src/r3d/r3dFlag';
import { SlowWatch } from '../../src/r3d/r3dPerf';

const D = eyeDistance(720);
const rig = (o: Partial<RigSnap> = {}): RigSnap => ({
  pivot: { x: 640, y: 740 },
  muzzle: { x: 640, y: 470 },
  turn: 0,
  side: 0,
  pull: 0,
  stretch: 0,
  pouch: null,
  nowMs: 0,
  ...o,
});

describe('the flag', () => {
  it('is off for players, on by the link only where links work', () => {
    expect(R3D_ON).toBe(false);
    expect(r3dWanted('?r3d=1', false, false)).toBe(false);
    expect(r3dWanted('?r3d=1', true, false)).toBe(true);
    expect(r3dWanted('?verb=carnival', true, false)).toBe(false);
    expect(r3dWanted('?r3d=0', true, false)).toBe(false);
  });
});

describe('the camera', () => {
  const run = (i: Partial<CamInput>, from = STILL, ms = 3000) => {
    let s = from;
    for (let t = 0; t < ms; t += 16)
      s = stepCam(s, { aim: null, charge: 0, held: false, spare: 100, ...i }, 16);
    return s;
  };
  it('leans at most 12 px and rolls at most 1.5 degrees', () => {
    const s = run({ aim: { x: 5, y: -5 } });
    expect(Math.hypot(s.x, s.y)).toBeLessThanOrEqual(CAM.swayPx + 1e-6);
    expect(Math.hypot(s.x, s.y)).toBeCloseTo(12, 1);
    expect((s.roll * 180) / Math.PI).toBeCloseTo(1.5, 2);
  });
  it('draws back 6% on a whole charge and settles', () => {
    const s = run({ charge: 1, held: true });
    expect(s.dolly).toBeCloseTo(0.06, 3);
    expect(run({}, s).dolly).toBeCloseTo(0, 4);
  });
  it('does not lean or roll while a press is held', () => {
    const s = run({ aim: { x: 1, y: 0 } });
    const h = run({ aim: { x: -1, y: 1 }, held: true }, s, 500);
    expect([h.x, h.y, h.roll]).toEqual([s.x, s.y, s.roll]);
  });
  it('stays still with no backdrop to spare', () => {
    expect(run({ aim: { x: 1, y: 1 }, spare: 0 }).x).toBe(0);
  });
});

describe('the launcher', () => {
  const cases = Array.from({ length: 20 }, (_, i) => {
    const a = ((i % 10) / 9 - 0.5) * 1.1;
    const len = 210 + 6 * i;
    return rig({
      pivot: { x: 640 + a * 30, y: 740 },
      muzzle: { x: 640 + a * 30 + Math.sin(a) * len, y: 740 - Math.cos(a) * len },
      turn: a,
      side: a / 0.6,
      pull: (i % 4) / 3,
      stretch: i % 5 === 0 ? 0.08 : 0,
      nowMs: i * 130,
    });
  });
  it('shows its muzzle on the painted rig’s muzzle, at 20 poses', () => {
    for (const s of cases) {
      const p = poseLauncher(s, null, D);
      const m = toLogic(toWorld(p, { x: 0, y: 1, z: 0 }), D);
      expect(Math.hypot(m.x - s.muzzle.x, m.y - s.muzzle.y)).toBeLessThan(0.01);
    }
  });
  it('holds the pouch on the painted pouch, nearer the eye, and its arms draw in', () => {
    const s = rig({ pull: 1, pouch: { x: 660, y: 690 } });
    const p = poseLauncher(s, null, D);
    const at = toLogic(p.pouch, D);
    expect(Math.hypot(at.x - 660, at.y - 690)).toBeLessThan(0.01);
    expect(p.pouch.z).toBeGreaterThan(p.tips[0].z);
    expect(size(sub(forkTip(1, p.flex, p.bend), forkTip(-1, p.flex, p.bend)))).toBeLessThan(
      size(sub(forkTip(1, 0, 0), forkTip(-1, 0, 0))),
    );
  });
  it('lets the pouch fly past its rest and come back', () => {
    const from = { x: 0, y: 0.2, z: 0.6 };
    const y = (ms: number): number => poseLauncher(rig(), { ms, from }, D).pouchOwn.y;
    expect(y(0)).toBeCloseTo(0.2, 5);
    expect(Math.max(...[30, 45, 60].map(y))).toBeGreaterThan(BAND.rest.y);
    expect(y(1000)).toBeCloseTo(BAND.rest.y, 6);
  });
  it('turns own space to space and back', () => {
    const p = poseLauncher(rig({ turn: 0.4, side: 0.6 }), null, D);
    const back = toOwn(p, toWorld(p, { x: 0.2, y: 0.7, z: -0.3 }));
    expect(back.x).toBeCloseTo(0.2, 6);
    expect(back.y).toBeCloseTo(0.7, 6);
    expect(back.z).toBeCloseTo(-0.3, 6);
  });
  it('thins the band as it stretches', () => {
    const tip = { x: 0, y: 0, z: 0 };
    const near = bandLine(tip, { x: 0, y: -90, z: 0 }, 260, 1);
    const far = bandLine(tip, { x: 0, y: -400, z: 0 }, 260, 0);
    expect(far.radius).toBeLessThan(near.radius);
    expect(far.points).toHaveLength(BAND.segments + 1);
  });
});

describe('the bomb', () => {
  const from = { x: 10, y: -200, z: 400 };
  it('leaves the pouch and lands on the logic point, on the plane, at its own size', () => {
    expect(bombAt(0, from, { x: 640, y: 500 }, D)).toEqual(from);
    const end = bombAt(1, from, { x: 300, y: 150 }, D);
    expect(end).toEqual({ x: -340, y: 210, z: 0 });
    expect(spanAt(end.z, D)).toBe(1);
  });
  it('shrinks all the way and is on the painted bomb’s pixel after the join', () => {
    let last = Infinity;
    for (let p = 0; p <= 1; p += 0.05) {
      const span = spanAt(bombAt(p, from, { x: 640, y: 500 - 300 * p }, D).z, D);
      expect(span).toBeLessThanOrEqual(last);
      last = span;
    }
    const at = toLogic(bombAt(0.6, from, { x: 444, y: 222 }, D), D);
    expect(at.x).toBeCloseTo(444, 6);
    expect(at.y).toBeCloseTo(222, 6);
  });
  it('starts a new leg at a bounce', () => {
    expect(legOf({ dist: 400, last: 200 }, 100)).toMatchObject({ progress: 0.75, bounced: false });
    expect(legOf({ dist: 400, last: 10 }, 300)).toMatchObject({ progress: 0, bounced: true });
  });
});

describe('the slow watch', () => {
  const run = (dt: number, ms: number): boolean => {
    const w = new SlowWatch();
    for (let t = 0; t < ms; t += dt) if (w.frame(dt)) return true;
    return false;
  };
  it('trips under 26 frames a second over 3 s, not above, and not before', () => {
    const whole = LAYER.graceMs + LAYER.watchMs + 200;
    expect(run(1000 / 24, whole)).toBe(true);
    expect(run(1000 / 24, LAYER.graceMs + 2500)).toBe(false);
    expect(run(1000 / 28, whole * 3)).toBe(false);
  });
  it('knows a crawl, which skips the lighter tries', () => {
    for (const [fps, crawl] of [
      [8, true],
      [20, false],
    ] as const) {
      const w = new SlowWatch();
      while (!w.frame(1000 / fps));
      expect(w.crawling).toBe(crawl);
    }
  });
});
