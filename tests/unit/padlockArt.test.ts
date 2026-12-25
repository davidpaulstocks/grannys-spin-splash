import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { BURST, PADLOCK } from '../../src/scenes/carnival/goal/goal.data';
import {
  PADLOCK_CANVAS,
  PADLOCK_GEM_SHARE,
  PADLOCK_PIECES,
  PADLOCK_SOCKETS,
} from '../../src/scenes/carnival/goal/padlockArt.data';
import {
  burstFlights,
  edgeRows,
  flightAt,
  gemPop,
  gemsLeft,
  gemsSet,
  goldRows,
  onLock,
  type BurstPart,
  type LockPose,
} from '../../src/scenes/carnival/goal/padlockRules';

/** The canvas size of a WebP file (its VP8X, VP8L or VP8 header). */
function webpSize(path: string): { w: number; h: number } {
  const b = readFileSync(path);
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return { w: 1 + (bits & 0x3fff), h: 1 + ((bits >> 14) & 0x3fff) };
  }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}

const DIR = 'public/sprites/ui/padlock2';
const POSE: LockPose = { x: 200, y: 100, w: 60, h: 80, angle: 0 };

describe('the premium padlock: the cut pictures and their measurements', () => {
  it('has every picture, Dull, Gold and Open on the one canvas the data names', () => {
    const names = ['dull', 'gold', 'open', 'gem_1', 'gem_2', 'gem_3'];
    for (let i = 1; i <= 6; i++) names.push(`piece_${i}`);
    for (const n of names) expect(existsSync(`${DIR}/${n}.webp`), n).toBe(true);
    for (const n of ['dull', 'gold', 'open']) {
      expect(webpSize(`${DIR}/${n}.webp`)).toEqual({
        w: PADLOCK_CANVAS.width,
        h: PADLOCK_CANVAS.height,
      });
    }
  });

  it('keeps every picture under its cap (tools/launcherkit/cut-padlock.py)', () => {
    const kb = (n: string): number => readFileSync(`${DIR}/${n}.webp`).length / 1024;
    for (const n of ['dull', 'gold', 'open']) expect(kb(n), n).toBeLessThanOrEqual(22);
    for (let i = 1; i <= 6; i++) expect(kb(`piece_${i}`)).toBeLessThanOrEqual(7);
    for (let i = 1; i <= 3; i++) expect(kb(`gem_${i}`)).toBeLessThanOrEqual(4);
  });

  it('puts three sockets in a row across the body, left to right, and a gem as wide as a socket ring', () => {
    expect(PADLOCK_SOCKETS).toHaveLength(3);
    const [a, b, c] = PADLOCK_SOCKETS;
    expect(a && b && c).toBeTruthy();
    if (!a || !b || !c) return;
    expect(a.x).toBeLessThan(b.x);
    expect(b.x).toBeLessThan(c.x);
    expect(b.x).toBeCloseTo(0.5, 1);
    for (const s of PADLOCK_SOCKETS) {
      expect(s.y).toBeCloseTo(a.y, 3);
      // Under the shackle, above the keyhole plate.
      expect(s.y).toBeGreaterThan(0.4);
      expect(s.y).toBeLessThan(0.65);
    }
    // Neighbouring gems never overlap, and a gem is a clear dot on the padlock.
    const gemW = (PADLOCK_GEM_SHARE * PADLOCK_CANVAS.height) / PADLOCK_CANVAS.width;
    expect(gemW).toBeLessThan(b.x - a.x);
    expect(PADLOCK_GEM_SHARE).toBeGreaterThan(0.08);
  });

  it('starts the six pieces where they sit: the shackle on top, the body below, the plate low in the middle', () => {
    expect(PADLOCK_PIECES).toHaveLength(6);
    for (const p of PADLOCK_PIECES) {
      for (const v of [p.x, p.y, p.w, p.h]) {
        expect(v).toBeGreaterThan(0);
        expect(v).toBeLessThan(1);
      }
    }
    const [shL, shR, boL, boR, plate, rivet] = PADLOCK_PIECES;
    if (!shL || !shR || !boL || !boR || !plate || !rivet) throw new Error('six pieces');
    expect(shL.x).toBeLessThan(0.5);
    expect(shR.x).toBeGreaterThan(0.5);
    expect(boL.x).toBeLessThan(0.5);
    expect(boR.x).toBeGreaterThan(0.5);
    expect(Math.max(shL.y, shR.y)).toBeLessThan(Math.min(boL.y, boR.y));
    expect(plate.x).toBeCloseTo(0.5, 1);
    expect(plate.y).toBeGreaterThan(0.6);
    // The rivet starts at a corner rivet, on the body's edge.
    expect(Math.abs(rivet.x - 0.5)).toBeGreaterThan(0.3);
  });
});

