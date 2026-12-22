import { describe, expect, it } from 'vitest';

import { spawnMotion, stepMotion, type Bounds } from '../../src/scenes/carnival/behaviours';
import { PLAY_LINE_SHARE, playLineFor } from '../../src/scenes/carnival/playArea';
import { BEHAVIOUR_IDS } from '../../src/scenes/carnival/targets.data';

/** A deterministic random source. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('the play-area line', () => {
  it('keeps the bottom 40% upright and the bottom 32% sideways for the blaster', () => {
    expect(playLineFor(0, 1000, true)).toBe(600);
    expect(playLineFor(0, 720, false)).toBeCloseTo(720 * PLAY_LINE_SHARE.landscape);
    expect(PLAY_LINE_SHARE.portrait).toBeLessThanOrEqual(0.6);
    expect(PLAY_LINE_SHARE.landscape).toBeLessThanOrEqual(0.7);
  });

  const cases: { name: string; top: number; h: number; portrait: boolean; size: number }[] = [
    { name: 'sideways', top: 0, h: 720, portrait: false, size: 130 },
    { name: 'upright phone', top: 0, h: 1558, portrait: true, size: 100 },
    { name: 'upright tablet', top: 0, h: 1280, portrait: true, size: 110 },
  ];
  for (const c of cases) {
    it(`no lane or spawn of a shootable thing enters the blaster's band (${c.name})`, () => {
      const line = playLineFor(c.top, c.h, c.portrait);
      const bounds: Bounds = { left: 0, right: 1280, top: c.top + 70, bottom: line };
      for (const b of BEHAVIOUR_IDS) {
        // Launched things (arc, rise) start below the line and cross it going up; they are not lanes.
        if (b === 'arc' || b === 'rise') continue;
        for (let seed = 1; seed <= 40; seed++) {
          const rng = seeded(seed * 7919);
          const m = spawnMotion(b, c.size, 160, bounds, rng);
          for (let i = 0; i < 60 * 14; i++) {
            stepMotion(b, m, 1 / 60, bounds, 160, c.size);
            if (m.leaving) break;
            expect(m.y, `${b} seed ${seed} step ${i}`).toBeLessThanOrEqual(line + 1);
          }
        }
      }
    }, 60000);
  }
});

describe('pay by orientation', () => {
  it('pays upright in full and sideways a smaller share, so the two read the same', async () => {
    const { payOrientation } = await import('../../src/scenes/carnival/carnivalRules');
    const { LANDSCAPE_PAY } = await import('../../src/scenes/carnival/carnival.data');
    expect(payOrientation(true)).toBe(1);
    expect(payOrientation(false)).toBe(LANDSCAPE_PAY);
    expect(LANDSCAPE_PAY).toBeGreaterThan(0.1);
    expect(LANDSCAPE_PAY).toBeLessThan(0.5);
  });
});
