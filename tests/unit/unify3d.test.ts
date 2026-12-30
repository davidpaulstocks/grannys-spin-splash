/** One 3D version of everybody: the audit of docs/ALL3D_UNIFY_2026-12-30.md, kept true. */
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { CREATURES } from '../../src/r3d/creatures/cast.data';
import { isLoot, LOOT_CREATURES } from '../../src/r3d/creatures/cast.loot.data';
import { poseFor, type PoseIn } from '../../src/r3d/creatures/creaturePose';
import { splitModels } from '../../src/r3d/creatures/firstScreen';
import { lidName, sheetsFor, swapsOf, swayOf, turnName } from '../../src/r3d/props3d/propRules';
import { PROP_KINDS, propPath, SHEETS } from '../../src/r3d/props3d/props.data';
import { RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { pictureOf, specOf, specsByPicture } from '../../src/r3d/rigged/rigSpec';
import { creatureHere } from '../../src/r3d/worlds/creatureOwners.data';
import { PIECE_ROWS } from '../../src/scenes/carnival/setpiece/setPieces.data';
import { rosterFor } from '../../src/scenes/carnival/surprise/bigRoster.data';
import { TARGET_DEFS } from '../../src/scenes/carnival/targets.data';
import { GANG_SETS } from '../../src/scenes/carnival/worlds/gangSets';

const REST: PoseIn = { vx: 0, vy: 0, ageS: 1, phase: 0.2, aim: null, squash: 0, flungS: 0 };
const PLACES = Object.entries(GANG_SETS);
const picture = (id: string): string => {
  const art = TARGET_DEFS.find((d) => d.id === id)?.art;
  return art && 'id' in art ? art.id : id;
};

describe('one body a species', () => {
  const garden = specsByPicture('garden');
  const nobody = { body: null, target: null };

  it('reads the painting out of every way it is worn', () => {
    for (const key of ['visitor_gnome', 'carn_reg_gnome', 'surp_big_gnome', 'surp_big_gnome_flung'])
      expect(pictureOf(key)).toBe('gnome');
    expect(pictureOf('cage_back')).toBe('');
  });

  it('gives the big bouncing gnome and crow the skeletons the gang wears, in the Garden only', () => {
    for (const id of ['gnome', 'crow_dive'])
      expect(specOf(nobody, true, `surp_big_${id}`, garden)?.rig).toBe(garden.get(id)?.rig);
    expect(garden.get('gnome')).toBeDefined();
    expect(specOf(nobody, true, 'surp_big_gnome')).toBeNull();
    expect(specOf(nobody, false, 'surp_big_gnome', garden)).toBeNull();
  });

  it.each(PLACES)('%s downloads every model its pictures ask for', (place, set) => {
    const worn = new Set<string>(set.loot.map(picture));
    for (const m of set.members) if (!RIG_OF_GANG[m.id] && 'id' in m.art) worn.add(m.art.id);
    for (const t of Object.values(set.themes))
      for (const id of [t.icon, ...t.pool]) worn.add(picture(id));
    for (const id of set.early) worn.add(picture(id));
    for (const r of PIECE_ROWS) if (r[0] === place && 'id' in r[2]) worn.add(r[2].id);
    for (const e of rosterFor(place)) worn.add(e.file);
    const rigged = specsByPicture(place);
    const missing = [...worn].filter(
      (id) => Object.hasOwn(CREATURES, id) && !rigged.has(id) && !creatureHere(id, place),
    );
    expect(missing).toEqual([]);
  });
});

describe('loot', () => {
  it('is modelled, turns all the way round, and is not waited for', () => {
    for (const id of ['trophy', 'crown', 'cupcake'] as const) {
      expect(isLoot(id)).toBe(true);
      const kind = LOOT_CREATURES[id];
      const a = poseFor(kind, REST, 0).yaw;
      const b = poseFor(kind, { ...REST, ageS: 1.5 }, 0).yaw;
      expect(Math.abs(b - a)).toBeGreaterThan(0.5);
    }
    const early = { place: 'garden', early: ['gnome', 'trophy'], villain: 'crow_bar' };
    expect(splitModels(['gnome', 'trophy'], early, true)).toEqual({
      first: ['gnome'],
      rest: ['trophy'],
    });
  });
});

describe('the cage, the padlock and the chest', () => {
  it('have models, and every painting is replaced once', () => {
    for (const id of Object.keys(PROP_KINDS) as (keyof typeof PROP_KINDS)[])
      expect(existsSync(`public/${propPath(id)}`)).toBe(true);
    const keys = SHEETS.flatMap(swapsOf).map((s) => s.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toHaveLength(10);
  });

  it('print sheets a phone can hold, and only the paintings on a light one', () => {
    for (const s of SHEETS) expect(s.w * s.cells.length).toBeLessThanOrEqual(4096);
    const light = sheetsFor(false);
    expect(light.flatMap((s) => s.cells)).toHaveLength(10);
    expect(light.flatMap(swapsOf)).toHaveLength(10);
  });

  it('choose the nearest print', () => {
    expect([turnName(-1), turnName(0), turnName(5)]).toEqual(['t0', 't3', 't6']);
    expect([lidName(0), lidName(0.5), lidName(1), lidName(9)]).toEqual([
      'ajar',
      'lid1',
      'open',
      'open',
    ]);
    const names = SHEETS.find((s) => s.id === 'chest_open')?.cells.map((c) => c.name);
    for (let k = 0; k <= 1; k += 0.1) expect(names).toContain(lidName(k));
  });

  it('swing gently at rest and hard when shaken, never past the last print', () => {
    let [rest, hard] = [0, 0];
    for (let t = 0; t < 6; t += 0.02) {
      rest = Math.max(rest, Math.abs(swayOf(t, 0, 0)));
      hard = Math.max(hard, Math.abs(swayOf(t, 20, 1)));
    }
    expect(rest).toBeLessThan(0.7);
    expect(hard).toBeGreaterThan(0.95);
    expect(hard).toBeLessThanOrEqual(1);
  });
});