describe('the premium padlock: the gold, the gems and the burst', () => {
  it('shows the Gold picture from the bottom up, as far as the fight has come', () => {
    expect(goldRows(0, 320)).toEqual({ y: 320, height: 1 });
    expect(goldRows(0.5, 320)).toEqual({ y: 160, height: 161 });
    expect(goldRows(1, 320)).toEqual({ y: 0, height: 320 });
    expect(goldRows(2, 320)).toEqual({ y: 0, height: 320 });
    expect(goldRows(-1, 320).y).toBe(320);
  });

  it('rides a bright line on the top of the gold, inside it, but not when empty or full', () => {
    const [thin] = PADLOCK.edge;
    expect(edgeRows(0, 320, thin.band)).toBeNull();
    expect(edgeRows(1, 320, thin.band)).toBeNull();
    const band = edgeRows(1 / 3, 320, thin.band);
    expect(band).not.toBeNull();
    expect(band?.y).toBeCloseTo(320 * (2 / 3));
    expect(band?.height).toBeCloseTo(thin.band * 320);
    // Never past the bottom of the picture.
    expect(edgeRows(0.03, 320, 0.5)?.height).toBeCloseTo(0.03 * 320);
  });

  it('sets one gem for each milestone passed', () => {
    expect(gemsSet(0)).toBe(0);
    expect(gemsSet(1)).toBe(1);
    expect(gemsSet(2)).toBe(2);
    expect(gemsSet(3)).toBe(3);
    expect(gemsSet(5)).toBe(3);
    expect(gemsSet(-1)).toBe(0);
  });

  it('pops a gem in: small, past its size, then settled', () => {
    expect(gemPop(0)).toBeCloseTo(PADLOCK.gemPopFrom);
    const peak = gemPop(PADLOCK.gemPopMs * PADLOCK.gemPopTurn);
    expect(peak).toBeCloseTo(PADLOCK.gemPopPeak);
    expect(peak).toBeGreaterThan(1);
    expect(gemPop(PADLOCK.gemPopMs)).toBe(1);
    expect(gemPop(PADLOCK.gemPopMs * 10)).toBe(1);
  });

  it('finds a share of the canvas on the padlock as drawn, turned with it', () => {
    expect(onLock(POSE, 0.5, 0.5)).toEqual({ x: 200, y: 100 });
    expect(onLock(POSE, 0, 0)).toEqual({ x: 170, y: 60 });
    const turned = onLock({ ...POSE, angle: Math.PI / 2 }, 1, 0.5);
    expect(turned.x).toBeCloseTo(200);
    expect(turned.y).toBeCloseTo(130);
  });

  it('bursts the pieces from where they sit, outward, up and then down, fading out', () => {
    const parts: BurstPart[] = PADLOCK_PIECES.map((p) => ({ ...p, lift: 1, spin: 1 }));
    const flights = burstFlights(POSE, parts, false);
    expect(flights).toHaveLength(6);
    flights.forEach((f, i) => {
      const p = PADLOCK_PIECES[i];
      if (!p) return;
      const start = flightAt(f, 0);
      const at = onLock(POSE, p.x, p.y);
      expect(start.x).toBeCloseTo(at.x);
      expect(start.y).toBeCloseTo(at.y);
      expect(start.alpha).toBe(1);
      const end = flightAt(f, 1);
      expect(end.alpha).toBe(0);
      // Left pieces go left, right pieces go right.
      if (p.x < 0.45) expect(end.x).toBeLessThan(start.x);
      if (p.x > 0.55) expect(end.x).toBeGreaterThan(start.x);
      // Thrown up first, falling by the end.
      expect(flightAt(f, 0.2).y).toBeLessThan(start.y);
      expect(end.y).toBeGreaterThan(flightAt(f, 0.5).y);
      expect(f.w).toBeCloseTo(p.w * POSE.w);
      expect(Math.abs(f.spin)).toBeGreaterThan(0);
    });
    const first = flights[0];
    if (first) expect(flightAt(first, BURST.fadeFrom).alpha).toBe(1);
  });

  it('keeps the pieces from spinning on a slow phone', () => {
    const parts: BurstPart[] = PADLOCK_PIECES.map((p) => ({ ...p, lift: 1, spin: 1 }));
    for (const f of burstFlights(POSE, parts, true)) {
      expect(f.spin).toBe(0);
      expect(flightAt(f, 0.7).angle).toBe(POSE.angle);
    }
  });
});

describe('the big padlock holds a gem per lock left (owner, 2026-12-25)', () => {
  it('starts with three and loses one at each lock broken, never gaining', () => {
    expect([0, 1, 2, 3, 4].map(gemsLeft)).toEqual([3, 2, 1, 0, 0]);
    expect(gemsLeft(-1)).toBe(3);
  });
});
