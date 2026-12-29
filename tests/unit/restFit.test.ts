import { describe, expect, it } from 'vitest';

import {
  CLASS_MOTION,
  HIDE_BY_CLASS,
  HIDE_MAX,
  REST_FIT,
  TODAYS_MOTION,
} from '../../src/scenes/carnival/launchers/art/newArtLook.data';
import { restFit, type FitAsk } from '../../src/scenes/carnival/rig/restFit';
import { RIG_MAX_TURN, rigTurn } from '../../src/scenes/show/rig/rigRules';

/** A 16:9 view 720 tall (its band under the play line is 230 px) and an upright phone 1558 tall (623 px). */
const WIDE = { usualSinkPx: 96, bandPx: 720 * 0.32 };
const TALL = { usualSinkPx: 36, bandPx: 1558 * 0.4 };

/** Its rest top, px above the bottom edge (the launcher's own top: the pivot less its height). */
const topAbove = (ask: FitAsk): number => {
  const f = restFit(ask);
  return f.heightPx - f.sinkPx;
};

describe('a held launcher at rest', () => {
  it('sinks as the rig always has where that already keeps it under the line', () => {
    const f = restFit({ ...TALL, heightPx: 436, top: 0.02, keep: { hands: HIDE_MAX } });
    expect(f).toEqual({ heightPx: 436, sinkPx: 36 });
  });

  it('never sinks more than HIDE_MAX of its height, so its hands show', () => {
    const f = restFit({ ...WIDE, heightPx: 265, top: 0, keep: { hands: HIDE_MAX } });
    expect(f.heightPx).toBe(265);
    expect(f.sinkPx).toBeCloseTo(HIDE_MAX * 265);
  });

  it('stands smaller where sinking would hide its hands, its top on the line', () => {
    const ask = { ...WIDE, heightPx: 359, top: 0, keep: { hands: HIDE_MAX } } as const;
    const f = restFit(ask);
    expect(f.heightPx).toBeLessThan(359);
    expect(f.sinkPx).toBeCloseTo(HIDE_MAX * f.heightPx);
    expect(topAbove(ask)).toBeCloseTo(WIDE.bandPx);
  });
});

describe('a giant at rest, worked by a tiny Granny at its foot', () => {
  const giant = { top: 0.02, keep: { feet: 0.965 } } as const;
  /** Her feet's height above the bottom edge, px, for a fit. */
  const feetAbove = (h: number, sink: number): number => ((1 - 0.965) * h) / (1 - 0.02) - sink;

  it('keeps her feet in sight, just above the edge, sinking no further', () => {
    const f = restFit({ ...TALL, heightPx: 600, ...giant });
    expect(feetAbove(f.heightPx, f.sinkPx)).toBeCloseTo(REST_FIT.feetMarginPx);
  });

  it('is trimmed a little upright, so its rest top meets the line', () => {
    const ask = { ...TALL, heightPx: 0.44 * 1558, ...giant };
    const f = restFit(ask);
    expect(f.heightPx).toBeGreaterThan(0.9 * ask.heightPx);
    expect(topAbove(ask)).toBeCloseTo(TALL.bandPx);
  });

  it('never stands under the floor of its class height: sideways it may then rise above the line', () => {
    const ask = { ...WIDE, heightPx: 416, ...giant };
    const f = restFit(ask);
    expect(f.heightPx).toBeCloseTo(REST_FIT.floor * 416);
    expect(topAbove(ask)).toBeGreaterThan(WIDE.bandPx);
    expect(feetAbove(f.heightPx, f.sinkPx)).toBeCloseTo(REST_FIT.feetMarginPx);
  });

  it('copes with nothing to stand', () => {
    expect(restFit({ ...WIDE, heightPx: 0, ...giant }).heightPx).toBe(0);
    expect(
      Number.isFinite(restFit({ ...WIDE, heightPx: 400, top: 1, keep: { feet: 1 } }).sinkPx),
    ).toBe(true);
  });
});

describe('a launcher whose shot rides its cup down to the hands', () => {
  /** Its lowest seat's height above the bottom edge at a full pull, px. */
  const seatAbove = (ask: FitAsk): number => {
    const f = restFit(ask);
    return (
      ((1 - (ask.seatLow ?? 1)) * f.heightPx) / (1 - ask.top) - f.sinkPx - (ask.pullBackPx ?? 0)
    );
  };

  it('keeps that seat a margin above the bottom edge sideways, standing smaller if it must', () => {
    const ask = {
      ...WIDE,
      heightPx: 293,
      top: 0.023,
      keep: { hands: HIDE_MAX },
      seatLow: 0.75,
      pullBackPx: 18,
    } as const;
    const f = restFit(ask);
    expect(f.heightPx).toBeLessThan(293);
    expect(f.heightPx).toBeGreaterThanOrEqual(REST_FIT.floor * 293 - 1e-9);
    expect(seatAbove(ask)).toBeGreaterThanOrEqual(REST_FIT.seatMargin * f.heightPx - 1e-6);
    expect(topAbove(ask)).toBeLessThanOrEqual(WIDE.bandPx + 1e-6);
  });

  it('changes nothing where that seat is already high, or upright where there is room', () => {
    const base = { ...WIDE, heightPx: 293, top: 0.023, keep: { hands: HIDE_MAX } } as const;
    expect(restFit({ ...base, seatLow: 0.1, pullBackPx: 18 })).toEqual(restFit(base));
    const tall = { ...TALL, heightPx: 483, top: 0.023, keep: { hands: HIDE_MAX } } as const;
    expect(restFit({ ...tall, seatLow: 0.75, pullBackPx: 40 })).toEqual(restFit(tall));
  });
});

describe('a launcher on wheels', () => {
  it('hides less of its bottom than one in the hand, so its hands on the lever show', () => {
    expect(HIDE_BY_CLASS[4]).toBeLessThan(HIDE_BY_CLASS[1]);
    const f = restFit({ ...WIDE, heightPx: 359, top: 0, keep: { hands: HIDE_BY_CLASS[4] } });
    expect(f.sinkPx).toBeLessThanOrEqual(HIDE_BY_CLASS[4] * f.heightPx + 1e-9);
    expect(f.heightPx).toBeGreaterThanOrEqual(REST_FIT.floor * 359 - 1e-9);
  });
});

describe('how a launcher follows the aim by its class', () => {
  it('turns as it always did up to S3, less on wheels, barely as a giant', () => {
    expect(CLASS_MOTION[1]).toEqual({ ...TODAYS_MOTION, foreshorten: 0.8 });
    expect(CLASS_MOTION[3]).toEqual(CLASS_MOTION[1]);
    expect(rigTurn(500, 100)).toBe(RIG_MAX_TURN);
    for (const scale of [4, 5, 6] as const) {
      const m = CLASS_MOTION[scale];
      expect(Math.abs(rigTurn(500, 100, m.turn, m.maxTurn))).toBeLessThanOrEqual(m.maxTurn);
      expect(m.maxTurn).toBeLessThan(TODAYS_MOTION.maxTurn);
    }
    expect(CLASS_MOTION[6].maxTurn).toBeLessThan(CLASS_MOTION[5].maxTurn);
    expect(CLASS_MOTION[5].maxTurn).toBeLessThan(CLASS_MOTION[4].maxTurn);
    // A small aim to the side turns a giant by its share only.
    const m = CLASS_MOTION[5];
    expect(rigTurn(10, 500, m.turn, m.maxTurn)).toBeCloseTo(Math.atan2(10, 500) * m.turn);
    // A house never shrinks with a near aim.
    expect(CLASS_MOTION[5].foreshorten).toBe(1);
  });
});
