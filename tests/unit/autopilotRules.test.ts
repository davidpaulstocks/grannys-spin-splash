import { describe, expect, it } from 'vitest';

import { AUTOPILOT } from '../../src/scenes/concert/autopilot/autopilot.data';
import {
  autopilotEligible,
  autopilotStarts,
  glideToward,
  pickSweepTarget,
  type AutopilotGate,
  type SweepCandidate,
} from '../../src/scenes/concert/autopilot/autopilotRules';

const GATE: AutopilotGate = {
  finale: false,
  complete: false,
  completedPlaces: 0,
  placeIndex: 0,
  openMs: 0,
  busy: false,
  menace: false,
  coaching: false,
};
const band = (...charges: number[]): SweepCandidate[] =>
  charges.map((charge, id) => ({ id, x: id * 100, y: 0, charge }));

describe('autopilotEligible', () => {
  it('helps the first-ever Garden at any time', () => {
    expect(autopilotEligible({ ...GATE, openMs: 90_000 })).toBe(true);
  });
  it('helps a later place only in its first 20 s', () => {
    expect(autopilotEligible({ ...GATE, placeIndex: 2, completedPlaces: 2, openMs: 19_000 })).toBe(
      true,
    );
    expect(autopilotEligible({ ...GATE, placeIndex: 2, completedPlaces: 2, openMs: 21_000 })).toBe(
      false,
    );
  });
  it('never helps a player who has freed three places', () => {
    expect(autopilotEligible({ ...GATE, completedPlaces: 3 })).toBe(false);
  });
  it('never runs in the finale, a replay, a menace or while busy', () => {
    for (const patch of [{ finale: true }, { complete: true }, { menace: true }, { busy: true }]) {
      expect(autopilotEligible({ ...GATE, ...patch })).toBe(false);
    }
  });
});

describe('autopilotStarts', () => {
  it('waits for 2.5 s of stillness', () => {
    expect(autopilotStarts(true, AUTOPILOT.idleMs - 1)).toBe(false);
    expect(autopilotStarts(true, AUTOPILOT.idleMs)).toBe(true);
  });
  it('gives a phone coach longer to teach first', () => {
    expect(autopilotStarts(true, AUTOPILOT.idleMs, true)).toBe(false);
    expect(autopilotStarts(true, AUTOPILOT.coachIdleMs, true)).toBe(true);
  });
  it('never starts when not eligible', () => {
    expect(autopilotStarts(false, 60_000)).toBe(false);
  });
});

describe('pickSweepTarget', () => {
  it('has nobody to water in an empty band', () => {
    expect(pickSweepTarget([], null, 0)).toBeNull();
  });
  it('starts on the quietest instrument', () => {
    expect(pickSweepTarget(band(1, 0.2, 0.6), null, 0)).toBe(1);
  });
  it('stays on one instrument until its minimum dwell', () => {
    expect(pickSweepTarget(band(1, 0), 0, AUTOPILOT.dwellMinMs - 1)).toBe(0);
  });
  it('moves on once the instrument is full', () => {
    expect(pickSweepTarget(band(1, 0.3, 0.5), 0, AUTOPILOT.dwellMinMs)).toBe(1);
  });
  it('moves on after the longest dwell even if it is not full', () => {
    expect(pickSweepTarget(band(0.4, 0.1), 0, AUTOPILOT.dwellMaxMs)).toBe(1);
  });
  it('keeps watering a quiet instrument until the longest dwell', () => {
    expect(pickSweepTarget(band(0.4, 0.1), 0, AUTOPILOT.dwellMaxMs - 1)).toBe(0);
  });
  it('stays on a lone instrument', () => {
    expect(pickSweepTarget(band(1), 0, 99_999)).toBe(0);
  });
  it('takes the nearer of two equally quiet instruments', () => {
    expect(pickSweepTarget(band(1, 0.2, 0.2), 0, AUTOPILOT.dwellMinMs)).toBe(1);
  });
});

describe('glideToward', () => {
  it('moves part of the way and never overshoots', () => {
    const p = glideToward({ x: 0, y: 0 }, { x: 100, y: 0 }, 16);
    expect(p.x).toBeGreaterThan(0);
    expect(p.x).toBeLessThan(100);
  });
  it('stands still with no time passing', () => {
    expect(glideToward({ x: 5, y: 5 }, { x: 100, y: 0 }, 0)).toEqual({ x: 5, y: 5 });
  });
});

describe('the NEXT ring', () => {
  const gate = {
    finale: false,
    complete: false,
    completedPlaces: 1,
    placeIndex: 1,
    openMs: 3000,
    busy: false,
    menace: false,
    coaching: false,
  };
  it('shows in a new place for a newcomer in its first 12 s only', async () => {
    const { nextRingShows } = await import('../../src/scenes/concert/autopilot/autopilotRules');
    expect(nextRingShows(gate)).toBe(true);
    expect(nextRingShows({ ...gate, placeIndex: 0 })).toBe(false);
    expect(nextRingShows({ ...gate, openMs: 12_000 })).toBe(false);
    expect(nextRingShows({ ...gate, completedPlaces: 3 })).toBe(false);
    expect(nextRingShows({ ...gate, menace: true })).toBe(false);
  });
  it('picks the quietest instrument that is not already full', async () => {
    const { quietestId } = await import('../../src/scenes/concert/autopilot/autopilotRules');
    const c = (id: number, charge: number) => ({ id, x: 0, y: 0, charge });
    expect(quietestId([c(1, 0.5), c(2, 0.1), c(3, 0.95)])).toBe(2);
    expect(quietestId([c(1, 0.95)])).toBeNull();
  });
});
