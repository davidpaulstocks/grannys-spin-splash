import { existsSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  BANDLEADERS,
  DRYLINGS,
  MAP_OBJECTS,
  CAGE_FIT,
  bandleaderFor,
  leaderPictureKey,
  leaderPictures,
} from '../../src/entities/bandleader/bandleader.data';
import { WORLD_DEFS } from '../../src/entities/world/world.data';

const onDisk = (path: string): boolean => existsSync(`public/${path}`);

describe('bandleaders', () => {
  it('give every world a bandleader whose picture is on disk', () => {
    for (const world of WORLD_DEFS) {
      const leader = bandleaderFor(world.id);
      expect(leader, world.id).toBeDefined();
      expect(onDisk(leader?.path ?? ''), world.id).toBe(true);
      expect(onDisk((leader?.path ?? '').replace('.webp', '_sad.webp')), `${world.id} sad`).toBe(
        true,
      );
    }
    expect(BANDLEADERS).toHaveLength(WORLD_DEFS.length);
  });

  it('are named once each, with a name of their own', () => {
    const names = BANDLEADERS.map((leader) => leader.name);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) expect(name).toMatch(/^[\w'-]+( [\w'-]+)+$/);
  });

  it('have the five Dry-lings and ten map objects on disk', () => {
    expect(DRYLINGS).toHaveLength(5);
    expect(MAP_OBJECTS).toHaveLength(10);
    for (const item of [...DRYLINGS, ...MAP_OBJECTS]) expect(onDisk(item.path), item.id).toBe(true);
  });

  it('keeps the cage fit inside the cage picture', () => {
    expect(CAGE_FIT.feetY).toBeLessThan(1);
    expect(CAGE_FIT.feetY - CAGE_FIT.innerHeight).toBeGreaterThan(0);
    expect(CAGE_FIT.feetX - CAGE_FIT.innerWidth / 2).toBeGreaterThan(0);
    expect(CAGE_FIT.feetX + CAGE_FIT.innerWidth / 2).toBeLessThan(1);
  });
});

describe('leader pictures (sad while caged)', () => {
  const def = bandleaderFor('garden');
  it('has a sad key and path', () => {
    expect(def?.sadKey).toBe('bandleader_garden_sad');
    expect(def?.sadPath).toBe('sprites/bandleaders/garden_sad.webp');
  });
  it('wears sad when caged and loaded, happy when freed', () => {
    if (!def) throw new Error('no def');
    const all = (): boolean => true;
    expect(leaderPictureKey(def, true, all)).toBe(def.sadKey);
    expect(leaderPictureKey(def, false, all)).toBe(def.spriteKey);
  });
  it('falls back to happy, or null', () => {
    if (!def) throw new Error('no def');
    expect(leaderPictureKey(def, true, (k) => k === def.spriteKey)).toBe(def.spriteKey);
    expect(leaderPictureKey(def, true, () => false)).toBeNull();
  });
  it('fetches sad only while caged', () => {
    if (!def) throw new Error('no def');
    expect(leaderPictures(def, true)).toHaveLength(2);
    expect(leaderPictures(def, false)).toHaveLength(1);
  });
});
