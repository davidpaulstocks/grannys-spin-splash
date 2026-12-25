import { describe, expect, it } from 'vitest';

import { BLAST, BLAST_PAY, CHARGE, PLAY_MODEL } from '../../src/scenes/carnival/charge/charge.data';
import {
  ChargeMeter,
  blastAdvantage,
  blastShape,
  chainAfter,
  cycleSeconds,
  pickPops,
  popPayScale,
  reachAlong,
  type BlastShape,
} from '../../src/scenes/carnival/charge/chargeRules';

const UP = -Math.PI / 2;

/** A blast shape that must exist. */
function shape(share: number, aim = 300, rise = 560): BlastShape {
  const b = blastShape(share, aim, rise, 1280, 720);
  if (!b) throw new Error('no shape');
  return b;
}
const M = { x: 640, y: 640 };

/** Feeds a pull held at `p` from `from` to `to` ms in 16 ms frames; returns the last share. */
function hold(m: ChargeMeter, from: number, to: number, p = { x: 600, y: 700 }): number {
  let s = 0;
  for (let t = from; t <= to; t += 16) s = m.feed(t, p, true);
  return s;
}

describe('charge curve', () => {
  it('builds nothing during the still beat, then rises linearly to full', () => {
    const m = new ChargeMeter();
    expect(hold(m, 0, CHARGE.stillMs - 20)).toBe(0);
    const half = hold(m, CHARGE.stillMs - 4, CHARGE.stillMs + CHARGE.fillMs / 2);
    expect(half).toBeGreaterThan(0.45);
    expect(half).toBeLessThan(0.55);
    expect(
      hold(m, CHARGE.stillMs + CHARGE.fillMs / 2 + 16, CHARGE.stillMs + CHARGE.fillMs + 40),
    ).toBe(1);
  });

  it('a moving aim drag never charges', () => {
    const m = new ChargeMeter();
    let s = 0;
    for (let t = 0; t < 3000; t += 16)
      s = m.feed(t, { x: 600 + ((t / 16) % 2) * 40, y: 700 }, true);
    expect(s).toBe(0);
  });

  it('small aim corrections keep pressure once it has started', () => {
    const m = new ChargeMeter();
    hold(m, 0, CHARGE.stillMs + 200);
    const s = m.feed(CHARGE.stillMs + 400, { x: 640, y: 720 }, true);
    expect(s).toBeGreaterThan(0.2);
  });

  it('slackening below the minimum pull starts again from nothing', () => {
    const m = new ChargeMeter();
    hold(m, 0, 1200);
    expect(m.feed(1216, { x: 600, y: 700 }, false)).toBe(0);
    expect(m.feed(1232, { x: 600, y: 700 }, true)).toBe(0);
  });
});

describe('quick pulls are unchanged', () => {
  it('a release before about half a second is a plain throw with no cool-down', () => {
    const m = new ChargeMeter();
    hold(m, 0, 400);
    expect(m.release(400)).toBe(0);
    expect(m.cooldown(401)).toBe(1);
    expect(blastShape(0, 300, 600, 1280, 720)).toBeNull();
  });

  it('the plain-throw threshold sits past half a second of holding', () => {
    expect(CHARGE.stillMs + CHARGE.minShare * CHARGE.fillMs).toBeGreaterThan(450);
  });
});

describe('cool-down', () => {
  it('a blast blocks the next pressure for the cool-down, then it builds again', () => {
    const m = new ChargeMeter();
    hold(m, 0, 2200);
    expect(m.release(2200)).toBe(1);
    expect(m.cooldown(2200 + CHARGE.cooldownMs / 2)).toBeCloseTo(0.5, 1);
    expect(hold(m, 2216, 2200 + CHARGE.cooldownMs - 16)).toBe(0);
    const after = 2200 + CHARGE.cooldownMs;
    expect(hold(m, after, after + CHARGE.stillMs + CHARGE.fillMs + 32)).toBe(1);
  });
});

describe('shapes', () => {
  it('grow smoothly: holding longer is always bigger', () => {
    let prev = shape(CHARGE.minShare);
    for (let s = CHARGE.minShare + 0.05; s <= 1; s += 0.05) {
      const b = shape(s);
      expect(b.length).toBeGreaterThanOrEqual(prev.length);
      expect(b.halfEnd).toBeGreaterThanOrEqual(prev.halfEnd);
      expect(b.popRadius).toBeGreaterThanOrEqual(prev.popRadius);
      prev = b;
    }
  });

  it('25% is one streak with a 3x splash; 60% is a fan of 5; full is the sheet', () => {
    const q = shape(0.25);
    expect(q.streaks).toBe(1);
    expect(q.popRadius).toBeCloseTo(BLAST.bombRadiusPx * 3);
    expect(shape(0.6).streaks).toBe(5);
    const f = shape(1);
    expect(f.full).toBe(true);
    expect(f.streaks).toBe(0);
  });

  it('the full blast covers 40% of the width at the top and the whole height', () => {
    const rise = 560;
    const f = shape(1, 300, rise);
    expect(f.length).toBeGreaterThan(rise);
    expect(reachAlong(M.x + 1280 * 0.19, M.y - rise, 0, M, UP, f)).not.toBeNull();
    expect(reachAlong(M.x + 1280 * 0.26, M.y - rise, 0, M, UP, f)).toBeNull();
  });
});

describe('caps', () => {
  it('pops nearest first, at most the cap, timed along the sweep', () => {
    const f = shape(1);
    const things = Array.from({ length: 80 }, (_, i) => ({ x: 640, y: 600 - i * 6, r: 20, id: i }));
    const pops = pickPops(things, M, UP, f, BLAST.maxPops);
    expect(pops).toHaveLength(BLAST.maxPops);
    expect(pops[0]?.thing.id).toBe(0);
    const delays = pops.map((q) => q.delayMs);
    for (let i = 1; i < delays.length; i++)
      expect(delays[i]).toBeGreaterThanOrEqual(delays[i - 1] ?? 0);
    expect(pops.at(-1)?.delayMs ?? 0).toBeLessThanOrEqual(BLAST.sweepLeadMs + BLAST.sweepMs);
  });

  it('nothing behind the launcher or off to the side is popped', () => {
    const f = shape(1);
    expect(reachAlong(640, 700, 10, M, UP, f)).toBeNull();
    expect(reachAlong(40, 560, 10, M, UP, f)).toBeNull();
  });

  it('the chain grows by at most a few links per blast', () => {
    expect(chainAfter(5, 35)).toBe(5 + BLAST.chainAddMax);
    expect(chainAfter(5, 3)).toBe(8);
  });

  it('only the first pops pay in full', () => {
    expect(popPayScale(0)).toBe(1);
    expect(popPayScale(BLAST_PAY.fullPayPops)).toBe(BLAST_PAY.tailPayScale);
  });
});

describe('balance', () => {
  it('a cycle is the hold and the pump-back (about 4.6 s)', () => {
    expect(cycleSeconds()).toBeCloseTo(4.6, 1);
  });

  it('perfect charge cycling on a crowded screen pays at most about 1.5x normal chain play', () => {
    expect(blastAdvantage(PLAY_MODEL.blastPops)).toBeLessThanOrEqual(1.5);
  });

  it('a blast on an ordinary wave is still worth about a cycle of normal play', () => {
    const a = blastAdvantage(PLAY_MODEL.typicalBlastPops);
    expect(a).toBeGreaterThan(0.8);
    expect(a).toBeLessThan(1.3);
  });
});
