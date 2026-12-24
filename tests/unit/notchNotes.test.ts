import { describe, expect, it } from 'vitest';

import { coinScale } from '../../src/audio/orchestra/coinLadder';
import { barCues } from '../../src/scenes/carnival/shop/barCues';
import { NOTCH_NOTES } from '../../src/scenes/carnival/unlock/notch.data';
import { voiceNotches } from '../../src/scenes/carnival/unlock/notchNotes';
import { notchMidis } from '../../src/scenes/carnival/unlock/notchRules';

describe('the band leans in at the notches', () => {
  const g = coinScale('G', 'major');

  it('plays degree 1, 3 and 5 of the key at 25, 50 and 75%, then 5 and 8 at 90%', () => {
    expect(notchMidis(25, g)).toEqual([g[0]]);
    expect(notchMidis(50, g)).toEqual([g[2]]);
    expect(notchMidis(75, g)).toEqual([g[4]]);
    expect(notchMidis(90, g)).toEqual([g[4], g[7]]);
    expect((g[7] ?? 0) - (g[0] ?? 0)).toBe(12);
  });

  it('climbs: each notch is no lower than the one before', () => {
    const tops = ([25, 50, 75, 90] as const).map((s) => Math.max(...notchMidis(s, g)));
    for (let i = 1; i < tops.length; i++) expect(tops[i]).toBeGreaterThanOrEqual(tops[i - 1] ?? 0);
  });

  it('plays nothing from an empty scale, and its second note follows two steps later', () => {
    expect(notchMidis(90, [])).toEqual([]);
    expect(NOTCH_NOTES.stepsApart).toBe(2);
  });

  it('hangs on the bar seam, throws nothing with no band or sound, and lets go', () => {
    const heard: string[] = [];
    const quiet = voiceNotches((c) => heard.push(c));
    expect(barCues.onNotch).not.toBeNull();
    barCues.onNotch?.(25, 'bubble_blitz');
    barCues.onNotch?.(90, 'bubble_blitz');
    expect(heard).toEqual(['notch', 'notch']);
    quiet();
    expect(barCues.onNotch).toBeNull();
  });
});
