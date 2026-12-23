import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { DEFAULT_GUN_ID, GUN_DEFS } from '../../src/entities/gun/gun.data';
import { hasNewArt } from '../../src/scenes/carnival/launchers/catalogRules';
import { LAUNCHER_DEFS } from '../../src/scenes/carnival/launchers/launcherDefs';
import { GUNS_AHEAD_AT_START, startupGunIds } from '../../src/entities/gun/gunArtPlan';
import { VISITOR_ART_READY } from '../../src/entities/visitor/visitorArt.data';
import { castFor } from '../../src/entities/visitor/visitorSchedule';
import { WORLD_DEFS } from '../../src/entities/world/world.data';

/**
 * tools/initial-art.json tells the two size checks which world art is in the first download. If it
 * drifts from what a first launch really loads, the 8 MB check measures the wrong thing.
 */
const initialArt = JSON.parse(readFileSync('tools/initial-art.json', 'utf8')) as {
  world: string;
  visitors: string[];
  guns: string[];
  launchers: string[];
};

/** The Golden Spinner's picture lives with the visitors' and is loaded at start-up for every world. */
const ALWAYS_LOADED = ['golden_spinner'];

describe('the art counted in the first download', () => {
  it('is the first world, the one a first-ever launch plays', () => {
    expect(initialArt.world).toBe(WORLD_DEFS[0]?.id);
  });

  it("names that world's painted visitors, and the pictures every world loads", () => {
    const painted = castFor(initialArt.world).filter((id) => VISITOR_ART_READY.includes(id));
    expect([...initialArt.visitors].sort()).toEqual([...painted, ...ALWAYS_LOADED].sort());
  });

  it('names the guns a first-ever launch loads: the free ones and the next few to save for', () => {
    const free = GUN_DEFS.filter((gun) => gun.cost === 0).map((gun) => gun.id);
    expect(initialArt.guns).toEqual(startupGunIds(free));
    expect(initialArt.guns).toHaveLength(free.length + GUNS_AHEAD_AT_START);
  });

  it('names the launcher a first-ever launch holds when its new art is in (its frames and projectile are counted)', () => {
    // A fresh save holds DEFAULT_GUN_ID, which is the first launcher of the Carnival's ladder.
    expect(LAUNCHER_DEFS[0]?.id).toBe(DEFAULT_GUN_ID);
    expect(initialArt.launchers).toEqual(hasNewArt(DEFAULT_GUN_ID) ? [DEFAULT_GUN_ID] : []);
  });
});
