import { describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { TIERS } from '../../src/scenes/carnival/launchers/catalog.data';
import {
  BUILT_PAYLOADS,
  CARNIVAL_LADDER,
  ENGINE_CLASSES,
  LAUNCHER_CATALOG,
  PAYLOAD_PHASE,
  artIdOf,
  builtPayloadOf,
  hasNewArt,
  isOpener,
  paintingIdOf,
  parseRow,
  rowOf,
  tierIndexOf,
} from '../../src/scenes/carnival/launchers/catalogRules';
import { NEW_LAUNCHER_ART } from '../../src/scenes/carnival/launchers/art/newArt.data';
import {
  LAUNCHER_DEFS,
  launcherDef,
  sideKey,
} from '../../src/scenes/carnival/launchers/launcherDefs';
import { LAUNCHER_ART } from '../../src/scenes/carnival/rig/launcherArt.data';
import { LAUNCHER_STATES } from '../../src/scenes/carnival/rig/launcherStates.data';
import { launcherArt } from '../../src/scenes/carnival/rig/launcherRules';

const rows = LAUNCHER_CATALOG;
const count = <T>(xs: readonly T[]): Map<T, number> => {
  const m = new Map<T, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return m;
};

describe('the launcher catalogue (the ninety)', () => {
  it('has ninety rows: every live blaster id kept, twelve new', () => {
    expect(rows.length).toBe(90);
    expect(new Set(CARNIVAL_LADDER).size).toBe(90);
    const old = GUN_DEFS.map((g) => g.id);
    expect(old.length).toBe(78);
    for (const id of old) expect(rowOf(id), id).toBeDefined();
    expect(rows.filter((r) => r.isNew).length).toBe(12);
    for (const r of rows) expect(r.isNew, r.id).toBe(!old.includes(r.id));
  });

  it('never lets neighbours share a payload or a material', () => {
    rows.slice(1).forEach((r, i) => {
      expect(r.payload, `${r.order} ${r.id}`).not.toBe(rows[i]?.payload);
      expect(r.material, `${r.order} ${r.id}`).not.toBe(rows[i]?.material);
    });
  });

  it('meets eight different payloads first', () => {
    expect(new Set(rows.slice(0, 8).map((r) => r.payload)).size).toBe(8);
  });

  it('keeps phase 2 payloads from launcher 25 and phase 3 from 52', () => {
    for (const r of rows) {
      if (PAYLOAD_PHASE[r.payload] === 2) expect(r.order, r.id).toBeGreaterThanOrEqual(25);
      if (PAYLOAD_PHASE[r.payload] === 3) expect(r.order, r.id).toBeGreaterThanOrEqual(52);
    }
  });

  it('puts the Macaron Blaster last and alone in the top tier, the Shark Soaker first', () => {
    expect(CARNIVAL_LADDER[0]).toBe('shark_soaker');
    expect(CARNIVAL_LADDER[89]).toBe('macaron_blaster');
    expect(rows.filter((r) => r.rarity === 'ultimate').map((r) => r.id)).toEqual([
      'macaron_blaster',
    ]);
  });

  it("keeps the owner's son's eight where the ladder puts them", () => {
    const son = [
      'snake_blaster',
      'chicken_egg_blaster',
      'peacock_blaster',
      'pineapple_blaster',
      'stretch_blue_blaster',
      'crystal_blaster',
      'hover_suck_blaster',
      'macaron_blaster',
    ];
    expect(son.map((id) => rowOf(id)?.order)).toEqual([27, 28, 31, 35, 50, 64, 79, 90]);
  });

  it('has the nine tiers of the spec, each opened by its opener', () => {
    const sizes = TIERS.map((t, i) => t.lastOrder - (TIERS[i - 1]?.lastOrder ?? 0));
    expect(sizes).toEqual([4, 9, 11, 14, 13, 14, 15, 9, 1]);
    expect(rows.filter((r) => r.opener).map((r) => r.order)).toEqual([
      5, 14, 25, 39, 52, 66, 81, 90,
    ]);
    expect(isOpener('castle_crasher')).toBe(false);
    expect(isOpener('ogre_spoon')).toBe(true);
    expect(tierIndexOf('shark_soaker')).toBe(0);
    expect(tierIndexOf('macaron_blaster')).toBe(8);
  });

  it('matches the spec’s counts of engines and classes', () => {
    expect(Object.fromEntries(count(rows.map((r) => r.engine)))).toEqual({
      catapult: 14,
      pump: 14,
      cannon: 12,
      spring: 10,
      ballista: 10,
      crossbow: 8,
      trebuchet: 7,
      colossus: 7,
      sling: 5,
      wrist: 3,
    });
    expect([1, 2, 3, 4, 5, 6].map((c) => rows.filter((r) => r.scale === c).length)).toEqual([
      4, 15, 19, 17, 21, 14,
    ]);
  });

  it('lets every engine come only in the classes it allows, the biggest class never falling at milestones', () => {
    for (const r of rows) expect(ENGINE_CLASSES[r.engine], r.id).toContain(r.scale);
    const firstAt = (c: number): number => rows.find((r) => r.scale >= c)?.order ?? 0;
    expect([firstAt(3), firstAt(4), firstAt(5), firstAt(6)]).toEqual([5, 23, 24, 65]);
  });

  it('paints rigs by method: frames, one picture or parts', () => {
    expect(rowOf('shark_soaker')?.rig).toBe('frames');
    expect(rowOf('slime_slinger')?.rig).toBe('one');
    expect(rowOf('castle_crasher')?.rig).toBe('parts');
    const phase1 = rows.slice(0, 24);
    expect(phase1.filter((r) => r.rig === 'parts').map((r) => r.id)).toEqual(['castle_crasher']);
  });

  it('gives every payload not yet built a built fallback, and uses it', () => {
    for (const r of rows) {
      expect(BUILT_PAYLOADS, r.id).toContain(r.fallbackPayload);
      expect(builtPayloadOf(r.id)).toBe(
        (BUILT_PAYLOADS as readonly string[]).includes(r.payload) ? r.payload : r.fallbackPayload,
      );
    }
    expect(builtPayloadOf('snowball_slinger')).toBe('triple');
    expect(builtPayloadOf('castle_crasher')).toBe('lobber');
    expect(builtPayloadOf('pistol')).toBe('bomb');
  });

  it('applies the two renames', () => {
    expect(rowOf('coffee_cannon')?.name).toBe('Cocoa Cannon');
    expect(rowOf('triceratops_tank')?.name).toBe('Tricera-Tank');
  });

  it('marks art ready exactly the launchers of NEW_LAUNCHER_ART, which then wear their own pictures', () => {
    const ready = rows.filter((r) => r.artReady).map((r) => r.id);
    expect(ready).toEqual(Object.keys(NEW_LAUNCHER_ART));
    for (const r of rows) {
      expect(r.artReady, r.id).toBe(hasNewArt(r.id));
      expect(paintingIdOf(r.id), r.id).toBe(r.artReady ? r.id : artIdOf(r.id));
    }
    // A borrowed painting gives way to the launcher's own once its art is in; the old one stays the fallback.
    expect(hasNewArt('x', { x: 1 })).toBe(true);
    expect(hasNewArt('toString', {})).toBe(false);
    if (rowOf('rocking_chair_flinger')?.artReady) {
      expect(paintingIdOf('rocking_chair_flinger')).toBe('rocking_chair_flinger');
      expect(artIdOf('rocking_chair_flinger')).toBe('cricket_bat_blaster');
    }
  });

  it('gives every launcher an old picture to wear while its own is not in', () => {
    for (const r of rows) {
      const art = artIdOf(r.id);
      expect(art in LAUNCHER_ART || art in LAUNCHER_STATES, `${r.id} -> ${art}`).toBe(true);
      expect(launcherArt(r.id, LAUNCHER_ART, LAUNCHER_STATES), r.id).not.toBeNull();
      expect(
        GUN_DEFS.some((g) => g.id === art),
        art,
      ).toBe(true);
    }
    expect(artIdOf('castle_crasher')).toBe('castle_cannon');
    expect(artIdOf('shark_soaker')).toBe('shark_soaker');
  });

  it('throws on a malformed line', () => {
    expect(() => parseRow('a | A | sling 6 | bomb - | water | blue blue blue | -', 1)).toThrow();
    expect(() => parseRow('a | A | sling 1 | nope - | water | blue blue blue | -', 1)).toThrow();
    expect(() => parseRow('a | A | sling 1 | bomb - | wet | blue blue blue | -', 1)).toThrow();
    expect(() => parseRow('a | A | sling 1 | bomb - | water | blue blue | -', 1)).toThrow();
    expect(() => parseRow('a | A | sling 1 | bomb - | water', 1)).toThrow();
  });
});

describe('launcher definitions', () => {
  it('resolves all ninety in ladder order with the catalogue’s name and tier', () => {
    expect(LAUNCHER_DEFS.map((d) => d.id)).toEqual(CARNIVAL_LADDER);
    for (const r of rows) {
      const d = launcherDef(r.id);
      expect(d?.name).toBe(r.name);
      expect(d?.rarity).toBe(r.rarity);
      expect(d?.order).toBe(r.order);
    }
  });

  it('climbs in POWER along the ladder', () => {
    LAUNCHER_DEFS.slice(1).forEach((d, i) =>
      expect(d.powerRating).toBeGreaterThanOrEqual(LAUNCHER_DEFS[i]?.powerRating ?? 0),
    );
  });

  it('lets a new launcher borrow mechanics and a picture but wear its own colours', () => {
    const d = launcherDef('rocking_chair_flinger');
    expect(d?.spriteKey).toBe('gun_cricket_bat_blaster');
    expect(sideKey('rocking_chair_flinger')).toBe('gun_cricket_bat_blaster');
    expect(d?.particleColour).toBe(rowOf('rocking_chair_flinger')?.colours[0]);
    expect(launcherDef('nope')).toBeUndefined();
  });
});
