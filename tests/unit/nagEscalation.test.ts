import { describe, expect, it } from 'vitest';

import {
  ESCALATE,
  nagStrength,
  nextAway,
  reachDemoDue,
  repeatDue,
  sparkleDue,
} from '../../src/scenes/concert/teach/nagEscalation';

/** A 60 s timeline of 100 ms frames with the aim never on the target. */
function runMinute(buyable: boolean): {
  repeats: number[];
  sparkles: number[];
  reach: number[];
  strength: number[];
} {
  const out = {
    repeats: [] as number[],
    sparkles: [] as number[],
    reach: [] as number[],
    strength: [] as number[],
  };
  let waited = 0;
  let away = 0;
  for (let t = 100; t <= 60_000; t += 100) {
    const prev = waited;
    waited += 100;
    away = nextAway(away, false, 100);
    if (repeatDue(prev, waited, away)) out.repeats.push(t);
    if (sparkleDue(prev, waited, buyable)) out.sparkles.push(t);
    if (reachDemoDue(prev, waited, away)) out.reach.push(t);
    out.strength.push(nagStrength(waited >= 5000, waited, away));
  }
  return out;
}

describe('nag escalation over a minute with no hit', () => {
  const r = runMinute(true);
  it('pops again at 12 s and every 8 s after, to the end of the minute', () => {
    expect(r.repeats).toEqual([12_000, 20_000, 28_000, 36_000, 44_000, 52_000, 60_000]);
  });
  it('shows the touch reach demo once, at 12 s', () => {
    expect(r.reach).toEqual([12_000]);
  });
  it('sparkles a buyable chair every 6 s', () => {
    expect(r.sparkles).toEqual([
      6000, 12_000, 18_000, 24_000, 30_000, 36_000, 42_000, 48_000, 54_000, 60_000,
    ]);
  });
  it('never sparkles an unaffordable chair', () => {
    expect(runMinute(false).sparkles).toEqual([]);
  });
  it('is quiet before 5 s, normal to 12 s and stronger after, never silent again', () => {
    expect(r.strength[10]).toBe(0);
    expect(r.strength[60]).toBe(1);
    expect(r.strength.slice(120)).not.toContain(0);
    expect(r.strength.slice(120).every((s) => s === 2)).toBe(true);
  });
});

describe('the aim being on the target', () => {
  it('resets the away clock, so the strong prompt waits for the aim to drift off again', () => {
    expect(nextAway(15_000, true, 100)).toBe(0);
    expect(nagStrength(true, 30_000, 2000)).toBe(1);
    expect(repeatDue(11_900, 12_000, 2000)).toBe(false);
  });
  it('has the numbers the rule names', () => {
    expect(ESCALATE.afterMs).toBe(12_000);
  });
});
