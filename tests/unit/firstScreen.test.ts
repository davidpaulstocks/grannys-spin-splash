import { describe, expect, it } from 'vitest';

import { splitModels } from '../../src/r3d/creatures/firstScreen';

const WANTED = ['cat', 'gnome', 'pip', 'singer_garden', 'singer_castle', 'crow_bar', 'spinning_top', 'wasp'];
const INPUT = { place: 'garden', early: ['cat', 'gang_pip', 'trophy'], villain: 'crow_bar' };

describe('splitModels (WP4: what the first screen waits for)', () => {
  it('waits for the early pool, the place singer and the villain, and leaves the rest for after', () => {
    const { first, rest } = splitModels(WANTED, INPUT, true);
    expect(first).toEqual(['cat', 'pip', 'singer_garden', 'crow_bar']);
    expect(rest).toEqual(['gnome', 'singer_castle', 'spinning_top', 'wasp']);
  });

  it('reads a gang id with or without its prefix', () => {
    expect(splitModels(['pip'], { ...INPUT, early: ['gang_pip'] }, true).first).toEqual(['pip']);
    expect(splitModels(['pip'], { ...INPUT, early: ['pip'] }, true).first).toEqual(['pip']);
  });

  it('waits for everything with the switch off', () => {
    const { first, rest } = splitModels(WANTED, INPUT, false);
    expect(first).toEqual(WANTED);
    expect(rest).toEqual([]);
  });

  it('waits for everything when nothing of the first screen is among the models', () => {
    const { first, rest } = splitModels(['wasp', 'snail'], INPUT, true);
    expect(first).toEqual(['wasp', 'snail']);
    expect(rest).toEqual([]);
  });

  it('never drops a model: first and rest together are the wanted list', () => {
    const { first, rest } = splitModels(WANTED, INPUT, true);
    expect([...first, ...rest].sort()).toEqual([...WANTED].sort());
  });
});

describe('the Garden first-screen file list (index.html preloads)', () => {
  it('names exactly the models CreatureStock waits for in the Garden, and every file exists', async () => {
    const { CREATURES } = await import('../../src/r3d/creatures/cast.data');
    const { creatureHere } = await import('../../src/r3d/worlds/creatureOwners.data');
    const { bossModelId } = await import('../../src/r3d/creatures/bossLook');
    const { earlyIdsFor } = await import('../../src/r3d/creatures/firstScreen');
    const { GARDEN_FETCH_FILES, GARDEN_IMAGE_FILES } = await import(
      '../../src/r3d/worlds/gardenFirstScreen.data'
    );
    const { existsSync } = await import('node:fs');
    const wanted = Object.keys(CREATURES).filter(
      (id) => (!id.startsWith('crow_bar') || id === bossModelId()) && creatureHere(id, 'garden'),
    );
    const { first } = splitModels(
      wanted,
      { place: 'garden', early: earlyIdsFor('garden'), villain: bossModelId() },
      true,
    );
    const listed = GARDEN_FETCH_FILES.filter((f) => f.startsWith('r3d/creatures/')).map((f) =>
      f.replace('r3d/creatures/', '').replace('.glb', ''),
    );
    expect([...listed].sort()).toEqual([...first].sort());
    for (const f of [...GARDEN_FETCH_FILES, ...GARDEN_IMAGE_FILES])
      expect(existsSync(`public/${f}`), f).toBe(true);
  });
});
