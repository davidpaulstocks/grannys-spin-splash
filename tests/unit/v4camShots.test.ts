import { describe, expect, it } from 'vitest';

import { capDrama } from '../../src/r3d/stage/dramaRules';
import { SHOT } from '../../src/r3d/stage/shot.data';
import {
  entryOffset,
  newShots,
  orbitOffset,
  startOrbit,
  stepShots,
} from '../../src/r3d/stage/shotRules';
import { DRAMA } from '../../src/r3d/stage/stage3d.data';
import { punchStage, takePunches } from '../../src/r3d/stage/stagePunch';

const idle = { aiming: false, gloat: false, win: false, low: false };

describe('V4 shots', () => {
  it('the fly-in starts far and ends exactly at rest', () => {
    expect(entryOffset(0, false).dolly).toBeCloseTo(SHOT.entry.dolly);
    expect(Math.abs(entryOffset(SHOT.entry.s, false).dolly)).toBe(0);
    expect(entryOffset(0, true).dolly).toBeCloseTo(SHOT.entry.dolly * SHOT.entry.lowScale);
  });

  it('the fly-in is over by itself and is hushed while aiming', () => {
    const s = newShots();
    const a = stepShots(s, { ...idle, aiming: true }, 16);
    for (let i = 0; i < 40; i++) stepShots(s, { ...idle, aiming: true }, 16);
    const h = newShotsAt(0.3);
    let hushed = stepShots(h, { ...idle, aiming: true }, 16);
    for (let i = 0; i < 30; i++) hushed = stepShots(h, { ...idle, aiming: true }, 16);
    expect(Math.abs(hushed.dolly)).toBeLessThan(0.02);
    expect(Math.abs(a.dolly)).toBeLessThan(SHOT.entry.dolly);
    const f = newShots();
    for (let i = 0; i < 200; i++) stepShots(f, idle, 16);
    expect(f.entryS).toBeNull();
  });

  it('the orbit starts and ends at rest and runs once', () => {
    expect(Math.abs(orbitOffset(0).dolly)).toBe(0);
    const end = orbitOffset(SHOT.orbit.s);
    expect(Math.abs(end.x) + Math.abs(end.y) + Math.abs(end.dolly)).toBeLessThan(1e-9);
    const s = newShots();
    s.entryS = null;
    startOrbit(s);
    stepShots(s, idle, 500);
    const t = s.orbitS;
    startOrbit(s);
    expect(s.orbitS).toBe(t);
    for (let i = 0; i < 200; i++) stepShots(s, idle, 16);
    expect(s.orbitS).toBeNull();
  });

  it('every shot stays inside the eye caps for any frame', () => {
    const s = newShots();
    for (let i = 0; i < 600; i++) {
      if (i === 100) startOrbit(s);
      const o = stepShots(
        s,
        { aiming: i % 7 === 0, gloat: i > 300 && i < 400, win: i > 450, low: false },
        16,
      );
      const c = capDrama({ x: 0.2, y: 0.1, dolly: 0.2 }, o);
      expect(0.2 + c.x).toBeLessThanOrEqual(DRAMA.maxSlideX + 1e-9);
      expect(0.2 + c.dolly).toBeLessThanOrEqual(DRAMA.maxDollyOut + 1e-9);
    }
  });

  it('punches are mailed once and capped', () => {
    for (let i = 0; i < 20; i++) punchStage('chain', 1);
    expect(takePunches().length).toBe(8);
    expect(takePunches().length).toBe(0);
  });
});

function newShotsAt(entryS: number) {
  const s = newShots();
  s.entryS = entryS;
  return s;
}

describe('V4 speed streaks', () => {
  it('none when slow or not a number, longer when faster, capped, shorter on a weak device', async () => {
    const { streakLength } = await import('../../src/r3d/bomb/streakRules');
    expect(streakLength(0, false)).toBe(0);
    expect(streakLength(Number.NaN, false)).toBe(0);
    expect(streakLength(1, false)).toBeLessThan(streakLength(2, false));
    expect(streakLength(100, false)).toBe(5.5);
    expect(streakLength(100, true)).toBe(3);
  });
});
