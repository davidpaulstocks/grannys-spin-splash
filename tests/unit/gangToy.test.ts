import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { gangFiller } from '../../src/scenes/carnival/gang/gangFiller';
import { gangExits, gangTheme, lessonDef, mayShoot, throwsSingers } from '../../src/scenes/carnival/gang/gangRules';
import { gangFor } from '../../src/scenes/carnival/gang/gangSwitch';
import { marksFor } from '../../src/scenes/carnival/gang/marksRules';
import { CLASS_OF, GROUNDED_PLACES } from '../../src/scenes/carnival/grounded/grounded.data';
import { TARGET_DEFS, targetDef } from '../../src/scenes/carnival/targets.data';
import { WAVE_THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';
import { gangArtKeys } from '../../src/scenes/carnival/gang/gangArtKeys';
import { setOf as gangSetOf, placeOfMember } from '../../src/scenes/carnival/worlds/gangSets';
import { TOY_COLOURS } from '../../src/scenes/carnival/worlds/toyshop/gang.toy.data';

const VIEW = { instrumentsFree: 3, gold: 200 };
const set = gangSetOf('toyshop');

describe("the Toy Shop's gang", () => {
  it('has a set, ten members and one miniboss, none over three hits', () => {
    expect(set).toBeTruthy();
    expect(set?.members).toHaveLength(10);
    expect(set?.members.filter((m) => m.role === 'miniboss')).toHaveLength(1);
    for (const m of set?.members ?? []) {
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(m.id.startsWith('gang_toy_')).toBe(true);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id], m.id).toBe(m.motion);
      expect(placeOfMember(m.id)).toBe('toyshop');
    }
  });

  it('wears a painted picture that exists on disk', () => {
    for (const m of set?.members ?? []) {
      expect(existsSync(`public/sprites/visitors/${m.art.id}.webp`), m.art.id).toBe(true);
      if (m.art.type === 'regular') expect(existsSync(`public/sprites/visitors/${m.art.id}_flung.webp`)).toBe(true);
    }
  });

  it('is the gang: switched on for the place, off for a world with none or by ?gang=0', () => {
    expect(gangFor('toyshop', '', false)).toBe(true);
    expect(gangFor('toyshop', '?gang=0', true)).toBe(false);
    expect(gangFor('moon', '', false)).toBe(false);
    expect(throwsSingers('toyshop', true)).toBe(false);
  });

  it('throws only its gang and faceless gold in every theme and the filler, never a retired toy', () => {
    const ok = new Set([...(set?.members.map((m) => m.id) ?? []), ...(set?.loot ?? [])]);
    for (const t of WAVE_THEMES) {
      const row = set?.themes[t.id];
      expect(row, t.id).toBeTruthy();
      for (const id of [...(row?.pool ?? []), row?.icon ?? '', ...(row?.lead ? [row.lead] : [])]) {
        expect(ok.has(id), id).toBe(true);
        expect(set?.retired ?? []).not.toContain(id);
      }
      expect(gangTheme(t, 'toyshop', true)?.icon).toBe(row?.icon);
    }
    for (const round of [1, 2, 3, 4, 5, 6])
      for (const d of gangFiller('toyshop', round, VIEW, false, true) ?? []) expect(ok.has(d.id), d.id).toBe(true);
    for (const id of set?.loot ?? []) expect(TARGET_DEFS.some((d) => d.id === id)).toBe(true);
  });

  it('starts gentle: only the early members and gold draw in the first seconds', () => {
    for (const d of gangFiller('toyshop', 1, VIEW, true, true) ?? []) expect(set?.early).toContain(d.id);
  });

  it('lets only the Tin Robot throw, and exits comically', () => {
    expect(mayShoot('gang_toy_robot', 'toyshop', true)).toBe(true);
    expect(mayShoot('gang_toy_kite', 'toyshop', true)).toBe(false);
    for (const m of set?.members ?? []) {
      const ex = gangExits(m.id, m.kind) ?? [];
      expect(ex.length).toBeGreaterThan(0);
      expect(ex).not.toContain('burst');
    }
    expect(lessonDef('seagull', 'toyshop', true)).toBe('gang_toy_kite');
  });

  it("wears the boss's harlequin colours on its own neckerchief, with the brow above it", () => {
    expect(gangArtKeys('toyshop').scarf).not.toBe(gangArtKeys('garden').scarf);
    expect(TOY_COLOURS.cloth).not.toBe(gangSetOf('garden')?.colours.cloth);
    const m = marksFor('gang_toy_tower', 100, 200, 150);
    expect(m.brow.y).toBeLessThan(m.scarf.y);
  });

  it('moves on the floor like the Garden, and keeps the Garden whole', () => {
    expect(GROUNDED_PLACES).toContain('toyshop');
    expect(gangSetOf('garden')?.members).toHaveLength(10);
  });
});
