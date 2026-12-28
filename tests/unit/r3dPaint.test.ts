import { BufferGeometry, Float32BufferAttribute, SphereGeometry } from 'three';
import { describe, expect, it } from 'vitest';

import { cupGeometry, handsGeometry, launcherGeometry } from '../../src/r3d/launcher/launcherGeo';
import { RAMP_ROWS, brushPixels, rampPixels, washAt } from '../../src/r3d/paint/brush';
import { shadowSpot } from '../../src/r3d/paint/groundShadow';
import { BRUSH, LOOKS, RAMP, WASHES, lightOf } from '../../src/r3d/paint/paint.data';
import { dropPaint, painted } from '../../src/r3d/paint/paintUniforms';
import { rounded, rounder } from '../../src/r3d/paint/rounder';

/** Every edge is walked once each way between places: nothing is open. */
function openEdges(g: BufferGeometry): number {
  const p = g.getAttribute('position');
  const at = (i: number): string =>
    [p.getX(i), p.getY(i), p.getZ(i)].map((n) => n.toFixed(4)).join();
  const seen = new Map<string, number>();
  const idx = g.index?.array ?? [];
  for (let i = 0; i < idx.length; i += 3)
    for (let e = 0; e < 3; e++) {
      const [a, b] = [at(idx[i + e] as number), at(idx[i + ((e + 1) % 3)] as number)];
      if (a === b) continue;
      const key = a < b ? `${a}|${b}` : `${b}|${a}`;
      seen.set(key, (seen.get(key) ?? 0) + (a < b ? 1 : -1));
    }
  return [...seen.values()].filter((n) => n !== 0).length;
}

describe('the washes', () => {
  it('run from a cool, darker shadow to a warmer light, and fit the ramp', () => {
    for (const w of Object.values(WASHES)) {
      const [low, high] = [washAt(w, 0), washAt(w, 1)];
      expect(low[2] / low[0]).toBeGreaterThan(high[2] / high[0] - 0.4);
      expect(Math.max(...high)).toBeGreaterThan(Math.max(...low));
      expect(Math.max(...w.flatMap(([, ...c]) => c))).toBeLessThanOrEqual(RAMP.top);
      expect(w.map(([at]) => at)).toEqual([...w.map(([at]) => at)].sort((a, b) => a - b));
    }
    expect(rampPixels()).toHaveLength(RAMP.width * RAMP_ROWS * 4);
    // 1 is what a shape that does not say reads as.
    expect(Math.min(...Object.values(LOOKS))).toBeGreaterThan(1);
  });
  it('come with a brush tile that repeats without a seam', () => {
    const [px, n] = [brushPixels(), BRUSH.size];
    const step = (a: number, b: number): number => Math.abs((px[a] ?? 0) - (px[b] ?? 0));
    let [across, within] = [0, 0];
    for (let y = 0; y < n; y++) {
      across += step(y * n * 4, (y * n + n - 1) * 4) / n;
      within += step((y * n + 40) * 4, (y * n + 41) * 4) / n;
    }
    expect(across).toBeLessThan(within + 12);
  });
});

describe('rounding a shape off', () => {
  it.each([
    ['hands', handsGeometry],
    ['sling', launcherGeometry],
  ])('opens nothing that was closed and keeps every attribute: %s', (_n, make) => {
    const g = make();
    const before = openEdges(g);
    const r = rounded(g).geometry;
    expect(openEdges(r)).toBeLessThanOrEqual(before);
    expect(Object.keys(r.attributes).sort()).toEqual(Object.keys(g.attributes).sort());
    for (const a of Object.values(r.attributes))
      expect([...a.array].every(Number.isFinite)).toBe(true);
    expect(rounded(g).geometry).toBe(r);
  });
  it('brings a coarse ball nearer to round, and leaves a flat face alone', () => {
    const ball = new SphereGeometry(1, 8, 6);
    const r = rounded(ball).geometry;
    const p = r.getAttribute('position');
    const mids = Array.from({ length: p.count - ball.getAttribute('position').count }, (_, i) => {
      const k = i + ball.getAttribute('position').count;
      return Math.hypot(p.getX(k), p.getY(k), p.getZ(k));
    });
    expect(mids.length).toBeGreaterThan(40);
    expect(Math.min(...mids)).toBeGreaterThan(0.94);
    expect(Math.max(...mids)).toBeLessThan(1.02);
    const flat = new BufferGeometry();
    flat.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
    flat.setAttribute('normal', new Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
    expect(rounder(flat, [[0, 1, 2]])).toEqual([[0, 1, 2]]);
  });
  it('keeps the inked part on the same points as the whole', () => {
    const g = cupGeometry();
    const ink = g.clone();
    ink.setIndex([...(g.index?.array ?? [])].slice(0, 60));
    const r = rounded(g, ink);
    expect(r.ink.getAttribute('position')).toBe(r.geometry.getAttribute('position'));
    expect(r.ink.index?.count).toBeLessThan(r.geometry.index?.count ?? 0);
  });
});

describe('the light', () => {
  it("is the Garden's where a place has none of its own", () => {
    expect(lightOf('nowhere')).toBe(lightOf('garden'));
    expect(lightOf('constructor')).toBe(lightOf(undefined));
  });
  it('throws the shadow to its far side', () => {
    const spot = shadowSpot({ x: 100, y: 500 }, 200, -0.5);
    expect(spot.at.x).toBeGreaterThan(100);
    expect(shadowSpot({ x: 100, y: 500 }, 200, 0.5).at.x).toBeLessThan(100);
  });
  it('can be dropped once, for good', () => {
    expect(painted()).toBe(true);
    expect(dropPaint()).toBe(true);
    expect(dropPaint()).toBe(false);
    expect(painted()).toBe(false);
  });
});
