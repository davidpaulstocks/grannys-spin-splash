import { describe, expect, it } from 'vitest';

import { OPEN_TIMES } from '../../src/scenes/carnival/coldopen/coldOpen.data';
import {
  afterFlingRows,
  arcClockMs,
  beatStarts,
  holdsWaves,
  newOpen,
  wavesFromMs,
} from '../../src/scenes/carnival/coldopen/coldOpenRules';
import {
  bandFaces,
  closeUpAt,
  closeUpDelayMs,
  pipPop,
  pipSmash,
  pipsBroken,
} from '../../src/scenes/carnival/purpose/closeUpRules';
import { pipSpot } from '../../src/scenes/carnival/purpose/pipLayout';
import { CLOSE_UP, PIPS } from '../../src/scenes/carnival/purpose/purpose.data';

describe('FREE THE BAND close-up', () => {
  it('delays the corner cage by its plead and shrink, and not at all for a repeat or when off', () => {
    expect(closeUpDelayMs('full')).toBe(CLOSE_UP.full.pleadMs + CLOSE_UP.full.shrinkMs);
    expect(closeUpDelayMs('repeat')).toBe(0);
    expect(closeUpDelayMs('full', false)).toBe(0);
  });

  it('runs grow, plead (three padlocks in turn), shrink, done', () => {
    const grow = OPEN_TIMES.full.flingMs;
    const c = CLOSE_UP.full;
    expect(closeUpAt('full', grow, -5).beat).toBe('wait');
    expect(closeUpAt('full', grow, grow / 2)).toMatchObject({ beat: 'grow', locks: 0 });
    const locks = [0, 0.3, 0.55, 0.9].map(
      (k) => closeUpAt('full', grow, grow + k * c.pleadMs).locks,
    );
    expect(locks).toEqual([0, 1, 2, 3]);
    expect(closeUpAt('full', grow, grow + c.pleadMs + 10)).toMatchObject({
      beat: 'shrink',
      locks: 3,
    });
    expect(closeUpAt('full', grow, grow + c.pleadMs + c.shrinkMs).beat).toBe('done');
  });

  it('holds the waves, the slam and the arc clock for exactly the delay', () => {
    const d = closeUpDelayMs('full');
    const s = newOpen('full', d);
    const plain = newOpen('full');
    s.ms = plain.ms = wavesFromMs(s.times) + 1;
    expect(holdsWaves(plain)).toBe(false);
    expect(holdsWaves(s)).toBe(true);
    s.ms = wavesFromMs(s.times) + d + 1;
    expect(holdsWaves(s)).toBe(false);
    s.ms = beatStarts(s.times).fling + d - 1;
    expect(arcClockMs(s)).toBe(0);
    expect(afterFlingRows(s.times, d)[0]?.t).toBe(s.times.flingMs + d);
    expect(afterFlingRows(s.times)[0]?.t).toBe(s.times.flingMs);
  });
});

describe('FREE THE BAND pips and band', () => {
  it('counts the climax burst as the third lock', () => {
    expect(pipsBroken(1, false)).toBe(1);
    expect(pipsBroken(2, true)).toBe(3);
    expect(pipsBroken(7, false)).toBe(3);
  });

  it('pops a pip up and back to its size', () => {
    expect(pipPop(-1, 400, 2)).toBe(1);
    expect(pipPop(120, 400, 2)).toBeCloseTo(2);
    expect(pipPop(400, 400, 2)).toBe(1);
  });

  it('lays three pips in a row centred under the cage, fitting its column', () => {
    const a = pipSpot(124, 272, 180, 0, true);
    const b = pipSpot(124, 272, 180, 1, true);
    const c = pipSpot(124, 272, 180, 2, true);
    expect(b.x).toBe(124);
    expect(c.x - b.x).toBe(b.x - a.x);
    expect(a.y).toBeGreaterThan(272 + 90);
    expect(c.x + PIPS.sizePx.portrait / 2 - (a.x - PIPS.sizePx.portrait / 2)).toBeLessThanOrEqual(
      200,
    );
  });

  it('shows the newest freed and counts the rest', () => {
    expect(bandFaces(['a', 'b', 'c', 'd', 'e'], 3)).toEqual({ shown: ['c', 'd', 'e'], more: 2 });
    expect(bandFaces(['a'], 3)).toEqual({ shown: ['a'], more: 0 });
  });
});

describe('a broken padlock smashes away (owner, 2026-12-25)', () => {
  it('a locked pip is whole; a broken one jolts and is then gone for good', () => {
    expect(pipSmash(-1, PIPS.smashMs, PIPS.smashPeak)).toBe(1);
    const mid = pipSmash(PIPS.smashMs / 2, PIPS.smashMs, PIPS.smashPeak);
    expect(mid).toBeGreaterThan(1);
    expect(mid).toBeLessThanOrEqual(PIPS.smashPeak);
    expect(pipSmash(PIPS.smashMs, PIPS.smashMs, PIPS.smashPeak)).toBeNull();
    expect(pipSmash(60000, PIPS.smashMs, PIPS.smashPeak)).toBeNull();
  });
});

describe('the drawn padlock hangs looser as locks go', () => {
  it('tilts and drops more with each lock broken', async () => {
    const { looseHang } = await import('../../src/scenes/carnival/arcLocks');
    const a = looseHang(0, 0);
    const b = looseHang(1, 0);
    const c = looseHang(2, 0);
    expect(a.angle).toBe(0);
    expect(a.drop).toBe(0);
    expect(b.angle).toBeLessThan(c.angle);
    expect(b.drop).toBeLessThan(c.drop);
  });
});
