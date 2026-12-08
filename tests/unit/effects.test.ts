import { describe, expect, it, vi } from 'vitest';

import { routeFor } from '../../src/audio/orchestra/compiledScore';
import { Ducker, FxChain, delayUnit } from '../../src/audio/orchestra/effects';
import type { Score, ScoreFx } from '../../src/audio/orchestra/score.types';
import { resolveScore } from '../../src/audio/scores';

/** A recording stand-in for an AudioParam. */
function param() {
  return {
    value: 0,
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}

/** A node that records what it is connected to. */
function node(extra: Record<string, unknown> = {}) {
  const connections: unknown[] = [];
  return {
    connect: (to: unknown) => connections.push(to),
    disconnect: vi.fn(),
    connections,
    ...extra,
  };
}

/** Just enough of a BaseAudioContext to build every effect. */
function fakeContext() {
  return {
    currentTime: 0,
    createGain: () => node({ gain: param() }),
    createDelay: () => node({ delayTime: param() }),
    createOscillator: () => node({ frequency: param(), start: vi.fn(), stop: vi.fn() }),
    createWaveShaper: () => node({ curve: null as Float32Array | null }),
    createBiquadFilter: () => node({ type: '', Q: param(), frequency: param() }),
  } as unknown as BaseAudioContext;
}

const DUCK = { seats: ['kick'], depth: 0.6, attackMs: 10, releaseMs: 120 };
const DELAY = { steps: 3, feedback: 0.4, mix: 0.3 };

const EVERYTHING: ScoreFx = {
  duck: DUCK,
  delay: DELAY,
  chorus: { depthMs: 6, rateHz: 0.8, mix: 0.4 },
  crush: { bits: 8 },
  wobble: { cents: 20, rateHz: 0.5 },
  fullness: { closedHz: 400, openHz: 12000 },
};

describe('channel routes', () => {
  const base = resolveScore('garden');

  it('leaves every channel ordinary in a score with no effects', () => {
    expect(routeFor(base, 'violin')).toEqual({ bypassDuck: false, delaySend: false });
    expect(routeFor(base, undefined)).toEqual({ bypassDuck: false, delaySend: false });
  });

  it('spares a ducking seat from the duck, and sends only the delayed seats', () => {
    const score: Score = {
      ...base,
      fx: { ...EVERYTHING, delay: { ...DELAY, seats: ['lead'] } },
    };
    expect(routeFor(score, 'kick')).toEqual({ bypassDuck: true, delaySend: false });
    expect(routeFor(score, 'lead')).toEqual({ bypassDuck: false, delaySend: true });
    expect(routeFor(score, 'pad')).toEqual({ bypassDuck: false, delaySend: false });
  });

  it('sends nothing per seat when the delay is on the whole band', () => {
    const score: Score = { ...base, fx: EVERYTHING };
    expect(routeFor(score, 'lead').delaySend).toBe(false);
  });
});

describe('ducking', () => {
  it('schedules a dip by depth over the attack and a rise over the release, at the note time', () => {
    const gain = param();
    new Ducker(gain as unknown as AudioParam, DUCK).trigger(2);
    const [dip, rise] = gain.setTargetAtTime.mock.calls;
    expect(dip?.slice(0, 2)).toEqual([expect.closeTo(0.4), 2]);
    expect(dip?.[2]).toBeCloseTo(0.01 / 3);
    expect(rise?.slice(0, 2)).toEqual([1, expect.closeTo(2.01)]);
    expect(rise?.[2]).toBeCloseTo(0.12 / 3);
  });
});

describe('fullness', () => {
  it('has no filter in the path when the score does not ask', () => {
    const input = node();
    const out = node();
    const chain = new FxChain(
      fakeContext(),
      input as unknown as AudioNode,
      out as unknown as AudioNode,
    );
    expect(input.connections).toEqual([out]);
    expect(() => chain.setFullness(0.5)).not.toThrow();
  });

  it('moves the cutoff exponentially between closed and open', () => {
    const ctx = fakeContext();
    const filters: { frequency: ReturnType<typeof param> }[] = [];
    const make = ctx.createBiquadFilter.bind(ctx);
    ctx.createBiquadFilter = () => {
      const filter = make() as unknown as { frequency: ReturnType<typeof param> };
      filters.push(filter);
      return filter as unknown as BiquadFilterNode;
    };
    const chain = new FxChain(ctx, node() as unknown as AudioNode, node() as unknown as AudioNode, {
      fullness: { closedHz: 400, openHz: 1600 },
    });
    const frequency = filters[0]?.frequency;
    expect(frequency?.value).toBe(1600);
    chain.setFullness(0, true);
    expect(frequency?.value).toBeCloseTo(400);
    chain.setFullness(0.5, true);
    expect(frequency?.value).toBeCloseTo(800);
    chain.setFullness(2, true);
    expect(frequency?.value).toBeCloseTo(1600);
    chain.setFullness(0.25);
    expect(frequency?.setTargetAtTime).toHaveBeenCalledWith(
      expect.closeTo(565.7, 0),
      0,
      expect.closeTo(0.05),
    );
  });
});

describe('the rest of the chain', () => {
  it('builds every effect on a plain context and takes it apart again', () => {
    const ctx = fakeContext();
    const chain = new FxChain(
      ctx,
      node() as unknown as AudioNode,
      node() as unknown as AudioNode,
      EVERYTHING,
    );
    const echo = delayUnit(ctx, DELAY, 0.125);
    expect(() => {
      chain.dispose();
      echo.dispose();
    }).not.toThrow();
  });
});
