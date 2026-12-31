import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { forceSpectacle } from '../../src/scenes/carnival/spectacle/spectacleRules';

import {
  BADDIE_RECIPES,
  GANG_SHOOTERS,
  GARDEN_EARLY,
  GARDEN_GANG,
  GARDEN_LOOT,
  GARDEN_THEMES,
  RETIRED_FROM_GARDEN,
} from '../../src/scenes/carnival/gang/gang.data';
import { GANG_IDS, GANG_TARGETS } from '../../src/scenes/carnival/gang/gangDefs';
import {
  gangExits,
  gangTheme,
  mayShoot,
  recipeFor,
  throwsSingers,
} from '../../src/scenes/carnival/gang/gangRules';
import { gangFiller } from '../../src/scenes/carnival/gang/gangFiller';
import { gangFor } from '../../src/scenes/carnival/gang/gangSwitch';
import { marksFor } from '../../src/scenes/carnival/gang/marksRules';
import { chooseExit } from '../../src/scenes/carnival/impact/exitRules';
import { STATE_RECIPES } from '../../src/scenes/carnival/transform.data';
import { TARGET_DEFS, targetDef } from '../../src/scenes/carnival/targets.data';
import { CLASS_OF } from '../../src/scenes/carnival/grounded/grounded.data';
import { WAVE_THEMES, waveTheme } from '../../src/scenes/carnival/waves/waveThemes.data';
import { themeSequence } from '../../src/scenes/carnival/waves/waveRules';

const VIEW = { instrumentsFree: 3, gold: 200 };

describe('the Garden gang cast', () => {
  it('is the ten minions of the doc, each with a role, a def and a motion class', () => {
    expect(GARDEN_GANG.map((m) => m.name)).toEqual([
      'Crowling',
      'Pumpkin Pip',
      'Slug Thug',
      'Mole Miner',
      'Loot Rat',
      'Magpie Pincher',
      'Wasp Bomber',
      'Grim Gnome',
      'Snail Tank',
      'Straw Sergeant',
    ]);
    for (const m of GARDEN_GANG) {
      expect(m.role).toBeTruthy();
      expect(targetDef(m.id).hp).toBe(m.hp);
      expect(CLASS_OF[m.id]).toBe(m.motion);
      expect(m.hp).toBeLessThanOrEqual(3);
    }
  });

  it('keeps the hit counts of the doc: fodder 1, bruisers 2 to 3, the mini-boss at the cap of 3', () => {
    const by = Object.fromEntries(GARDEN_GANG.map((m) => [m.name, m.hp]));
    expect(by['Crowling']).toBe(1);
    expect(by['Grim Gnome']).toBe(2);
    expect(by['Snail Tank']).toBe(3);
    expect(by['Straw Sergeant']).toBe(3);
  });

  it('is never in the global draw (weight 0 or minWave 99 for the lead): other worlds cannot meet it', () => {
    for (const d of GANG_TARGETS) expect(TARGET_DEFS.some((g) => g.id === d.id)).toBe(false);
  });

  it('lets only the Wasp Bomber throw', () => {
    expect(GANG_SHOOTERS).toEqual(['gang_wasp']);
    expect(mayShoot('gang_wasp', 'garden', true)).toBe(true);
    expect(mayShoot('gang_crowling', 'garden', true)).toBe(false);
    expect(mayShoot('dust_bunny', 'kitchen', false)).toBeNull();
  });
});

