import { describe, expect, it } from 'vitest';

import { GANG_IDS, GANG_TARGETS } from '../../src/scenes/carnival/gang/gangDefs';
import { gangFiller } from '../../src/scenes/carnival/gang/gangFiller';
import {
  gangExits,
  gangTheme,
  lessonDef,
  mayShoot,
} from '../../src/scenes/carnival/gang/gangRules';
import { gangFor } from '../../src/scenes/carnival/gang/gangSwitch';
import { marksFor } from '../../src/scenes/carnival/gang/marksRules';
import { CLASS_OF } from '../../src/scenes/carnival/grounded/grounded.data';
import { setOf as rowOf } from '../../src/scenes/carnival/worlds/gangSets';
import { targetDef } from '../../src/scenes/carnival/targets.data';
import { WAVE_THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';
import { themeSequence } from '../../src/scenes/carnival/waves/waveRules';

const row = rowOf('workshop');
const VIEW = { instrumentsFree: 3, gold: 200 };
const CUTE = ['squirrel', 'umbrella', 'rubber_duck', 'piggy_bank', 'dust_sheet'];

describe('the Workshop gang', () => {
  it('is ten of Rivet Rex, each a def with a role, a hit count of 1 to 3 and a motion class', () => {
    expect(row?.members).toHaveLength(10);
    for (const m of row?.members ?? []) {
      expect(m.id.startsWith('gang_wk_')).toBe(true);
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id]).toBe(m.motion);
      expect(m.hp).toBeGreaterThanOrEqual(1);
      expect(m.hp).toBeLessThanOrEqual(3);
      expect(GANG_IDS).toContain(m.id);
      expect(GANG_TARGETS.some((d) => d.id === m.id)).toBe(true);
    }
  });

  it('is on for the Workshop, on its own row, and for no other place by it', () => {
    expect(gangFor('workshop', '', false)).toBe(true);
    expect(gangFor('workshop', '?gang=0', true)).toBe(false);
    expect(gangFor('kitchen', '', false)).toBe(false);
  });

  it('answers every wave theme with its own pool of gang members and gold, and no friend', () => {
    const ok = new Set([...(row?.members.map((m) => m.id) ?? []), ...(row?.loot ?? [])]);
    for (const t of WAVE_THEMES) {
      const themed = gangTheme(t, 'workshop', true);
      expect(themed, t.id).not.toBeNull();
      for (const id of [themed?.icon ?? '', ...(themed?.pool ?? [])]) {
        expect(ok.has(id), id).toBe(true);
        expect(CUTE).not.toContain(id);
      }
    }
    for (const t of themeSequence('workshop', 0))
      for (const id of t.pool) expect(CUTE).not.toContain(id);
  });

  it('throws only gang members and loot in the first seconds and after', () => {
    const early = gangFiller('workshop', 1, VIEW, true, true) ?? [];
    expect(early.length).toBeGreaterThan(2);
    const all = gangFiller('workshop', 9, VIEW, false, true) ?? [];
    for (const d of [...early, ...all])
      expect(d.id.startsWith('gang_wk_') || row?.loot.includes(d.id)).toBe(true);
    expect(all.some((d) => d.id === 'gang_wk_dryer')).toBe(false);
  });

  it('lets only the Bolt Bot be angry, leaves exits bloodless, and teaches with its own stand-ins', () => {
    expect(mayShoot('gang_wk_bot', 'workshop', true)).toBe(true);
    expect(mayShoot('gang_wk_plug', 'workshop', true)).toBe(false);
    expect(gangExits('gang_wk_dryer', 'giant')).not.toBeNull();
    expect(gangExits('gang_wk_penny', 'thief')).not.toBeNull();
    expect(lessonDef('rubber_duck', 'workshop', true)).toBe('gang_wk_mouse');
    expect(lessonDef('seagull', 'garden', true)).toBe('gang_crowling');
  });

  it('puts the brow and neckerchief on a member by its own row', () => {
    const m = marksFor('gang_wk_bot', 100, 100, 125);
    expect(m.brow.y).toBeLessThan(100);
    expect(m.scarf.y).toBeGreaterThan(100);
  });
});
