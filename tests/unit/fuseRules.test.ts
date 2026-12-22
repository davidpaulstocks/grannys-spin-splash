import { describe, expect, it } from 'vitest';

import { fuseOnFrom } from '../../src/scenes/carnival/fuse/fuseArm';
import {
  createFuse,
  hitFuse,
  isReady,
  jitter01,
  promptCrackTimes,
  ringFill,
  type FuseState,
} from '../../src/scenes/carnival/fuse/fuseRules';
import { FUSES } from '../../src/scenes/carnival/fuse/fuses.data';
import { floodLevel } from '../../src/scenes/carnival/fuse/payoffs/floodRules';

const BUTTON =
  FUSES[0] ??
  (() => {
    throw new Error('no fuse row');
  })();
const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 13);

describe('jitter', () => {
  it('stays in [-1, 1] and repeats', () => {
    for (const s of SEEDS) {
      const v = jitter01(s, 3);
      expect(v).toBeGreaterThanOrEqual(-1);
      expect(v).toBeLessThanOrEqual(1);
      expect(jitter01(s, 3)).toBe(v);
    }
  });
});

describe('the button fuse', () => {
  it('is first ready at 44 s plus or minus 3', () => {
    for (const s of SEEDS) {
      const at = createFuse(BUTTON, s).readyAtMs;
      expect(at).toBeGreaterThanOrEqual(41000);
      expect(at).toBeLessThanOrEqual(47000);
    }
  });

  it('is ready again 30 to 42 s after each crack, never twice within 30 s', () => {
    for (const s of SEEDS) {
      let f = createFuse(BUTTON, s);
      for (let n = 1; n < 4; n++) {
        const r = hitFuse(f, f.readyAtMs);
        expect(r.outcome).toBe('crack');
        const gap = r.state.readyAtMs - f.readyAtMs;
        expect(gap).toBeGreaterThanOrEqual(30000);
        expect(gap).toBeLessThanOrEqual(42000);
        f = r.state;
      }
    }
  });

  it('a hit while not ready only tinks and never advances a stage', () => {
    const f = createFuse(BUTTON, 5);
    for (let t = 0; t < f.readyAtMs - 1; t += 997) {
      const r = hitFuse(f, t);
      expect(r.outcome).toBe('tink');
      expect(r.state.cracks).toBe(0);
      expect(isReady(f, t)).toBe(false);
    }
  });

  it('the tink climbs a note within a burst and starts again after a gap', () => {
    let f: FuseState = createFuse(BUTTON, 5);
    const idx: number[] = [];
    for (const t of [1000, 1300, 1600, 1900, 9000]) {
      const r = hitFuse(f, t);
      f = r.state;
      idx.push(r.tinkIndex);
    }
    expect(idx).toEqual([0, 1, 2, 3, 0]);
  });

  it('cannot be cracked a fifth time before 170 s of live play, for any seed', () => {
    for (const s of SEEDS) {
      const times = promptCrackTimes(BUTTON, s);
      expect(times).toHaveLength(5);
      expect(times[4]).toBeGreaterThanOrEqual(170000);
      for (let i = 1; i < times.length; i++)
        expect((times[i] ?? 0) - (times[i - 1] ?? 0)).toBeGreaterThanOrEqual(30000);
    }
  });

  it('a late player is never rushed: the next crack counts from the crack, not the glow', () => {
    const f = createFuse(BUTTON, 9);
    const late = f.readyAtMs + 20000;
    const r = hitFuse(f, late);
    expect(r.state.readyAtMs - late).toBeGreaterThanOrEqual(30000);
  });

  it('after the fifth crack a shot sets it off only once the press delay is over', () => {
    let f = createFuse(BUTTON, 3);
    let now = 0;
    for (let i = 0; i < 5; i++) {
      now = f.readyAtMs;
      f = hitFuse(f, now).state;
    }
    expect(hitFuse(f, now + 100).outcome).toBe('tink');
    expect(isReady(f, now + BUTTON.pressDelayMs)).toBe(true);
    const burst = hitFuse(f, now + BUTTON.pressDelayMs);
    expect(burst.outcome).toBe('burst');
    expect(burst.state.done).toBe(true);
    expect(hitFuse(burst.state, now + 99999).outcome).toBe('ignored');
  });

  it('the ring fills from 0 to 1 and is plain data that survives a copy', () => {
    const f = createFuse(BUTTON, 2);
    expect(ringFill(f, 0)).toBe(0);
    expect(ringFill(f, f.readyAtMs)).toBe(1);
    const copy = JSON.parse(JSON.stringify({ ...f, row: undefined })) as FuseState;
    expect(copy.cracks).toBe(0);
  });
});

describe('the flood and the arm', () => {
  it('rises, holds and drains within twelve seconds', () => {
    expect(floodLevel(0)).toBe(0);
    expect(floodLevel(750)).toBeCloseTo(0.5);
    expect(floodLevel(6000)).toBe(1);
    expect(floodLevel(11250)).toBeCloseTo(0.5);
    expect(floodLevel(12000)).toBe(0);
  });

  it('is on only when a test link says so', () => {
    expect(fuseOnFrom('')).toBe(false);
    expect(fuseOnFrom('?verb=carnival')).toBe(false);
    expect(fuseOnFrom('?verb=carnival&arm=fuse:on')).toBe(true);
    expect(fuseOnFrom('?arm=open:on,fuse:on')).toBe(true);
    expect(fuseOnFrom('?arm=fuse:off')).toBe(false);
  });
});
