import { describe, expect, it } from 'vitest';

import { CREATURES } from '../../src/r3d/creatures/cast.data';
import { readKey } from '../../src/r3d/creatures/pictures';
import { cutClose, rigsByPicture, whoOf } from '../../src/r3d/creatures/portraits/stillRules';
import {
  dropStills,
  setStills,
  stillOfPicture,
  toGild,
  type StillSource,
} from '../../src/r3d/creatures/portraits/stillSeam';
import { RIG_OF_GANG } from '../../src/r3d/rigged/rigArt.data';
import { creatureHere } from '../../src/r3d/worlds/creatureOwners.data';
import { GANG_SETS } from '../../src/scenes/carnival/worlds/gangSets';

describe('whose model a flat picture is taken from', () => {
  it('is its skeleton first, then its plain model, else nobody', () => {
    expect(whoOf('pip', { id: 'sock_puppet' })).toBe('rig:pip');
    expect(whoOf(null, { id: 'sock_puppet' })).toBe('model:sock_puppet');
    expect(whoOf(null, null)).toBeNull();
  });

  it('the Garden gang is known by the paintings it borrows', () => {
    const by = rigsByPicture('garden', true);
    expect(by.get('visitor_pumpkin')).toBe('pip');
    expect(by.get('visitor_raccoon')).toBe('rat');
    expect(by.get('carn_reg_crow_dive')).toBe('crowling');
    expect(rigsByPicture('garden', false).has('visitor_pumpkin')).toBe(false);
    expect(rigsByPicture('castle', true).has('visitor_pumpkin')).toBe(false);
  });

  it('a big surprise that has a model is known by its picture', () => {
    expect(readKey('surp_big_dust_bunny')?.id).toBe('dust_bunny');
    expect(readKey('surp_big_bloomers')).toBeNull();
  });
});

describe('a still', () => {
  it('is cut close round what is solid, in its own square only', () => {
    const [wide, cell] = [20, 10];
    const px = new Uint8Array(wide * cell * 4);
    const dot = (x: number, y: number, a: number): void => void (px[(y * wide + x) * 4 + 3] = a);
    dot(2, 2, 255);
    dot(13, 4, 255);
    dot(17, 8, 255);
    dot(19, 9, 5);
    expect(cutClose(px, wide, 10, cell)).toEqual({ x: 13, y: 4, w: 5, h: 5 });
    expect(cutClose(new Uint8Array(wide * cell * 4), wide, 0, cell)).toBeNull();
  });

  it('nobody has one until a stage is up, and an old stage leaving does not take the new one down', () => {
    const say = (key: string): StillSource => ({
      of: () => 'late',
      ofPicture: () => ({ key, frame: 'still_close', whole: 'still' }),
    });
    expect(stillOfPicture('visitor_pumpkin', 'still')).toBe('none');
    const [a, b] = [say('r3d_still_rig:pip'), say('r3d_still_model:bee')];
    setStills(a);
    expect(toGild(stillOfPicture('x', 'still'))?.key).toBe('r3d_still_rig:pip');
    setStills(b);
    dropStills(a);
    expect(toGild(stillOfPicture('x', 'still'))).toBeNull();
    dropStills(b);
    expect(stillOfPicture('x', 'still')).toBe('none');
  });
});

describe('a gang member whose picture has a model', () => {
  it('has it fetched in every place it plays in', () => {
    const missing = Object.entries(GANG_SETS).flatMap(([place, set]) =>
      set.members
        .filter((m) => !RIG_OF_GANG[m.id] && Object.hasOwn(CREATURES, m.art.id))
        .filter((m) => !creatureHere(m.art.id, place))
        .map((m) => `${place}: ${m.id} (${m.art.id})`),
    );
    expect(missing).toEqual([]);
  });
});
