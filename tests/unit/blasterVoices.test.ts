import { describe, expect, it } from 'vitest';

import {
  familyOf,
  STYLE_FAMILY,
  stylesOf,
  voiceFor,
} from '../../src/audio/blasterVoices/voiceFamilies';
import { VOICE_FAMILY_IDS, VOICES } from '../../src/audio/blasterVoices/voices.data';
import { GUN_LADDER_DEFS } from '../../src/entities/gun/gun.data';
import { KIT_SHOTS } from '../../src/entities/waterParticle/projectiles/kit/kitShots.data';

const TWELVE = 12;

describe('blaster voices', () => {
  it('has twelve sound families, every one used by some blaster', () => {
    expect(VOICE_FAMILY_IDS).toHaveLength(TWELVE);
    for (const family of VOICE_FAMILY_IDS) {
      expect(stylesOf(family).length, family).toBeGreaterThan(0);
    }
  });

  it('gives every blaster on the ladder a voice, by id', () => {
    expect(GUN_LADDER_DEFS).toHaveLength(80);
    for (const gun of GUN_LADDER_DEFS) {
      const voice = voiceFor(gun.projectile);
      expect(voice.spray.centreHz, gun.id).toBeGreaterThan(0);
      expect(voice.blast.seconds, gun.id).toBeGreaterThan(0);
    }
  });

  it('gives every projectile style and every themed blaster a family', () => {
    const styles = new Set([
      ...GUN_LADDER_DEFS.map((gun) => gun.projectile),
      ...Object.keys(KIT_SHOTS),
    ]);
    for (const style of styles) {
      expect(Object.keys(STYLE_FAMILY), style).toContain(style);
      expect(VOICE_FAMILY_IDS, style).toContain(familyOf(style as keyof typeof STYLE_FAMILY));
    }
    // Nothing in the table that no blaster uses.
    expect(new Set(Object.keys(STYLE_FAMILY))).toEqual(styles);
  });

  it('keeps the plain water voice the hiss the game always had', () => {
    expect(familyOf('water')).toBe('water');
    expect(VOICES.water.spray).toMatchObject({
      noise: 'white',
      highpassHz: 900,
      centreHz: 3200,
      q: 0.6,
      wobbleHz: 7,
      wobbleDepthHz: 500,
      level: 1,
    });
  });

  it('keeps the levels and blast length of every voice sane', () => {
    for (const family of VOICE_FAMILY_IDS) {
      const { spray, blast } = VOICES[family];
      expect(spray.level, family).toBeGreaterThan(0);
      expect(spray.level, family).toBeLessThan(4);
      expect(blast.level, family).toBeGreaterThan(0);
      expect(blast.level, family).toBeLessThan(4);
      expect(blast.seconds, family).toBeLessThan(0.5);
      expect(blast.grains, family).toBeGreaterThanOrEqual(1);
    }
  });

  it('makes the sprinkler tick in time and the bubbles pop at random', () => {
    expect(VOICES.sprinkler.spray.pulse?.kind).toBe('beat');
    expect(VOICES.bubbles.spray.pulse?.kind).toBe('random');
    expect(VOICES.glug.spray.noise).toBe('brown');
    expect(VOICES.whoosh.spray.pulse?.hz).toBeLessThan(1);
  });
});
