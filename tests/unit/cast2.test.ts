import { afterEach, describe, expect, it } from 'vitest';
import { forceSpectacle } from '../../src/scenes/carnival/spectacle/spectacleRules';

import { FIELD_OK, LIFT, MARK_ALIAS, SUBSTITUTE } from '../../src/scenes/carnival/cast2/cast2.data';
import {
  cast2For,
  guardActive,
  guardId,
  mayStand,
  setGuardPlace,
  substituteFor,
} from '../../src/scenes/carnival/cast2/castGuard';
import { liftOf } from '../../src/scenes/carnival/cast2/castLift';
import { markIdOf } from '../../src/scenes/carnival/cast2/markAlias';
import { hiddenCast } from '../../src/scenes/carnival/cast2/hiddenCast';
import { browSquash, isSoggy } from '../../src/scenes/carnival/cast2/browRules';
import { SOGGY } from '../../src/scenes/carnival/cast2/cast2.data';
import { runnerKey } from '../../src/scenes/carnival/cast2/goldenRunner';
import { artDefs } from '../../src/scenes/carnival/cast2/artDefs';
import { GANG_IDS } from '../../src/scenes/carnival/gang/gangDefs';
import { GARDEN_LOOT, RETIRED_FROM_GARDEN } from '../../src/scenes/carnival/gang/gang.data';
import { swoopCast } from '../../src/scenes/carnival/rails/swoopCast';
import { TARGET_DEFS, targetDef } from '../../src/scenes/carnival/targets.data';

describe('the Garden cast, second pass', () => {
  afterEach(() => forceSpectacle(null));
  it('is on for the Garden only, and ?cast2=0 turns it off where test links work', () => {
    expect(cast2For('garden', '', true)).toBe(true);
    expect(cast2For('garden', '?cast2=0', true)).toBe(false);
    expect(cast2For('garden', '?cast2=0', false)).toBe(true);
    expect(cast2For('kitchen', '', true)).toBe(false);
    expect(cast2For('garden', '?gang=0', true)).toBe(false);
  });

  it('turns every retired character into a gang member or loot, never a friend', () => {
    setGuardPlace('garden');
    expect(guardActive()).toBe(true);
    const stray = TARGET_DEFS.filter(
      (d) => !d.boss && d.kind !== 'singer' && !mayStand(d.id, false, false),
    );
    expect(stray.length).toBeGreaterThan(20);
    for (const d of stray) {
      const to = guardId(d.id);
      expect(mayStand(to, false, false)).toBe(true);
      expect(GANG_IDS.includes(to) || GARDEN_LOOT.includes(to)).toBe(true);
    }
    for (const id of RETIRED_FROM_GARDEN) {
      if (!TARGET_DEFS.some((d) => d.id === id)) continue;
      expect(RETIRED_FROM_GARDEN.includes(guardId(id))).toBe(false);
    }
    setGuardPlace(null);
    expect(guardId('rubber_duck')).toBe('rubber_duck');
  });

  it('keeps the boss, the loot, the set pieces and the gang as they are', () => {
    setGuardPlace('garden');
    for (const id of [...GANG_IDS, ...GARDEN_LOOT, ...FIELD_OK]) {
      if (targetDef(id)) expect(guardId(id)).toBe(id);
    }
    setGuardPlace(null);
  });

  it('chooses by kind then motion', () => {
    expect(substituteFor('cupcake')).toBe(SUBSTITUTE.treat);
    expect(substituteFor('cat')).toBe(SUBSTITUTE.thief);
    expect(substituteFor('seagull')).toBe(SUBSTITUTE.fly);
    expect(substituteFor('rubber_duck')).toBe(SUBSTITUTE.hover);
  });

  it('dresses a set-piece gnome as a Grim Gnome, and lifts only the gang', () => {
    setGuardPlace('garden');
    expect(markIdOf('sp_garden_star')).toBe(MARK_ALIAS.sp_garden_star);
    expect(markIdOf('gang_pip')).toBe('gang_pip');
    expect(markIdOf('cupcake')).toBeNull();
    expect(liftOf('gang_crowling')).toBe(LIFT.gang_crowling);
    expect(liftOf('trophy')).toBe(1);
    setGuardPlace(null);
    expect(liftOf('gang_crowling')).toBe(1);
    expect(markIdOf('sp_garden_star')).toBeNull();
  });

  it('hides gang pictures, never a cat, in the Garden and sends no other world singer or swooper', () => {
    expect(hiddenCast('garden')).toContain('mole');
    expect(hiddenCast('garden')).not.toContain('cat');
    expect(swoopCast('garden', 0)).toEqual([]);
    expect(swoopCast('kitchen', 7).length).toBeGreaterThan(0);
    forceSpectacle(false);
    const fetched = artDefs('garden').map((d) => d.id);
    expect(fetched.every((id) => FIELD_OK.includes(id) || GARDEN_LOOT.includes(id))).toBe(true);
    expect(fetched.some((id) => id.startsWith('singer') || id === 'rubber_duck')).toBe(false);
    expect(artDefs('kitchen').length).toBe(TARGET_DEFS.length);
  });

  it('gilds a gang picture for the two golden runners in the Garden only', () => {
    expect(runnerKey({} as never, 'workshop', 'bunny')).toBe('golden_painted_dust_bunny');
    expect(runnerKey({ textures: { exists: () => false } } as never, 'garden', 'pigeon')).toBe('');
  });

  it('droops and dizzies only a struck member with more than one hit', () => {
    setGuardPlace('garden');
    const fresh = { hits: 0, maxHp: 3, alive: true };
    const struck = { hits: 1, maxHp: 3, alive: true };
    const oneHit = { hits: 1, maxHp: 1, alive: true };
    expect(isSoggy(fresh)).toBe(false);
    expect(isSoggy(struck)).toBe(true);
    expect(isSoggy(oneHit)).toBe(false);
    expect(browSquash(struck)).toBe(SOGGY.browSquash);
    expect(browSquash(fresh)).toBe(1);
    setGuardPlace(null);
    expect(browSquash(struck)).toBe(1);
  });
});
