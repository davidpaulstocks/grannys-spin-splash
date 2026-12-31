import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

import { BIG_TIERS } from '../../src/scenes/carnival/bigattack/bigAttack.data';
import { bigTierFor, windupMs } from '../../src/scenes/carnival/bigattack/bigAttackRules';
import { HIT_SOURCES, LEAD_MIN_S } from '../../src/scenes/carnival/hitlayer/hitLayer.data';
import {
  infoFor,
  infoOr,
  leadMs,
  scaleFor,
  shareFor,
  sourceOr,
} from '../../src/scenes/carnival/hitlayer/hitSources';
import {
  allThreats,
  registerThreats,
  unregisterThreats,
} from '../../src/scenes/carnival/hitlayer/threatRegistry';
import { MIN_TELEGRAPH_S } from '../../src/scenes/carnival/jeopardy/jeopardy.data';
import { aimSpaced, tierFor } from '../../src/scenes/carnival/jeopardy/jeopardyRules';

describe('the lead time of a thing that can hurt only grows', () => {
  it('a lunge or fast shot warns for at least 0.8 s, and never less than before', () => {
    expect(LEAD_MIN_S).toBeGreaterThanOrEqual(0.8);
    expect(leadMs(600)).toBe(800);
    expect(leadMs(1400)).toBe(1400);
    for (const t of BIG_TIERS) {
      expect(windupMs(t, 'lunge')).toBeGreaterThanOrEqual(t.lungeMs);
      expect(windupMs(t, 'lunge')).toBeGreaterThanOrEqual(800);
      if (t.fastMs > 0) {
        expect(windupMs(t, 'fast')).toBeGreaterThanOrEqual(t.fastMs);
        expect(windupMs(t, 'fast')).toBeGreaterThanOrEqual(800);
      }
    }
  });
  it('an aimed bomb still warns at least as long as the existing floor', () => {
    for (const w of [1, 2, 5, 12, 25])
      expect(tierFor(w, false).telegraphS).toBeGreaterThanOrEqual(MIN_TELEGRAPH_S);
  });
});

describe('every source has a scale and a strength', () => {
  it('maps every source to small, medium or boss, and the strength rises with the scale', () => {
    for (const s of HIT_SOURCES) expect(['small', 'medium', 'boss']).toContain(scaleFor(s));
    expect(shareFor('small')).toBeLessThanOrEqual(shareFor('medium'));
    expect(shareFor('medium')).toBeLessThanOrEqual(shareFor('boss'));
    expect(shareFor('small')).toBeGreaterThanOrEqual(0.8); // every hit is dramatic
    expect(scaleFor('boss')).toBe('boss');
  });
  it('names the source: given, else the villain fighting, else unknown', () => {
    expect(sourceOr('shooter', true)).toBe('shooter');
    expect(sourceOr(undefined, true)).toBe('boss');
    expect(sourceOr(undefined, false)).toBe('unknown');
    expect(infoOr(undefined, false).source).toBe('unknown');
  });
  it('lends the landed bomb its picture, and has none to lend when nothing matches', () => {
    const list = [
      { on: true, x: 100, img: { texture: { key: 'a' } } },
      { on: false, x: 250, img: { texture: { key: 'crow' }, frame: { name: 'f' } } },
    ];
    expect(infoFor('shooter', list, 250.4)).toEqual({
      source: 'shooter',
      icon: { key: 'crow', frame: 'f' },
    });
    expect(infoFor('shooter', list, 900)).toEqual({ source: 'shooter' });
  });
});

describe('the Garden boss attacks a player who only waits', () => {
  it('aims from his first phase and spaces aimed attacks 5 to 8 s apart in the first world only', () => {
    expect(tierFor(1, false).aimed[0]).toBeGreaterThan(0);
    expect(bigTierFor(1).max).toBeGreaterThan(0);
    expect(aimSpaced(1, 4600, -1)).toBe(true);
    expect(aimSpaced(1, 6000, 4600)).toBe(false);
    expect(aimSpaced(1, 4600 + 5500, 4600)).toBe(true);
    expect(aimSpaced(2, 100, 0)).toBe(true);
  });
});

describe('the pools of aimed missiles a thing looms from', () => {
  it('joins the registered pools to the base list and forgets them', () => {
    const a = { on: true, x: 1, y: 1 };
    const b = { on: true, x: 2, y: 2 };
    expect(allThreats([a])).toEqual([a]);
    registerThreats('t', () => [b]);
    expect([...allThreats([a])]).toEqual([a, b]);
    unregisterThreats('t');
    expect(allThreats([a])).toEqual([a]);
  });
});

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return sources(p);
    return e.name.endsWith('.ts') ? [p] : [];
  });
}

describe('no heart can be lost outside the layer', () => {
  const root = join(__dirname, '..', '..', 'src');
  const files = sources(root).map((p) => ({ p: relative(root, p), s: readFileSync(p, 'utf8') }));
  const lines = (re: RegExp): string[] =>
    files.flatMap(({ p, s }) =>
      s
        .split('\n')
        .flatMap((l) =>
          re.test(l) && !l.trim().startsWith('*') && !l.trim().startsWith('//')
            ? [`${p}: ${l.trim()}`]
            : [],
        ),
    );

  it('GrannyHealth.hit is called only from Jeopardy.hurt', () => {
    const hits = lines(/\bhealth\.hit\(/);
    expect(hits.every((h) => h.startsWith('scenes/carnival/jeopardy/Jeopardy.ts'))).toBe(true);
    expect(hits).toHaveLength(1);
  });
  it('Jeopardy.hurt is called only by its own landing path and the debug hooks', () => {
    const calls = lines(/\b(?:j|jeop|jeopardy|activeJeopardy\(\)\??)\.hurt\(/);
    for (const c of calls)
      expect(c.startsWith('scenes/carnival/jeopardy/jeopardyDebug.ts')).toBe(true);
  });
  it("a missile landing that is not the villain's names its source", () => {
    const boss = [
      'scenes/carnival/CarnivalBoss.ts',
      'scenes/carnival/bigattack/BigAttacks.ts',
      'scenes/carnival/bigattack/DuelLunge.ts',
      'scenes/carnival/sceneHosts.ts',
      'scenes/carnival/CarnivalLosses.ts',
      'scenes/carnival/CarnivalHits.ts',
      'scenes/carnival/bossHost.types.ts',
      'scenes/carnival/jeopardy/Jeopardy.ts',
      'scenes/carnival/jeopardy/jeopardyDebug.ts',
    ];
    const calls = lines(/\bmissileLanded\(/).filter((l) => !boss.some((b) => l.startsWith(b)));
    expect(calls.length).toBeGreaterThan(0);
    for (const c of calls) expect(c, c).toMatch(/infoFor\(|, false\)/);
  });
});
