import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { chestIconOn } from '../../src/scenes/carnival/pulse/chestIcon';

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return sources(p);
    return p.endsWith('.ts') ? [p] : [];
  });
}

const read = (p: string): string => readFileSync(p, 'utf8');
const ALL = [...sources('src/scenes/carnival'), ...sources('src/ui')];

describe('the treasure chest replaced the wrapped-present icon', () => {
  it('no Carnival or UI file draws a ribbon-wrapped gift box', () => {
    // A drawn gift is a box plus a bow: a function named for it, or a bow loop drawn with a ribbon cross.
    const banned =
      /\b(function\s+(present|drawPresent|drawGift|giftBox|wrappedBox|drawBow)\b|ribbon'?s cross|two-loop bow)/i;
    const bad = ALL.filter((f) => banned.test(read(f)));
    expect(bad).toEqual([]);
  });

  it('every former gift site uses the chest', () => {
    const art = read('src/scenes/carnival/pulse/pulseArt.ts');
    expect(art).toContain('drawChest(c, 128');
    expect(art).toContain('drawChest(c, 64');
    expect(art).toContain('paintedChest(scene, PULSE_ART.chest');
    expect(art).toContain("paintedChest(scene, glyphKey('chest')");
    expect(art).not.toMatch(/PULSE_ART\.gift|glyphKey\('gift'\)/);
    expect(read('src/scenes/carnival/pulse/MysteryGift.ts')).toContain('PULSE_ART.chest');
    expect(read('src/scenes/carnival/pulse/PulseDirector.ts')).toContain("mystery: 'chest'");
  });

  it('the switch turns the painted picture off with ?chesticon=0 in a test build only', () => {
    expect(chestIconOn('', true, true)).toBe(true);
    expect(chestIconOn('?chesticon=0', true, true)).toBe(false);
    expect(chestIconOn('?chesticon=0', false, true)).toBe(true);
    expect(chestIconOn('', true, false)).toBe(false);
  });
});
