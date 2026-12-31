/**
 * The quicker lobs (the owner: Splash Jr's big lobbed ball took too long in the air): no blaster's shot
 * takes longer than `MAX_FLIGHT_MS` to a landing at the standard distances, Splash Jr's is quicker than
 * it was, and the mega still hangs longer than a plain bomb (a lob stays a lob).
 */

import { afterEach, describe, expect, it } from 'vitest';

import { forceCalm } from '../../src/scenes/carnival/calm/calmRules';
import { flightSeconds } from '../../src/scenes/carnival/depthfire/depthFireRules';
import { forceQuickPace, setDirectness } from '../../src/scenes/carnival/fastfirst/fastFirst';

import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import {
  FLIGHT_BY_PAYLOAD,
  FLIGHT_CHECK_PX,
  MAX_FLIGHT_MS,
  QUICK_LOBS_ON,
} from '../../src/scenes/carnival/launchers/flight/flight.data';
import { flightSecondsFor } from '../../src/scenes/carnival/launchers/flight/flightTimeRules';
import type { LauncherId } from '../../src/scenes/carnival/launchers/launcher.types';
import { LAUNCHER_BY_GUN_PAY } from '../../src/scenes/carnival/launchers/launcher.data';

describe('quicker lobs', () => {
  it('is on', () => expect(QUICK_LOBS_ON).toBe(true));

  it('keeps every blaster within the flight cap at the standard distances', () => {
    expect(LAUNCHER_CATALOG.length).toBeGreaterThanOrEqual(78);
    for (const r of LAUNCHER_CATALOG) {
      const id = LAUNCHER_BY_GUN_PAY[r.id];
      expect(id, r.id).toBeDefined();
      for (const d of FLIGHT_CHECK_PX) {
        const ms = flightSecondsFor(id as LauncherId, d) * 1000;
        expect(ms, `${r.id} (${id}) at ${d}px`).toBeLessThanOrEqual(MAX_FLIGHT_MS);
      }
    }
  });

  it('flies Splash Jr quickly and leaves lobs with their lob', () => {
    expect(
      flightSecondsFor(LAUNCHER_BY_GUN_PAY.splashjr as LauncherId, 500) * 1000,
    ).toBeLessThanOrEqual(250);
    expect(FLIGHT_BY_PAYLOAD.mega.arc).toBeGreaterThanOrEqual(0.16);
    expect(FLIGHT_BY_PAYLOAD.lobber.arc).toBeGreaterThan(FLIGHT_BY_PAYLOAD.bomb.arc);
    expect(FLIGHT_BY_PAYLOAD.mega.ms).toBeGreaterThan(FLIGHT_BY_PAYLOAD.bomb.ms);
  });
});

describe('quicker calm flight (measured: Splash Jr took 0.75 s in the Garden)', () => {
  afterEach(() => {
    forceCalm(null);
    forceQuickPace(null);
    setDirectness(undefined);
  });

  it('keeps a later blaster’s throw to mid-field under half a second, and its apex', () => {
    forceCalm(true);
    setDirectness('splashjr');
    forceQuickPace(false);
    const slow = flightSeconds('throw', 0.5, false, false);
    forceQuickPace(true);
    const fast = flightSeconds('throw', 0.5, false, false);
    expect(slow).toBeGreaterThan(0.8);
    expect(fast).toBeLessThanOrEqual(0.4);
    for (const u of [0, 0.5, 1])
      expect(flightSeconds('lob', u, false, false)).toBeLessThanOrEqual(0.45);
  });
});
