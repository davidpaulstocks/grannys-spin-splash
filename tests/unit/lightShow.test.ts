import { describe, expect, it } from 'vitest';

import { SpinnerState } from '../../src/entities/spinner/spinner.types';
import {
  bandEnergy,
  beatKick,
  beatLanded,
  clockBeatPhase,
  edgeGlow,
  KICK_MS,
} from '../../src/scenes/game/lightShowRules';

const { STOPPED, SLOW, MEDIUM, FULL } = SpinnerState;

describe('the light show', () => {
  it('reads the band: silent is nothing, everyone at full speed is everything', () => {
    expect(bandEnergy([])).toBe(0);
    expect(bandEnergy([STOPPED, STOPPED])).toBe(0);
    expect(bandEnergy([FULL, FULL, FULL])).toBe(1);
    expect(bandEnergy([FULL, STOPPED])).toBe(0.5);
    expect(bandEnergy([SLOW])).toBeLessThan(bandEnergy([MEDIUM]));
    expect(bandEnergy([MEDIUM])).toBeLessThan(bandEnergy([FULL]));
  });

  it('knows a beat has landed when the phase wraps round, not when it creeps', () => {
    expect(beatLanded(0.95, 0.02)).toBe(true);
    expect(beatLanded(0.4, 0.45)).toBe(false);
    expect(beatLanded(0.45, 0.4)).toBe(false);
  });

  it('keeps the beat by the clock when there is no sound to ask', () => {
    expect(clockBeatPhase(0, 120)).toBe(0);
    expect(clockBeatPhase(250, 120)).toBeCloseTo(0.5);
    expect(clockBeatPhase(500, 120)).toBeCloseTo(0);
    expect(clockBeatPhase(750, 60)).toBeCloseTo(0.75);
  });

  it('kicks hardest as the beat lands and is still again before the next', () => {
    expect(beatKick(0)).toBe(1);
    expect(beatKick(KICK_MS / 2)).toBeGreaterThan(0);
    expect(beatKick(KICK_MS / 2)).toBeLessThan(0.5);
    expect(beatKick(KICK_MS)).toBe(0);
    expect(beatKick(-5)).toBe(0);
    const FASTEST_BEAT_MS = 60_000 / 152;
    expect(KICK_MS).toBeLessThan(FASTEST_BEAT_MS);
  });

  it('leaves the edges dark for a thin band and lights them with a full one, most on the beat', () => {
    expect(edgeGlow(0.1, 1, false)).toBe(0);
    expect(edgeGlow(1, 1, false)).toBeGreaterThan(edgeGlow(0.5, 1, false));
    expect(edgeGlow(1, 1, false)).toBeGreaterThan(edgeGlow(1, 0, false));
    expect(edgeGlow(1, 0, false)).toBeGreaterThan(0);
    expect(edgeGlow(0, 1, true)).toBeGreaterThan(edgeGlow(1, 1, false));
  });

  it('never flashes hard: the glow stays a tint', () => {
    const SOFT = 0.35;
    for (const energy of [0, 0.5, 1]) {
      for (const kick of [0, 0.5, 1]) {
        expect(edgeGlow(energy, kick, true)).toBeLessThanOrEqual(SOFT);
        expect(edgeGlow(energy, kick, false)).toBeLessThanOrEqual(SOFT);
      }
    }
  });
});

describe('pointing out the instruments still missing', () => {
  it('waits for half the band, and stops when the band is full', async () => {
    const { hintsMissing } = await import('../../src/scenes/game/lightShowRules');
    expect(hintsMissing(0, 4)).toBe(false);
    expect(hintsMissing(1, 4)).toBe(false);
    expect(hintsMissing(2, 4)).toBe(true);
    expect(hintsMissing(3, 4)).toBe(true);
    expect(hintsMissing(4, 4)).toBe(false);
    expect(hintsMissing(0, 1)).toBe(false);
  });
});
