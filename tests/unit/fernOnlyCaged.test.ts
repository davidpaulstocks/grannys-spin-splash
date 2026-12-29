import { describe, expect, it } from 'vitest';
import { BANDLEADERS } from '../../src/entities/bandleader/bandleader.data';
import { fuseSingerFor, singerIdsFor } from '../../src/scenes/carnival/fern/singerIds';
import { SINGER_DEF_IDS, TARGET_DEFS } from '../../src/scenes/carnival/targets.data';
import { BIG_ONE_PICTURE, BOUNCY_PICTURE } from '../../src/scenes/carnival/waves/placeCast.data';

describe('the caged bandleader is never a target in her own place', () => {
  it('no place throws its own bandleader as a singer', () => {
    for (const b of BANDLEADERS) {
      expect(singerIdsFor(b.worldId, SINGER_DEF_IDS, true)).not.toContain(`singer_${b.worldId}`);
      expect(fuseSingerFor(b.worldId, SINGER_DEF_IDS, true)).not.toBe(`singer_${b.worldId}`);
    }
  });
  it('the Garden still has singers to throw, none of them Fern', () => {
    const ids = singerIdsFor('garden', SINGER_DEF_IDS, true);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids).not.toContain('singer_garden');
  });
  it('the switch off restores every singer', () => {
    expect(singerIdsFor('garden', SINGER_DEF_IDS, false)).toEqual(SINGER_DEF_IDS);
  });
  it('the Garden cast pictures are not the bandleader and name no frog', () => {
    const pics = [BIG_ONE_PICTURE.garden, BOUNCY_PICTURE.garden, 'bloomers', 'gnome', 'cat', 'rubber_duck', 'watering_can'];
    for (const p of pics) {
      expect(p).not.toBe('garden');
      expect(p).not.toMatch(/frog|singer_garden/);
    }
    const gardenDefs = TARGET_DEFS.filter((d) => /frog/i.test(d.id));
    expect(gardenDefs).toEqual([]);
  });
});
