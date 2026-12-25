import { describe, expect, it } from 'vitest';

import { CHARGE, NOTES } from '../../src/scenes/carnival/encore/encore.data';
import {
  bossAfterChip,
  chargeAfter,
  cueDue,
  dealShots,
  faceFill,
  notesEach,
  shouldFire,
  showSpots,
} from '../../src/scenes/carnival/encore/encoreRules';
import { listenPerkCues, perkCue } from '../../src/scenes/carnival/encore/perkCue';
import { BANDPOWER_STAGE_ON } from '../../src/scenes/carnival/bandpower/bandpower.data';

const ready = { charge: 1, sinceMs: Infinity, heldMs: 0, blocked: false, busy: false };

describe('the Encore charge', () => {
  it('fills from the player pops and stops at full', () => {
    let c = 0;
    for (let i = 0; i < CHARGE.pops - 1; i++) c = chargeAfter(c, 1);
    expect(c).toBeLessThan(1);
    expect(chargeAfter(c, 1)).toBeCloseTo(1);
    expect(chargeAfter(0.9, 100)).toBe(1);
    expect(chargeAfter(0.5, 0)).toBe(0.5);
    expect(chargeAfter(0.5, -3)).toBe(0.5);
  });

  it('fills the faces one after another', () => {
    expect(faceFill(0.5, 0, 3)).toBe(1);
    expect(faceFill(0.5, 1, 3)).toBeCloseTo(0.5);
    expect(faceFill(0.5, 2, 3)).toBe(0);
    expect(faceFill(1, 2, 3)).toBe(1);
    expect(faceFill(0.4, 0, 1)).toBeCloseTo(0.4);
    expect(faceFill(1, 0, 0)).toBe(0);
  });
});

describe('the Encore fires by itself', () => {
  it('fires the moment the meter is full', () => {
    expect(shouldFire(ready)).toBe(true);
    expect(shouldFire({ ...ready, charge: 0.99 })).toBe(false);
  });

  it('never twice within the gap', () => {
    expect(shouldFire({ ...ready, sinceMs: CHARGE.gapMs - 1 })).toBe(false);
    expect(shouldFire({ ...ready, sinceMs: CHARGE.gapMs })).toBe(true);
  });

  it('waits for a level-up or wind-up, but never longer than the hold', () => {
    expect(shouldFire({ ...ready, busy: true, heldMs: 100 })).toBe(false);
    expect(shouldFire({ ...ready, busy: true, heldMs: CHARGE.holdMaxMs })).toBe(true);
  });

  it('never fires while blocked (a pick, the cage, the win, not playing)', () => {
    expect(shouldFire({ ...ready, blocked: true, heldMs: 99_999 })).toBe(false);
  });

  it('keeps the stage helpers off', () => {
    expect(BANDPOWER_STAGE_ON).toBe(false);
  });
});

describe('the Encore notes', () => {
  const targets = Array.from({ length: 20 }, (_, i) => ({ id: i, x: (i * 37) % 700, y: 100 }));

  it('caps the creatures it goes for', () => {
    const shots = dealShots(targets, [100, 360, 620], notesEach(3, false));
    expect(shots).toHaveLength(3 * NOTES.perMusician);
    const aimed = shots.filter((s) => s.target !== null).map((s) => s.target);
    expect(aimed.length).toBeLessThanOrEqual(NOTES.maxPops);
    expect(new Set(aimed).size).toBe(aimed.length);
  });

  it('deals each face its own side of the field', () => {
    const shots = dealShots(targets, [100, 360, 620], 5);
    const xOf = (id: number | null) => targets.find((t) => t.id === id)?.x ?? 0;
    const meanX = (m: number) => {
      const xs = shots.filter((s) => s.m === m && s.target !== null).map((s) => xOf(s.target));
      return xs.reduce((a, b) => a + b, 0) / xs.length;
    };
    expect(meanX(0)).toBeLessThan(meanX(1));
    expect(meanX(1)).toBeLessThan(meanX(2));
  });

  it('sweeps free notes up in a fan when nothing is there', () => {
    const shots = dealShots([], [360], 5);
    expect(shots.every((s) => s.target === null)).toBe(true);
    expect(shots.every((s) => Math.sin(s.angle) < 0)).toBe(true);
    expect(dealShots(targets, [], 5)).toEqual([]);
  });

  it('throws fewer in the light mode, more for a band of one', () => {
    expect(notesEach(3, true)).toBeLessThan(notesEach(3, false));
    expect(notesEach(1, false)).toBeGreaterThan(notesEach(3, false));
  });

  it('chips the boss a capped share, never below the floor', () => {
    expect(bossAfterChip(100, 100)).toBeCloseTo(100 - 100 * NOTES.bossChip);
    expect(bossAfterChip(12, 100)).toBeCloseTo(100 * NOTES.bossFloor);
    expect(bossAfterChip(5, 100)).toBe(5);
  });
});

describe('where the faces stand', () => {
  it('upright and sideways, inside the view, the middle raised', () => {
    for (const v of [
      { portrait: true, centreX: 640, bottom: 1000 + 280 },
      { portrait: false, centreX: 640, bottom: 720 },
    ]) {
      const [a, b] = showSpots(3, v);
      expect(b?.y ?? 0).toBeLessThan(a?.y ?? 0);
      expect(a?.x ?? 0).toBeLessThan(b?.x ?? 0);
      const s = showSpots(3, v);
      expect(s.every((p) => p.y + p.size / 2 <= v.bottom + p.size * 0.2)).toBe(true);
      expect(showSpots(1, v)).toHaveLength(1);
    }
  });
});

describe('perk cues', () => {
  it('reach the one listener, and cost nothing with none', () => {
    const got: string[] = [];
    perkCue('brass', 1, 2);
    listenPerkCues((f) => got.push(f));
    perkCue('strings');
    listenPerkCues(null);
    perkCue('keys');
    expect(got).toEqual(['strings']);
  });

  it('are spaced per family', () => {
    expect(cueDue(undefined, 0, 1000)).toBe(true);
    expect(cueDue(500, 1000, 1000)).toBe(false);
    expect(cueDue(0, 1000, 1000)).toBe(true);
  });
});
