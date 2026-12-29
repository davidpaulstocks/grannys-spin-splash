import { describe, expect, it } from 'vitest';

import {
  AIM_OPTION,
  FREEAIM,
  OPTION_B_STRENGTH,
  SLOWMO,
  optionFrom,
} from '../../src/scenes/carnival/freeaim/freeaim.data';
import { arcOnce } from '../../src/scenes/carnival/freeaim/arcRules';
import {
  drawnToward,
  fingerFullPull,
  freeAimOn,
  kindOf,
  pullWeight,
  skyCeiling,
} from '../../src/scenes/carnival/freeaim/freeaimRules';
import { paceFor, slowDue, slowShare } from '../../src/scenes/carnival/freeaim/slowmoRules';

const SOFT = { core: 22, fade: 52, keep: 10, wmax: 0.8 };

describe('the aim options', () => {
  it("plays today's aim (option a) unless a test build asks for b or c", () => {
    expect(AIM_OPTION).toBe('a');
    expect(optionFrom('', true)).toBe('a');
    expect(optionFrom('?aimopt=b', true)).toBe('b');
    expect(optionFrom('?aimopt=c', true)).toBe('c');
    expect(optionFrom('?aimopt=zzz', true)).toBe('a');
    expect(optionFrom('?aimopt=c', false)).toBe('a');
    expect(freeAimOn()).toBe(false);
  });
  it('option a, c carry no soft pull; option b would carry a gentle one per input', () => {
    for (const k of ['mouse', 'finger', 'stick'] as const) {
      expect(pullWeight(0, FREEAIM[k].point)).toBe(0);
      expect(pullWeight(0, FREEAIM[k].line)).toBe(0);
      expect(FREEAIM[k].snapPad).toBe(0);
      expect(OPTION_B_STRENGTH[k]).toBeGreaterThan(0);
      expect(OPTION_B_STRENGTH[k]).toBeLessThan(1);
    }
  });
  it('the soft rule, when dialled back in, falls off smoothly and never reaches full', () => {
    let prev = pullWeight(0, SOFT);
    expect(prev).toBeCloseTo(0.8);
    for (let gap = 1; gap < 120; gap++) {
      const w = pullWeight(gap, SOFT);
      expect(w).toBeLessThanOrEqual(prev + 1e-9);
      expect(w).toBeLessThan(1);
      prev = w;
    }
    expect(pullWeight(200, SOFT)).toBe(0);
    expect(pullWeight(40, SOFT, true)).toBeGreaterThan(pullWeight(40, SOFT, false));
    expect(drawnToward({ x: 0, y: 0 }, { x: 10, y: 0 }, 0.5).x).toBe(5);
  });
  it('tells the inputs apart', () => {
    expect(kindOf(false, false)).toBe('mouse');
    expect(kindOf(true, false)).toBe('finger');
    expect(kindOf(true, true)).toBe('stick');
  });
});

describe('reach: a full pull can go all the way', () => {
  it('a finger with little room under it still has its full pull inside the room', () => {
    expect(fingerFullPull(400, 720, 300)).toBe(300);
    expect(fingerFullPull(200, 720, 300)).toBeCloseTo(184);
    expect(fingerFullPull(20, 720, 300)).toBeCloseTo(720 * 0.18);
  });
  it('a landing can go as high as the highest creature, not steer to it', () => {
    const o = { x: 200, y: 800 };
    const up = -Math.PI / 2;
    const d = skyCeiling(o, up, [{ t: { y: -100 } }, { t: { y: 300 } }], -400);
    expect(d).toBeCloseTo(900);
    expect(skyCeiling(o, 0, [{ t: { y: -100 } }], -400)).toBeUndefined();
    expect(skyCeiling(o, up, [{ t: { y: -900, fixed: true } }], -400)).toBeUndefined();
    expect(skyCeiling(o, up, [{ t: { y: -900 } }], -400)).toBeCloseTo(800 + 400 - 24);
  });
});

describe('one throw is one arc', () => {
  const run = (lifts: number[]): number[] => {
    const key = {};
    return lifts.map((l) => arcOnce(key, l));
  };
  const reversals = (a: number[]): number => {
    let dir = 0;
    let n = 0;
    for (let i = 1; i < a.length; i++) {
      const d = a[i] - a[i - 1];
      if (Math.abs(d) < 1e-9) continue;
      const nd = d > 0 ? 1 : -1;
      if (dir !== 0 && nd !== dir) n++;
      dir = nd;
    }
    return n;
  };
  it('a clean arc is untouched', () => {
    const arc = [0, 10, 18, 22, 20, 14, 6, 0];
    expect(run(arc)).toEqual(arc);
  });
  it('a chase that lifts it again after the peak (climb, dip, climb) is held down', () => {
    const wander = [0, 12, 22, 14, 6, 18, 30, 9, 0, 4, 0];
    const out = run(wander);
    expect(reversals(out)).toBeLessThanOrEqual(1);
    expect(Math.max(...out)).toBe(22);
    expect(out[out.length - 1]).toBe(0);
  });
  it('a dip while still climbing is not drawn', () => {
    expect(run([0, 5, 4.9, 9, 12, 8])).toEqual([0, 5, 5, 9, 12, 8]);
  });
});

describe('slow-mo only on a predicted hit', () => {
  it('is due only for a flight at a creature that will meet it', () => {
    expect(slowDue(3, true)).toBe(true);
    expect(slowDue(3, false)).toBe(false);
    expect(slowDue(null, true)).toBe(false);
  });
  it('never slows a miss, a near miss or a throw at nothing', () => {
    for (const ms of [0, 50, 150, 300, 800]) {
      expect(paceFor(3, false, ms, 900, 1.4)).toBe(1);
      expect(paceFor(null, true, ms, 900, 1.4)).toBe(1);
    }
  });
  it('slows a hit only in its last 0.2 to 0.35 s, eased in and out', () => {
    expect(slowShare(SLOWMO.maxMs + 1, 900)).toBe(1);
    expect(slowShare(0, 900)).toBe(1);
    const shares: number[] = [];
    for (let ms = SLOWMO.maxMs; ms >= 0; ms -= 5) shares.push(slowShare(ms, 900));
    expect(Math.min(...shares)).toBeCloseTo(SLOWMO.speed, 1);
    expect(SLOWMO.maxMs).toBeLessThanOrEqual(350);
    expect(SLOWMO.minMs).toBeGreaterThanOrEqual(200);
    const first = shares.findIndex((s) => s < 1);
    const low = shares.indexOf(Math.min(...shares));
    for (let i = first; i < low; i++) expect(shares[i + 1]).toBeLessThanOrEqual(shares[i] + 1e-9);
    expect(shares[shares.length - 1]).toBeGreaterThan(Math.min(...shares));
    // The window is at least `minMs` even for a very short flight.
    expect(slowShare(SLOWMO.minMs - 5, 100)).toBeLessThan(1);
  });
});
