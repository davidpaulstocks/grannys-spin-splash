import { describe, expect, it } from 'vitest';
import { TIP, restOf } from '../../src/r3d/launcher/launcherPose';
import { BAND } from '../../src/r3d/r3d.data';

describe('where a slack pouch hangs', () => {
  it('hangs where the wooden sling hangs it when tied at its tips', () => {
    const rest = restOf(TIP);
    expect(rest.x).toBe(BAND.rest.x);
    expect(rest.y).toBeCloseTo(BAND.rest.y, 6);
    expect(rest.z).toBeCloseTo(BAND.rest.z, 6);
  });
  it('drops with a band tied low on a crossbow, and stands off a deep body', () => {
    const rest = restOf({ x: 0.4, y: TIP.y - 0.4, z: 0.2 });
    expect(rest.y).toBeCloseTo(BAND.rest.y - 0.4, 6);
    expect(rest.z).toBeCloseTo(BAND.rest.z + 0.2, 6);
  });
});
