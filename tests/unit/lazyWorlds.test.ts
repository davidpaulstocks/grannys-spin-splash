/** A later world's code is fetched only where it is played, and a world whose code cannot be had plays painted (docs/LAZY_WORLDS_2026-12-30.md). */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  chunkFileNames,
  importedOutright,
  isPlaceChunk,
  PLACE_CHUNK,
} from '../../tools/vite/placeChunks';

const LOADERS = '../../src/scenes/carnival/worlds/packLoaders';

/** The game's modules as a first launch has them: no pack in. */
async function fresh() {
  vi.resetModules();
  return {
    ...(await import('../../src/scenes/carnival/worlds/worldPacks')),
    ...(await import('../../src/scenes/carnival/worlds/gangSets')),
    ...(await import('../../src/scenes/carnival/gang/gangSwitch')),
    ...(await import('../../src/scenes/carnival/gang/gangDefs')),
    ...(await import('../../src/scenes/carnival/targets.data')),
    ...(await import('../../src/scenes/carnival/grounded/grounded.data')),
    ...(await import('../../src/scenes/carnival/waves/waveRules')),
    ...(await import('../../src/scenes/carnival/setpiece/setPieceRules')),
    ...(await import('../../src/r3d/rigged/rigArt.data')),
    ...(await import('../../src/r3d/rigged/rigged.data')),
    ...(await import('../../src/r3d/worlds/packState')),
    ...(await import('../../src/r3d/worlds/stagePlaces.data')),
  };
}

