import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { DEFAULT_GUN_ID, GUN_DEFS } from '../../src/entities/gun/gun.data';
import { hasNewArt } from '../../src/scenes/carnival/launchers/catalogRules';
import { LAUNCHER_DEFS } from '../../src/scenes/carnival/launchers/launcherDefs';
import { GUNS_AHEAD_AT_START, startupGunIds } from '../../src/entities/gun/gunArtPlan';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { ammoFor } from '../../src/scenes/carnival/ammo/bossAmmo.data';
import { placeBossOf } from '../../src/scenes/carnival/bosses/placeBossRules';
import { villainOf } from '../../src/scenes/carnival/bosses/villains.data';
import { nextPlaceId } from '../../src/scenes/carnival/freed/freedRules';
import { targetDef } from '../../src/scenes/carnival/targets.data';
import { BIG_ONE_PICTURE, BOUNCY_PICTURE } from '../../src/scenes/carnival/waves/placeCast.data';
import { gangFor } from '../../src/scenes/carnival/gang/gangSwitch';
import { themeFor } from '../../src/scenes/carnival/waves/waveRules';

/**
 * tools/initial-art.json tells the size check (tools/budget-check.ts) which art out of the folders it
 * otherwise calls on demand is in the first download: what a first-ever launch of a plain build, which
 * always opens the Carnival in the first world, fetches before its first playable frame
 * (src/scenes/carnival/carnivalLoad.ts, queueCarnivalFirstArt). If it drifts from that, the 8 MB check
 * measures the wrong thing.
 */
const initialArt = JSON.parse(readFileSync('tools/initial-art.json', 'utf8')) as {
  world: string;
  visitors: string[];
  guns: string[];
  launchers: string[];
  leaders: string[];
  ammo: string[];
  thumbs: string[];
};

/** The visitor pictures the Carnival's first pictures ask for in `world` (queueBossArt, queuePlaceCastArt, the first wave). */
function firstVisitorPictures(world: string): string[] {
  const out = new Set<string>([placeBossOf(world).picture]);
  const villain = villainOf(world);
  for (const file of [...Object.values(villain?.poses ?? {}), ...(villain?.retinue?.files ?? [])])
    out.add(file);
  if (!gangFor(world))
    for (const id of [BIG_ONE_PICTURE[world], BOUNCY_PICTURE[world]]) if (id) out.add(id);
  const first = themeFor(world, 1, 0);
  for (const id of new Set([first.icon, ...first.pool, ...(first.lead ? [first.lead] : [])])) {
    const d = targetDef(id);
    if (d.art.type === 'visitor') {
      out.add(d.art.id);
      if (d.hurt) out.add(`${d.art.id}_hurt`);
    } else if (d.art.type === 'regular') {
      out.add(d.art.id);
      out.add(`${d.art.id}_flung`);
    }
  }
  return [...out];
}

describe('the art counted in the first download', () => {
  it('is the first world, the one a first-ever launch plays', () => {
    expect(initialArt.world).toBe(WORLD_DEFS[0]?.id);
  });

  it("names the visitor pictures the Carnival's first pictures need there, and no others", () => {
    expect([...initialArt.visitors].sort()).toEqual(firstVisitorPictures(initialArt.world).sort());
    for (const id of initialArt.visitors)
      expect(existsSync(`public/sprites/visitors/${id}.webp`), id).toBe(true);
  });

  it("names its caged singer, its villain's bombs and the next world's tile", () => {
    expect(initialArt.leaders).toEqual([initialArt.world]);
    const ammo = ammoFor(initialArt.world).id;
    expect(initialArt.ammo).toEqual(ammo === 'bomb' ? [] : [ammo]);
    expect(initialArt.thumbs).toEqual([nextPlaceId(initialArt.world)]);
    for (const id of initialArt.leaders)
      expect(existsSync(`public/sprites/bandleaders/${id}.webp`)).toBe(true);
    for (const id of initialArt.ammo)
      expect(existsSync(`public/sprites/villains/ammo/${id}.webp`)).toBe(true);
    for (const id of initialArt.thumbs)
      expect(existsSync(`public/sprites/worlds/${id}_thumb.webp`)).toBe(true);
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
