import { describe, expect, it } from 'vitest';

import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import { ENGINES } from '../../src/scenes/carnival/launchers/engine.data';
import {
  SCALE_CLASSES,
  heldInHands,
  rigHeightFor,
  rigHeightShare,
  scaleAgainstToday,
} from '../../src/scenes/carnival/launchers/scaleRules';
import { RIG_HEIGHT_SHARE, RIG_HEIGHT_SHARE_UPRIGHT } from '../../src/scenes/show/rig/rigRules';

describe('scale classes', () => {
  it('grow from 0.88 to 1.5 times today, the hands shrinking as the rig grows', () => {
    expect(scaleAgainstToday(1)).toBeCloseTo(0.875, 2);
    expect(scaleAgainstToday(6)).toBeCloseTo(1.5, 2);
    for (const c of [2, 3, 4, 5, 6] as const) {
      expect(SCALE_CLASSES[c].uprightShare).toBeGreaterThan(
        SCALE_CLASSES[(c - 1) as 1].uprightShare,
      );
      expect(SCALE_CLASSES[c].handsMax).toBeLessThanOrEqual(SCALE_CLASSES[(c - 1) as 1].handsMax);
    }
  });
  it('hands hold S1 to S4; a tiny Granny works S5 and S6', () => {
    expect([1, 2, 3, 4, 5, 6].map((c) => heldInHands(c as 1))).toEqual([
      true,
      true,
      true,
      true,
      false,
      false,
    ]);
    expect(SCALE_CLASSES[5].tinyGranny).toBeGreaterThan(SCALE_CLASSES[6].tinyGranny);
    expect(SCALE_CLASSES[4].tinyGranny).toBe(0);
  });
  it('sideways keeps the same ratio to today', () => {
    expect(rigHeightShare(6, false) / RIG_HEIGHT_SHARE).toBeCloseTo(scaleAgainstToday(6), 5);
    expect(rigHeightShare(3, true)).toBe(0.34);
  });
  it('changes nothing for a launcher whose new art is not in, and stands one whose art is in at its class', () => {
    for (const r of LAUNCHER_CATALOG) {
      if (r.artReady) {
        expect(rigHeightFor(r.id, true, true), r.id).toBe(rigHeightShare(r.scale, true));
        expect(rigHeightFor(r.id, false, true), r.id).toBe(rigHeightShare(r.scale, false));
        continue;
      }
      expect(rigHeightFor(r.id, true, r.artReady)).toBe(RIG_HEIGHT_SHARE_UPRIGHT);
      expect(rigHeightFor(r.id, false, r.artReady)).toBe(RIG_HEIGHT_SHARE);
    }
    expect(rigHeightFor('macaron_blaster', true, true)).toBe(0.48);
    expect(rigHeightFor('macaron_blaster', true, false)).toBe(RIG_HEIGHT_SHARE_UPRIGHT);
  });
});

describe('engine data (not yet read by play)', () => {
  it('has the ten engines, each drawing within its beat, the giants slowest', () => {
    const ids = Object.keys(ENGINES);
    expect(ids.length).toBe(10);
    for (const e of Object.values(ENGINES)) expect(e.drawMs).toBeLessThan(e.beatMs);
    expect(ENGINES.colossus.beatMs).toBeGreaterThan(ENGINES.trebuchet.beatMs);
    expect(ENGINES.trebuchet.beatMs).toBeGreaterThan(ENGINES.sling.beatMs);
    for (const r of LAUNCHER_CATALOG) expect(ENGINES[r.engine], r.id).toBeDefined();
  });
});