beforeEach(() => void vi.spyOn(console, 'info').mockImplementation(() => undefined));
afterEach(() => {
  vi.doUnmock(LOADERS);
  vi.doUnmock('../../src/r3d/worlds/kitchen/kitchenStage');
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('a place’s pack', () => {
  it('is not here at first: only the Garden has its gang', async () => {
    const g = await fresh();
    expect(Object.keys(g.GANG_SETS)).toEqual(['garden']);
    expect(g.gangFor('garden')).toBe(true);
    expect(g.gangFor('disco')).toBe(false);
    expect(g.packIn('garden')).toBe(true);
    expect(g.packIn('disco')).toBe(false);
    expect(() => g.targetDef('gang_d_lava')).toThrow();
  });

  it('joins every table when it arrives, and is asked for once', async () => {
    const g = await fresh();
    const before = g.featurePlan('stadium', 0);
    const [a, b] = [g.loadPack('stadium'), g.loadPack('stadium')];
    expect(a).toBe(b);
    expect(await a).toBe(true);
    const ids = g.setOf('stadium')?.members.map((m) => m.id) ?? [];
    expect(ids).toHaveLength(10);
    for (const id of ids) {
      expect(g.targetDef(id).id).toBe(id);
      expect(g.GANG_IDS.filter((i) => i === id)).toHaveLength(1);
      expect(g.CLASS_OF[id]).toBe(g.memberOf(id)?.motion);
      expect(g.RIG_KINDS[g.RIG_OF_GANG[id]?.rig ?? 'pip']).toBeDefined();
    }
    expect(g.RIG_IDS).toContain('st_ball');
    expect(g.HOPPERS).toContain('st_ball');
    expect(g.SIDEWAYS).toContain('gang_st_flag');
    expect(g.gangFor('stadium')).toBe(true);
    expect(ids).toContain(g.themeFor('stadium', 1, 0).icon);
    // The plan made before the gang was in is not kept for after.
    expect(g.featurePlan('stadium', 0)).not.toBe(before);
  });

  it('opens its place at once when it is in, and after it when it is on its way', async () => {
    const g = await fresh();
    const seen: string[] = [];
    g.withPack('garden', () => seen.push('garden'));
    expect(seen).toEqual(['garden']);
    await new Promise<void>((then) => g.withPack('kitchen', then));
    expect(g.gangFor('kitchen')).toBe(true);
    expect(g.packs.without).toBe('');
    g.withPack('kitchen', () => seen.push('again'));
    expect(seen).toEqual(['garden', 'again']);
  });

  it('leaves the place painted when it cannot be had, and is tried again the next time', async () => {
    let fails = true;
    vi.doMock(LOADERS, () => ({
      PACKS: {
        disco: () =>
          fails
            ? Promise.reject(new Error('offline'))
            : import('../../src/scenes/carnival/worlds/disco.pack'),
      },
    }));
    const g = await fresh();
    await new Promise<void>((then) => g.withPack('disco', then));
    expect(g.gangFor('disco')).toBe(false);
    expect(g.inStagePlaces('disco')).toBe(false);
    // The old pool plays: every id a wave names has a def.
    for (const id of [g.themeFor('disco', 1, 0).icon, ...g.themeFor('disco', 1, 0).pool])
      expect(() => g.targetDef(id)).not.toThrow();
    fails = false;
    await new Promise<void>((then) => g.withPack('disco', then));
    expect(g.gangFor('disco')).toBe(true);
    expect(g.inStagePlaces('disco')).toBe(true);
  });

  it('is not waited for longer than the cap, and never changes a place that is being played', async () => {
    let arrive = (): void => undefined;
    const slow = new Promise<void>((r) => (arrive = r));
    vi.doMock(LOADERS, () => ({
      PACKS: { disco: () => slow.then(() => import('../../src/scenes/carnival/worlds/disco.pack')) },
    }));
    const g = await fresh();
    let opened = 0;
    await new Promise<void>((then) =>
      g.withPack('disco', () => (opened++, then()), 20),
    );
    expect(g.packs.without).toBe('disco');
    arrive();
    await g.loadPack('disco');
    expect(opened).toBe(1);
    expect(g.gangFor('disco')).toBe(false);
    expect(g.inStagePlaces('disco')).toBe(false);
    g.withPack('disco', () => opened++);
    expect(opened).toBe(2);
    expect(g.gangFor('disco')).toBe(true);
    expect(g.inStagePlaces('disco')).toBe(true);
  });
});

describe('a place’s stage', () => {
  it('fails its art, not the game, when its code cannot be had, and is tried again', async () => {
    vi.resetModules();
    let fails = true;
    vi.doMock('../../src/r3d/worlds/kitchen/kitchenStage', () => ({
      get KITCHEN_STAGE() {
        if (fails) throw new Error('offline');
        return { id: 'kitchen', art: () => Promise.resolve('art'), geometry: () => 'set', air: 'air' };
      },
    }));
    const { PLACE_STAGES, enterPlace, fetchStageCode } = await import(
      '../../src/r3d/worlds/placeStages'
    );
    enterPlace('kitchen');
    await fetchStageCode('kitchen');
    await fetchStageCode('garden');
    await expect(PLACE_STAGES.kitchen?.art()).rejects.toThrow('offline');
    fails = false;
    expect(await PLACE_STAGES.kitchen?.art()).toBe('art');
    expect(PLACE_STAGES.kitchen?.air).toBe('air');
    expect(PLACE_STAGES.kitchen?.life).toBeUndefined();
  });

  it('and its pack each have a line for every place that stands in 3D', async () => {
    const { PLACE_STAGES } = await import('../../src/r3d/worlds/placeStages');
    const { PACKS } = await import(LOADERS);
    const { STAGE_PLACES } = await import('../../src/r3d/worlds/stagePlaces.data');
    const later = STAGE_PLACES.filter((p) => p !== 'garden').sort();
    expect(Object.keys(PLACE_STAGES).sort()).toEqual(later);
    expect(Object.keys(PACKS).sort()).toEqual(later);
  });
});

/** A file of one later world: its stage, its gang, its rigs. Its time of day (`*light*`) is known from the start on purpose. */
const own = (path: string): boolean =>
  (/^src\/r3d\/worlds\/[a-z]+\//.test(path) && !/light/i.test(path)) ||
  /^src\/scenes\/carnival\/worlds\/(?:[a-z]+\/|[^/]*(?:gang\.|Gang\.|\.pack\.))/.test(path) ||
  /^src\/r3d\/rigged\/rigs\.[a-z]+\.data\.ts$/.test(path);

function* sources(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* sources(path);
    else if (path.endsWith('.ts')) yield path;
  }
}

describe('the first download', () => {
  it('imports nothing of a later world outright: types, `import()` in the two loader tables, or nothing', () => {
    const bad: string[] = [];
    for (const file of sources('src')) {
      if (own(file)) continue;
      for (const m of readFileSync(file, 'utf8').matchAll(
        /^(?:import|export)\s+(type\s)?([^;]*?)\s*from\s*'(\.[^']+)'/gms,
      )) {
        const to = `${normalize(join(dirname(file), m[3] ?? ''))}.ts`;
        const names = (m[2] ?? '').replace(/[{}]/g, '').split(',').map((n) => n.trim());
        const typesOnly = !!m[1] || names.every((n) => n === '' || n.startsWith('type '));
        // The rows of the places built on the Garden's pipeline are themselves reached only with such a place's art.
        if (own(to) && !typesOnly && file !== 'src/r3d/worlds/stageWorlds.data.ts')
          bad.push(`${file} imports ${to}: put it in the place's pack or stage`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('knows a later world’s chunk by its files, and counts one that is fetched outright', () => {
    const at = (...files: string[]) => ({ name: 'x', moduleIds: files.map((f) => `/repo/src/${f}`) });
    expect(isPlaceChunk(at('r3d/worlds/disco/discoStage.ts', 'r3d/worlds/propSet.ts'))).toBe(true);
    expect(isPlaceChunk(at('scenes/carnival/worlds/disco.pack.ts', 'r3d/rigged/rigs.disco.data.ts'))).toBe(true);
    expect(isPlaceChunk(at('r3d/worlds/disco/discoStage.ts', 'r3d/diorama/stageMesh.ts'))).toBe(false);
    expect(isPlaceChunk({ name: 'x', moduleIds: ['/repo/node_modules/three/three.js'] })).toBe(false);
    expect(chunkFileNames(at('r3d/backstage.ts'))).toBe('assets/[name]-[hash].js');
    expect(PLACE_CHUNK.test('dist/assets/place-disco.pack-BUFLfwXu.js')).toBe(true);
    expect(
      importedOutright('import{a}from"./place-a-1.js";import"./place-b.pack-2.js";x(()=>import("./place-c-3.js"))'),
    ).toEqual(['place-a-1.js', 'place-b.pack-2.js']);
  });
});
