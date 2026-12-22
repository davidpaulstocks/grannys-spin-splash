import { describe, expect, it } from 'vitest';

import {
  FAMILY_IDS,
  GONG,
  GONG_FAMILIES,
  GONG_REPORT_USES,
} from '../../src/scenes/carnival/gong/gong.data';
import {
  cooldownLeft,
  dominantFamily,
  familyOf,
  gongArmFrom,
  gongEffect,
  pickFamily,
  rareComes,
  reportedUse,
} from '../../src/scenes/carnival/gong/gongRules';
import { TARGET_DEFS } from '../../src/scenes/carnival/targets.data';

function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('gong families', () => {
  it('only name real, non-boss defs, each in one family', () => {
    const seen = new Set<string>();
    for (const id of FAMILY_IDS)
      for (const d of GONG_FAMILIES[id] ?? []) {
        const def = TARGET_DEFS.find((t) => t.id === d);
        expect(def && !def.boss).toBe(true);
        expect(seen.has(d)).toBe(false);
        seen.add(d);
      }
  });
  it('finds the dominant family', () => {
    expect(dominantFamily(['cat', 'trophy', 'cupcake'])).toBe('snatchers');
    expect(dominantFamily(['singer_garden'])).toBeNull();
    expect(familyOf('squirrel')).toBe('dashers');
  });
});

describe('pickFamily', () => {
  it('never returns the current family', () => {
    for (let seed = 0; seed < 2000; seed++) {
      const cur = FAMILY_IDS[seed % FAMILY_IDS.length] ?? null;
      expect(pickFamily(cur, [], 0, mulberry(seed))).not.toBe(cur);
    }
  });
  it('avoids families seen in the last minute while another exists', () => {
    const seen = [
      { family: 'sweepers', atMs: 10000 },
      { family: 'floaters', atMs: 20000 },
      { family: 'bouncers', atMs: 30000 },
    ];
    for (let seed = 0; seed < 500; seed++) {
      const f = pickFamily('dashers', seen, 40000, mulberry(seed));
      expect(f).toBe('snatchers');
    }
  });
  it('forgets families after a minute', () => {
    const seen = [{ family: 'sweepers', atMs: 0 }];
    const got = new Set<string>();
    for (let seed = 0; seed < 500; seed++)
      got.add(pickFamily('dashers', seen, GONG.memoryMs + 1, mulberry(seed)));
    expect(got.has('sweepers')).toBe(true);
  });
  it('falls back to anything but the current when all were seen', () => {
    const seen = FAMILY_IDS.map((family) => ({ family, atMs: 1000 }));
    expect(pickFamily('dashers', seen, 2000, mulberry(3))).not.toBe('dashers');
  });
});

describe('cooldown and phases', () => {
  it('honours the cooldown', () => {
    expect(cooldownLeft(null, 5000)).toBe(0);
    expect(cooldownLeft(1000, 1000)).toBe(GONG.cooldownMs);
    expect(cooldownLeft(1000, 5000)).toBe(GONG.cooldownMs - 4000);
    expect(cooldownLeft(1000, 1000 + GONG.cooldownMs)).toBe(0);
  });
  it('switches in waves, only changes the ambience in a boss phase, does nothing in results', () => {
    expect(gongEffect('waves')).toBe('switch');
    expect(gongEffect('boss')).toBe('ambience');
    expect(gongEffect('results')).toBe('none');
  });
});

describe('the rare roll', () => {
  it('never comes before the third use', () => {
    for (let seed = 0; seed < 5000; seed++) {
      expect(rareComes(1, mulberry(seed))).toBe(false);
      expect(rareComes(2, mulberry(seed))).toBe(false);
    }
  });
  it('is one in six within 1% over 60,000 seeds', () => {
    let n = 0;
    for (let seed = 1; seed <= 60000; seed++) if (rareComes(5, mulberry(seed * 7919))) n++;
    expect(Math.abs(n / 60000 - 1 / 6)).toBeLessThan(0.01);
  });
});

describe('telemetry names and the arm', () => {
  it('reports the first, third and tenth use only', () => {
    expect(GONG_REPORT_USES).toEqual([1, 3, 10]);
    expect(reportedUse(1)).toBe('1');
    expect(reportedUse(2)).toBeNull();
    expect(reportedUse(10)).toBe('10');
  });
  it('reads ?arm=gong:on and is off otherwise', () => {
    expect(gongArmFrom('')).toBe('off');
    expect(gongArmFrom('?verb=carnival')).toBe('off');
    expect(gongArmFrom('?verb=carnival&arm=gong:on')).toBe('on');
    expect(gongArmFrom('?arm=open:on,gong:on')).toBe('on');
    expect(gongArmFrom('?arm=gong:off')).toBe('off');
  });
});
