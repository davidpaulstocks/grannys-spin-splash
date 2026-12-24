import { describe, expect, it } from 'vitest';

import { BEND, ELASTIC_WOBBLE, STRETCH, STRIP } from '../../src/scenes/carnival/rig/band/band.data';
import { TETHER_LOOK } from '../../src/scenes/carnival/rig/band/tether.data';
import {
  bandBend,
  bandThickness,
  cupPoint,
  downNormal,
  elongation,
  emptyCupAt,
  matchEnds,
  shimmerAt,
  sparkleAt,
  taperAt,
} from '../../src/scenes/carnival/rig/band/bandShape';

describe('band shape', () => {
  it('tapers from the fork end toward the pouch and never past its far end', () => {
    expect(taperAt(0)).toBe(1);
    expect(taperAt(STRIP.length / 2)).toBeLessThan(1);
    expect(taperAt(STRIP.length)).toBeCloseTo(1 - STRIP.taper);
    expect(taperAt(STRIP.length * 3)).toBeCloseTo(1 - STRIP.taper);
    for (let u = 0; u < STRIP.length; u += 20)
      expect(taperAt(u + 20)).toBeLessThanOrEqual(taperAt(u));
  });

  it('thins as it stretches, keeping its volume, down to its kind floor', () => {
    expect(bandThickness('rubber', 100, 80)).toBe(1);
    expect(bandThickness('rubber', 100, 200)).toBeCloseTo(Math.SQRT1_2);
    expect(bandThickness('rubber', 100, 5000)).toBe(STRETCH.rubber.thinMin);
    expect(bandThickness('chain', 100, 400)).toBe(STRETCH.chain.thinMin);
    expect(bandThickness('rubber', 0, 50)).toBe(1);
  });

  it('lengthens its pattern with strain, chain links not at all', () => {
    expect(elongation('rubber', 0)).toBe(1);
    expect(elongation('rubber', 1)).toBeCloseTo(1 + STRETCH.rubber.elongate);
    expect(elongation('chain', 1)).toBe(1);
    expect(elongation('rubber', 9)).toBe(elongation('rubber', 1));
  });

  it('sags when slack and is straight once stretched', () => {
    expect(bandBend(100, 100, null)).toBeCloseTo(Math.min(BEND.sagPx, 100 * BEND.sagShare));
    expect(bandBend(400, 400, null)).toBeCloseTo(BEND.sagPx);
    expect(bandBend(100, 100, null, 0, false)).toBe(0);
    expect(bandBend(100 * (1 + BEND.tautShare), 100, null)).toBe(0);
    expect(bandBend(400, 100, null)).toBe(0);
  });

  it('shivers after a release and the shiver dies away', () => {
    const early = Math.abs(bandBend(300, 100, 0));
    expect(early).toBeGreaterThan(BEND.wobblePx * 0.5);
    let late = 0;
    for (let t = BEND.wobbleMs * 0.75; t < BEND.wobbleMs; t += 5)
      late = Math.max(late, Math.abs(bandBend(300, 100, t)));
    expect(late).toBeLessThan(early * 0.2);
    expect(bandBend(300, 100, BEND.wobbleMs)).toBe(0);
    expect(bandBend(300, 100, 10, 1)).not.toBeCloseTo(bandBend(300, 100, 10, 0));
  });

  it('sags downward whichever way the band runs', () => {
    expect(downNormal({ x: 0, y: 0 }, { x: 10, y: 0 }).y).toBeGreaterThan(0);
    expect(downNormal({ x: 10, y: 0 }, { x: 0, y: 0 }).y).toBeGreaterThan(0);
  });

  it('places the cup picture and matches each band to the eyelet on its own side', () => {
    const p = cupPoint({ x: 100, y: 100 }, Math.PI / 2, 2, { x: 10, y: 0 });
    expect(p.x).toBeCloseTo(100);
    expect(p.y).toBeCloseTo(120);
    const ties: [{ x: number; y: number }, { x: number; y: number }] = [
      { x: 0, y: 0 },
      { x: 200, y: 0 },
    ];
    const right = { x: 110, y: 40 };
    const left = { x: 90, y: 40 };
    expect(matchEnds(ties, [right, left])).toEqual([left, right]);
    expect(matchEnds(ties, [left, right])).toEqual([left, right]);
    const c = emptyCupAt({ x: 0, y: 0 }, 0, 1);
    expect(c.x).toBeLessThan(0);
  });

  it('runs a highlight from fork to pouch and rests between runs', () => {
    const seen = [];
    for (let ms = 0; ms < 3000; ms += 20) seen.push(shimmerAt(ms));
    expect(seen.some((s) => s === null)).toBe(true);
    for (const s of seen)
      if (s) {
        expect(s.t).toBeGreaterThanOrEqual(0);
        expect(s.t).toBeLessThan(1);
        expect(s.alpha).toBeGreaterThanOrEqual(0);
      }
    for (let ms = 0; ms < 6000; ms += 37) {
      const sp = sparkleAt(ms);
      if (sp) expect(sp.t).toBeGreaterThanOrEqual(0.2);
    }
  });
});

describe("a tether's own shiver after a release", () => {
  const string = TETHER_LOOK.string.shiver ?? ELASTIC_WOBBLE;
  it("is the rubber band's when none is given", () => {
    for (const t of [0, 40, 130, 300])
      expect(bandBend(160, 100, t, 0, false)).toBeCloseTo(
        bandBend(160, 100, t, 0, false, ELASTIC_WOBBLE),
      );
  });

  it('a string swings a few px and is still by 180 ms; a taut string does not sag', () => {
    let most = 0;
    for (let t = 0; t < 180; t += 5)
      most = Math.max(most, Math.abs(bandBend(160, 100, t, 0, false, string)));
    expect(most).toBeGreaterThan(0.5);
    expect(most).toBeLessThanOrEqual(string.px);
    expect(bandBend(160, 100, 180, 0, false, string)).toBe(0);
    expect(bandBend(80, 100, null, 0, false, string)).toBe(0);
  });
});
