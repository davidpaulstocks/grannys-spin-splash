import { describe, expect, it } from 'vitest';

import {
  DEFAULT_BOSS_PX,
  DEFAULT_WEAK,
  PLACE_BOSSES,
} from '../../src/scenes/carnival/bosses/placeBosses.data';
import {
  GUARD_PLATE,
  blocksLine,
  followStep,
  guardPlate,
  lineXAt,
  plateAnchor,
  sweepAt,
} from '../../src/scenes/carnival/skill/guardPlate';
import { SHIELD_CLEAR } from '../../src/scenes/carnival/skill/skill.data';

/** A phone held upright and a desktop: the stage's sides, the play line and the launcher's muzzle. */
const SCREENS = [
  {
    name: 'phone',
    left: 0,
    right: 414,
    line: 538,
    below: 107,
    muzzle: { x: 207, y: 735 },
    sizes: [180, 240],
    rest: [0.75],
  },
  {
    name: 'desk',
    left: 0,
    right: 1280,
    line: 490,
    below: 69,
    muzzle: { x: 640, y: 616 },
    sizes: [360, 520],
    rest: [0.75, 0.16],
  },
];

const weakOf = (row: (typeof PLACE_BOSSES)[number], x: number, y: number, size: number) => {
  const w = row.weak ?? DEFAULT_WEAK;
  return { x: x + w.x * size, y: y + w.y * size, r: w.r * size };
};

describe('the guard plate is held low, never over the face', () => {
  it('sits below every boss weak point and its ring, and above the play line', () => {
    for (const s of SCREENS) {
      for (const size of s.sizes) {
        for (const row of PLACE_BOSSES) {
          for (const rest of s.rest) {
            const big = Math.min(size, row.sizePx ?? DEFAULT_BOSS_PX);
            const y = s.line - big * rest;
            const w = weakOf(row, 300, y, big);
            const a = plateAnchor({ x: 300, y, size: big, aspect: 1 }, w, s.line, s.below);
            if (!a) continue;
            // Its top is below the weak point's ring (and the ring sits inside 1.25 weak radii).
            expect(a.y - a.hh).toBeGreaterThanOrEqual(w.y + w.r * GUARD_PLATE.weakRing - 1e-9);
            expect(a.y - a.hh).toBeGreaterThan(w.y + w.r * 1.25);
            // Above the play line, or where his body reaches below it, at most `below` under it.
            const floor = Math.max(
              s.line - GUARD_PLATE.lineGap,
              Math.min(y + big / 2, s.line + s.below),
            );
            expect(a.y + a.hh).toBeLessThanOrEqual(floor + 1e-6);
            expect(a.y + a.hh).toBeLessThan(s.muzzle.y - 40);
            // A heater shield (SHIELD_CLEAR): a touch taller than wide, never squashed flat;
            // the old oval plate was much wider than tall.
            if (SHIELD_CLEAR) {
              expect(a.hh).toBeGreaterThan(a.hw * 0.95);
              expect(a.hh).toBeLessThan(a.hw * 1.35);
            } else expect(a.hw).toBeGreaterThan(a.hh * 1.5);
          }
        }
      }
    }
  });

  it('finds a plate for every boss at rest on both screens', () => {
    for (const s of SCREENS) {
      for (const row of PLACE_BOSSES) {
        const big = Math.min(s.sizes[1] ?? 0, row.sizePx ?? DEFAULT_BOSS_PX);
        const y = s.line - big * 0.75;
        const w = weakOf(row, 300, y, big);
        expect(
          plateAnchor({ x: 300, y, size: big, aspect: 1 }, w, s.line),
          row.placeId,
        ).not.toBeNull();
      }
    }
  });

  it('leaves no plate rather than covering the face when he crouches onto the line', () => {
    const w = { x: 200, y: 500, r: 30 };
    expect(plateAnchor({ x: 200, y: 520, size: 240, aspect: 1 }, w, 540, 20)).toBeNull();
  });
});

