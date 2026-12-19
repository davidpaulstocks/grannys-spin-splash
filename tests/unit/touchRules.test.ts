import { describe, expect, it } from 'vitest';

import {
  GRAB_GAIN,
  GRAB_IGNORE_MS,
  HINT_FIRST_MS,
  HINT_REST_MS,
  HINT_SHOW_MS,
  POKI_PILL_CSS,
} from '../../src/scenes/concert/touch/touch.data';
import {
  boxOf,
  easeStep,
  grabStep,
  inGrabZone,
  hintStage,
  hintVisible,
  isHitLanding,
  overlaps,
  pokiPill,
} from '../../src/scenes/concert/touch/touchRules';

const box = { left: 100, top: 100, right: 500, bottom: 300 };

describe('grabStep', () => {
  it('moves the aim by the thumb times the gain', () => {
    const p = grabStep({ x: 200, y: 200 }, { x: 100, y: -20 }, 500, box);
    expect(p.x).toBeCloseTo(200 + 100 * GRAB_GAIN);
    expect(p.y).toBeCloseTo(200 - 20 * GRAB_GAIN);
  });
  it('ignores a tiny move just after touch-down, never later', () => {
    expect(grabStep({ x: 200, y: 200 }, { x: 2, y: 0 }, GRAB_IGNORE_MS - 1, box)).toEqual({
      x: 200,
      y: 200,
    });
    expect(grabStep({ x: 200, y: 200 }, { x: 2, y: 0 }, GRAB_IGNORE_MS + 1, box).x).toBeGreaterThan(
      200,
    );
    expect(grabStep({ x: 200, y: 200 }, { x: 20, y: 0 }, 10, box).x).toBeGreaterThan(200);
  });
  it('stays inside the wall box', () => {
    expect(grabStep({ x: 450, y: 250 }, { x: 900, y: 900 }, 500, box)).toEqual({ x: 500, y: 300 });
  });
});

describe('inGrabZone', () => {
  it('is the lower share of the view', () => {
    expect(inGrabZone(900, 0, 1000, 0.45)).toBe(true);
    expect(inGrabZone(400, 0, 1000, 0.45)).toBe(false);
  });
});

describe('easeStep', () => {
  it('moves toward the target without passing it', () => {
    const p = easeStep({ x: 0, y: 0 }, { x: 100, y: 0 }, 16, 14);
    expect(p.x).toBeGreaterThan(0);
    expect(p.x).toBeLessThan(100);
  });
});

describe('boxOf', () => {
  it('is null with nothing and grows each disc', () => {
    expect(boxOf([], 1)).toBeNull();
    expect(boxOf([{ x: 10, y: 10, r: 5 }], 1.2)).toEqual({
      left: 4,
      top: 4,
      right: 16,
      bottom: 16,
    });
  });
});

describe('hintStage', () => {
  const base = { finger: true, bought: false, grabUsed: false, firePressed: false };
  it('points at the stick, then FIRE, then stops', () => {
    expect(hintStage(base)).toBe('grab');
    expect(hintStage({ ...base, grabUsed: true })).toBe('fire');
    expect(hintStage({ ...base, grabUsed: true, firePressed: true })).toBeNull();
  });
  it('never shows to a mouse or after a purchase', () => {
    expect(hintStage({ ...base, finger: false })).toBeNull();
    expect(hintStage({ ...base, bought: true })).toBeNull();
  });
});

describe('hintVisible', () => {
  it('waits, shows, rests and repeats', () => {
    expect(hintVisible(HINT_FIRST_MS - 1, HINT_FIRST_MS, HINT_SHOW_MS, HINT_REST_MS)).toBe(false);
    expect(hintVisible(HINT_FIRST_MS + 10, HINT_FIRST_MS, HINT_SHOW_MS, HINT_REST_MS)).toBe(true);
    expect(
      hintVisible(HINT_FIRST_MS + HINT_SHOW_MS + 10, HINT_FIRST_MS, HINT_SHOW_MS, HINT_REST_MS),
    ).toBe(false);
    expect(
      hintVisible(
        HINT_FIRST_MS + HINT_SHOW_MS + HINT_REST_MS + 10,
        HINT_FIRST_MS,
        HINT_SHOW_MS,
        HINT_REST_MS,
      ),
    ).toBe(true);
  });
});

describe('isHitLanding', () => {
  it('is a hit on or next to a target and a miss away from it', () => {
    const t = [{ x: 100, y: 100, r: 30 }];
    expect(isHitLanding({ x: 110, y: 100 }, t)).toBe(true);
    expect(isHitLanding({ x: 100, y: 300 }, t)).toBe(false);
    expect(isHitLanding({ x: 0, y: 0 }, [])).toBe(false);
  });
});

describe('thumb controls clear of the Poki pill', () => {
  it('a corner pill does not overlap the stick or FIRE at phone sizes', () => {
    for (const [w, h] of [
      [720, 1280],
      [1280, 720],
    ] as const) {
      const pill = pokiPill(0, 0, w, w === 720 ? 414 : 896, POKI_PILL_CSS);
      const stick = { x: 36, y: h - 104 - 132, width: 132, height: 132 };
      const fire = { x: w - 32 - 160, y: h - 104 - 160, width: 160, height: 160 };
      expect(overlaps(pill, stick)).toBe(false);
      expect(overlaps(pill, fire)).toBe(false);
    }
  });
});
