import { describe, expect, it } from 'vitest';

import {
  accentAllowed,
  chargeFor,
  chargesBySeat,
  chorusSounding,
  roomArc,
  shareBack,
} from '../../src/scenes/restore/sound/mixRules';
import {
  ARC_CHORUS,
  ARC_FULL_BAND,
  ARC_PART_MAX,
  CHORUS_SOUND_MS,
  SOAK_CHARGE_CAP,
} from '../../src/scenes/restore/sound/sound.data';

describe('mixRules', () => {
  it('charges from soak', () => {
    expect(chargeFor({ state: 'back', soak: 1 })).toBe(1);
    expect(chargeFor({ state: 'hidden', soak: 0 })).toBe(0);
    expect(chargeFor({ state: 'faded', soak: 0 })).toBe(0);
    expect(chargeFor({ state: 'soaking', soak: 0.4 })).toBe(0.4);
    expect(chargeFor({ state: 'soaking', soak: 0.99 })).toBe(SOAK_CHARGE_CAP);
  });
  it('charges by seat, all full in the chorus', () => {
    const ms = [
      { seat: 1, state: 'back' as const, soak: 1 },
      { seat: 0, state: 'faded' as const, soak: 0 },
    ];
    expect(chargesBySeat(ms, false)).toEqual([0, 1]);
    expect(chargesBySeat(ms, true)).toEqual([1, 1]);
  });
  it('the room opens with the share back and never falls as it grows', () => {
    const ms = (n: number, t: number) =>
      Array.from({ length: t }, (_, i) => ({
        state: i < n ? ('back' as const) : ('faded' as const),
      }));
    let last = -1;
    for (let n = 0; n <= 8; n++) {
      const arc = roomArc(shareBack(ms(n, 8)), false);
      expect(arc).toBeGreaterThanOrEqual(last);
      last = arc;
    }
    expect(roomArc(0.5, false)).toBeCloseTo(0.5 * ARC_PART_MAX);
    expect(roomArc(1, false)).toBe(ARC_FULL_BAND);
    expect(roomArc(1, true)).toBe(ARC_CHORUS);
    expect(shareBack([])).toBe(0);
  });
  it('accents keep their gap', () => {
    expect(accentAllowed(0, null, 600)).toBe(true);
    expect(accentAllowed(500, 0, 600)).toBe(false);
    expect(accentAllowed(600, 0, 600)).toBe(true);
  });
  it('the chorus sounds for its length', () => {
    expect(chorusSounding(0, null)).toBe(false);
    expect(chorusSounding(CHORUS_SOUND_MS - 1, 0)).toBe(true);
    expect(chorusSounding(CHORUS_SOUND_MS, 0)).toBe(false);
  });
});