describe('the sweep and the lean', () => {
  it('dwells at each end and reaches past its half-width plus the lean', () => {
    const hw = 50;
    const ends = [sweepAt(GUARD_PLATE.sweepS / 4, hw), sweepAt((GUARD_PLATE.sweepS * 3) / 4, hw)];
    expect(ends[0]).toBeGreaterThan(hw * (1 + GUARD_PLATE.followCap));
    expect(ends[1]).toBeLessThan(-hw * (1 + GUARD_PLATE.followCap));
  });

  it('leans toward the aim line but never past its cap', () => {
    let f = 0;
    for (let i = 0; i < 600; i++) f = followStep(f, 999, 50, 1 / 60);
    expect(f).toBeCloseTo(50 * GUARD_PLATE.followCap, 3);
    expect(followStep(0, 10, 50, 1 / 60)).toBeGreaterThan(0);
    expect(followStep(0, 10, 50, 1 / 60)).toBeLessThan(10);
  });

  it('the line from the muzzle crosses a height where it should', () => {
    expect(lineXAt({ x: 0, y: 100 }, { x: 100, y: 0, r: 1 }, 50)).toBeCloseTo(50);
  });
});

describe('the weak point can always be reached within a few seconds', () => {
  /** The longest stretch, s, in which the plate stands on the line from the muzzle to his weak point. */
  function longestBlock(
    s: (typeof SCREENS)[number],
    row: (typeof PLACE_BOSSES)[number],
    size: number,
    path: (t: number) => { x: number; y: number },
  ): number {
    const dt = 1 / 60;
    let follow = 0;
    let run = 0;
    let worst = 0;
    for (let t = 0; t < 24; t += dt) {
      const b = path(t);
      const w = weakOf(row, b.x, b.y, size);
      const a = plateAnchor({ x: b.x, y: b.y, size, aspect: 1 }, w, s.line, s.below);
      if (!a) {
        run = 0;
        continue;
      }
      const want = lineXAt(s.muzzle, w, a.y) - (a.x + sweepAt(t, a.hw));
      follow = followStep(follow, want, a.hw, dt);
      run = blocksLine(guardPlate(a, t, follow), s.muzzle, w) ? run + dt : 0;
      worst = Math.max(worst, run);
    }
    return worst;
  }

  it('over every boss, size and way he moves on a phone and a desktop', () => {
    for (const s of SCREENS) {
      for (const size0 of s.sizes) {
        for (const row of PLACE_BOSSES) {
          const size = Math.min(size0, row.sizePx ?? DEFAULT_BOSS_PX);
          const lo = s.left + size * 0.5;
          const hi = s.right - size * 0.5;
          const mid = (lo + hi) / 2;
          const half = Math.max(0, (hi - lo) / 2);
          for (const rest of s.rest) {
            const restY = s.line - size * rest;
            const paths = [
              // Standing still in the middle, at each side.
              () => ({ x: mid, y: restY }),
              () => ({ x: lo, y: restY }),
              () => ({ x: hi, y: restY }),
              // Roaming slowly and quickly, bobbing.
              (t: number) => ({
                x: mid + half * Math.sin(t * 0.7),
                y: restY + 10 * Math.sin(t * 2),
              }),
              (t: number) => ({ x: mid + half * Math.sin(t * 2.4), y: restY }),
              // Roaming in step with the sweep (the worst case for a chaser).
              (t: number) => ({
                x: mid + half * Math.sin((t * Math.PI * 2) / GUARD_PLATE.sweepS),
                y: restY,
              }),
              // Lunging down toward the line and back.
              (t: number) => ({ x: mid, y: restY + size * 0.12 * Math.max(0, Math.sin(t * 1.3)) }),
            ];
            for (const path of paths) {
              expect(
                longestBlock(s, row, size, path),
                `${s.name} ${row.placeId} ${size}`,
              ).toBeLessThan(3);
            }
          }
        }
      }
    }
  }, 60000);
});
