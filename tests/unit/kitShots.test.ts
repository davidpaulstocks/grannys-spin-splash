import { describe, expect, it } from 'vitest';

import { GUN_LADDER_DEFS } from '../../src/entities/gun/gun.data';
import { THEMED_GUNS, THEMED_MECHANICS } from '../../src/entities/gun/gunThemed.data';
import { KIT_SHOTS, kitShot } from '../../src/entities/waterParticle/projectiles/kit/kitShots.data';
import { startupGunIds } from '../../src/entities/gun/gunArtPlan';

describe('the forty-eight themed blasters', () => {
  it('gives each of them a shot of its own under its own id', () => {
    expect(THEMED_GUNS).toHaveLength(48);
    expect(Object.keys(KIT_SHOTS).sort()).toEqual(THEMED_GUNS.map((gun) => gun.id).sort());
    for (const gun of THEMED_GUNS) {
      expect(THEMED_MECHANICS[gun.id]?.projectile, gun.id).toBe(gun.id);
      expect(kitShot(gun.id)?.things.length, gun.id).toBeGreaterThan(0);
    }
    expect(kitShot('water')).toBeUndefined();
  });

  it('makes no two of them fire the same thing the same way', () => {
    const looks = THEMED_GUNS.map((gun) => {
      const shot = kitShot(gun.id);
      const mechanics = THEMED_MECHANICS[gun.id];
      return `${shot?.things.join('+')} ${shot?.trail} ${shot?.motion} x${mechanics?.streams} ${mechanics?.particleColour}`;
    });
    expect(new Set(looks).size).toBe(THEMED_GUNS.length);
  });

  it('keeps each shot readable: a thing every two to six shots, at a sensible size', () => {
    for (const [id, shot] of Object.entries(KIT_SHOTS)) {
      expect(shot.every, id).toBeGreaterThanOrEqual(2);
      expect(shot.every, id).toBeLessThanOrEqual(6);
      expect(shot.scale, id).toBeGreaterThan(0.6);
      expect(shot.scale, id).toBeLessThan(1.5);
    }
  });

  it('has from one to four barrels, with a gap set wherever there is more than one', () => {
    for (const gun of THEMED_GUNS) {
      const mechanics = THEMED_MECHANICS[gun.id];
      expect(mechanics?.streams, gun.id).toBeGreaterThanOrEqual(1);
      expect(mechanics?.streams, gun.id).toBeLessThanOrEqual(4);
      expect((mechanics?.streams ?? 1) > 1, gun.id).toBe(mechanics?.barrelSpacing !== undefined);
    }
  });
});

describe('the gun pictures a launch loads', () => {
  it('loads every gun owned and the next three to save for, in ladder order', () => {
    expect(startupGunIds(['pistol', 'squirter'])).toEqual([
      'pistol',
      'squirter',
      'hose',
      'bubble_blitz',
      'splashjr',
    ]);
    const all = GUN_LADDER_DEFS.map((gun) => gun.id);
    expect(startupGunIds(all)).toEqual(all);
    expect(startupGunIds(['squirter', 'pistol', 'unknown'])).toHaveLength(5);
  });
});
