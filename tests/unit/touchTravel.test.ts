import { describe, expect, it } from 'vitest';

import {
  assistGoal,
  gainForSpeed,
  springStep,
  travelDirection,
} from '../../src/scenes/concert/touch/touchFeel';
import { SPEED_DECAY_MS } from '../../src/scenes/concert/touch/touch.data';
import { boxOf, grabStep, type Pt } from '../../src/scenes/concert/touch/touchRules';

const FRAME_MS = 16;

/** Drags a thumb at `speed` px/ms through `fingerPx` along x, steps the spring, and returns where the crosshair ends. */
function travel(
  from: Pt,
  dirX: number,
  fingerPx: number,
  speed: number,
  discs: { id: number; x: number; y: number; r: number }[],
): Pt {
  const box = boxOf(discs, 2) ?? { left: 0, top: 0, right: 1, bottom: 1 };
  let target = from;
  let sx = { pos: from.x, vel: 0 };
  let sy = { pos: from.y, vel: 0 };
  let lock = null as ReturnType<typeof assistGoal>['lock'];
  let travelDir: Pt | null = null;
  let spd = 0;
  let moved = 0;
  let t = 0;
  while (moved < fingerPx || t < 1200) {
    if (moved < fingerPx) {
      const step = Math.min(speed * FRAME_MS, fingerPx - moved);
      moved += step;
      const next = grabStep(
        target,
        { x: dirX * step, y: 0 },
        500,
        box,
        gainForSpeed(step / FRAME_MS),
      );
      travelDir =
        travelDirection({ x: next.x - target.x, y: next.y - target.y }, step / FRAME_MS) ??
        travelDir;
      target = next;
      spd = step / FRAME_MS;
    } else spd *= Math.exp(-FRAME_MS / SPEED_DECAY_MS);
    const a = assistGoal(target, travelDir, spd, discs, lock, t);
    lock = a.lock;
    sx = springStep(sx, a.goal.x, FRAME_MS);
    sy = springStep(sy, a.goal.y, FRAME_MS);
    t += FRAME_MS;
  }
  return { x: sx.pos, y: sy.pos };
}

describe('travelling between two targets with the grab', () => {
  for (const [name, a, b] of [
    ['414x896 upright', { x: 150, y: 400, r: 70 }, { x: 570, y: 400, r: 70 }],
    ['896x414 sideways', { x: 330, y: 300, r: 60 }, { x: 1230, y: 300, r: 60 }],
  ] as const) {
    it(`lands on the far target and back again (${name})`, () => {
      const discs = [
        { id: 1, x: a.x, y: a.y, r: a.r },
        { id: 2, x: b.x, y: b.y, r: b.r },
      ];
      const dist = b.x - a.x;
      // An ordinary drag covers the distance at the typical gain; allow the thumb 15% under or over.
      for (const slip of [0.85, 1, 1.15]) {
        const fingerPx = (dist / gainForSpeed(0.6)) * slip;
        const there = travel({ x: a.x, y: a.y }, 1, fingerPx, 0.6, discs);
        expect(Math.abs(there.x - b.x), `there x${slip}`).toBeLessThan(b.r + 25);
        const back = travel({ x: b.x, y: b.y }, -1, fingerPx, 0.6, discs);
        expect(Math.abs(back.x - a.x), `back x${slip}`).toBeLessThan(a.r + 25);
      }
    });
  }
});