describe('the Garden pools (gang only: the fun fodder is off)', () => {
  beforeEach(() => forceSpectacle(false));
  afterEach(() => forceSpectacle(null));
  it('throw only gang members and faceless gold in every theme and the filler', () => {
    const ok = new Set([...GANG_IDS, ...GARDEN_LOOT]);
    for (const row of Object.values(GARDEN_THEMES)) {
      for (const id of [...row.pool, row.icon, ...(row.lead ? [row.lead] : [])])
        expect(ok.has(id), id).toBe(true);
    }
    for (const round of [1, 2, 3, 4, 5, 6])
      for (const d of gangFiller('garden', round, VIEW, false, true) ?? [])
        expect(ok.has(d.id), d.id).toBe(true);
  });

  it('never throw a retired character, in the themes or the filler', () => {
    for (const row of Object.values(GARDEN_THEMES))
      for (const id of [...row.pool, row.icon]) expect(RETIRED_FROM_GARDEN).not.toContain(id);
    const early = gangFiller('garden', 1, VIEW, true, true) ?? [];
    expect(early.map((d) => d.id).sort()).toEqual(
      GARDEN_EARLY.filter((id) => early.some((d) => d.id === id)).sort(),
    );
    expect(early.length).toBeGreaterThan(0);
  });

  it('give every wave theme a gang row, so no Garden wave falls back to the old cast', () => {
    for (const t of WAVE_THEMES) expect(GARDEN_THEMES[t.id], t.id).toBeTruthy();
    for (let round = 0; round < 3; round++)
      for (const t of themeSequence('garden', round))
        for (const id of [t.icon, ...t.pool]) expect(GANG_IDS.concat(GARDEN_LOOT)).toContain(id);
  });

  it('leave every other world exactly as it was', () => {
    expect(gangFor('mountains')).toBe(false);
    expect(gangFiller('mountains', 3, VIEW, false)).toBeNull();
    const theme = waveTheme('flyers');
    expect(gangTheme(theme, 'mountains')).toBeNull();
    for (const place of ['nowhere', 'mountains'])
      for (const t of themeSequence(place, 0))
        for (const id of t.pool) expect(GANG_IDS).not.toContain(id);
    expect(throwsSingers('mountains')).toBe(true);
    expect(throwsSingers('garden', true)).toBe(false);
  });

  it('keeps thieves and blockers out of the draw when there is nothing to take or sit on', () => {
    const none = gangFiller('garden', 6, { instrumentsFree: 0, gold: 0 }, false, true) ?? [];
    expect(none.some((d) => d.kind === 'thief')).toBe(false);
  });

  it('gives the big-one wave the Straw Sergeant as its lead', () => {
    expect(GARDEN_THEMES['bigone']?.lead).toBe('gang_sergeant');
  });
});

describe('how the gang reacts', () => {
  it('goes soggy and dizzy when struck: no gold halo, no crown, no grey', () => {
    for (const state of ['dormant', 'activated', 'showpiece'] as const) {
      const r = recipeFor(state, false, true);
      expect(r.haloAlpha).toBe(0);
      expect(r.crown).toBe(false);
      expect(r.tint).toBe(0xffffff);
    }
    expect(recipeFor('activated', false, true).sway).toBe(BADDIE_RECIPES.activated.sway);
    expect(recipeFor('activated', false, true).scale).toBeLessThan(1);
  });

  it('leaves the caged friend (a singer) and other worlds with the old transform', () => {
    expect(recipeFor('showpiece', true, true)).toEqual(STATE_RECIPES.showpiece);
    expect(recipeFor('dormant', false, false)).toEqual(STATE_RECIPES.dormant);
    expect(STATE_RECIPES.dormant.tint).not.toBe(0xffffff);
  });

  it('exits comically and never in an explosion or a cork', () => {
    for (const m of GARDEN_GANG) {
      const ex = gangExits(m.id, m.kind) ?? [];
      expect(ex.length).toBeGreaterThan(0);
      expect(ex).not.toContain('burst');
      expect(ex).not.toContain('popup');
    }
    expect(gangExits('dust_bunny', 'baddie')).toBeNull();
    for (let i = 0; i < 20; i++)
      expect(['flop', 'spinfly', 'fling', 'flip']).toContain(
        chooseExit('baddie', false, null, i / 20, 'gang_pip'),
      );
  });
});

describe('the gang look', () => {
  it('puts a brow over the eyes and the neckerchief under the head, bigger on a bigger body', () => {
    const small = marksFor('gang_pip', 100, 200, 120);
    const big = marksFor('gang_sergeant', 100, 200, 400);
    expect(small.brow.y).toBeLessThan(small.scarf.y);
    expect(big.brow.scale).toBeGreaterThan(small.brow.scale);
  });

  it('is switched off by `gangFor` for a place with none and by `?gang=0` where test links work', () => {
    expect(gangFor('garden', '', false)).toBe(true);
    expect(gangFor('garden', '?gang=0', true)).toBe(false);
    expect(gangFor('garden', '?gang=0', false)).toBe(true);
  });
});
