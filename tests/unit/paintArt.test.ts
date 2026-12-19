import { describe, expect, it } from 'vitest';

import {
  allPaintPictures,
  paintPictureKey,
  paintPicturePath,
  splashName,
  splashPictureKey,
} from '../../src/entities/waterParticle/paintArt';
import { PAINTS } from '../../src/entities/waterParticle/paints.data';
import { splashAllowed } from '../../src/entities/waterParticle/paintSplashRules';

describe('paint pictures', () => {
  it('maps every paint to its own droplet file', () => {
    for (const p of PAINTS) {
      expect(paintPicturePath(p.id)).toBe(`sprites/paints/${p.id}.webp`);
      expect(paintPictureKey(p.id)).toContain(p.id);
    }
  });

  it('gives painted splashes to rainbow and gold and the generic one to the rest', () => {
    expect(splashName('rainbow')).toBe('splash_rainbow');
    expect(splashName('gold')).toBe('splash_gold');
    expect(splashName('lava')).toBe('splash_plain');
    expect(splashPictureKey('galaxy')).toBe(splashPictureKey('bubblegum'));
  });

  it('lists each picture once', () => {
    const keys = allPaintPictures().map((p) => p.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.length).toBe(PAINTS.length + 4);
  });

  it('rate-limits and caps the stickers', () => {
    expect(splashAllowed(1000, 990, 0, 130, 6)).toBe(false);
    expect(splashAllowed(1000, 0, 0, 130, 6)).toBe(true);
    expect(splashAllowed(1000, 0, 6, 130, 6)).toBe(false);
  });
});
