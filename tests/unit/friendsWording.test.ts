import { describe, expect, it } from 'vitest';

import { BANDLEADERS } from '../../src/entities/bandleader/bandleader.data';
import { freeBannerText } from '../../src/scenes/carnival/purpose/freeBannerText';
import { BANNER } from '../../src/scenes/carnival/purpose/purpose.data';

describe('FREE YOUR FRIENDS wording', () => {
  it('names the first friend by a short name, else the general goal', () => {
    expect(freeBannerText('garden', true)).toBe('FREE FERN!');
    expect(freeBannerText('garden', false)).toBe('FREE YOUR FRIENDS!');
    expect(freeBannerText('nowhere', true)).toBe(BANNER.text);
  });
  it('gives every friend one short word of a name', () => {
    expect(BANDLEADERS).toHaveLength(25);
    for (const b of BANDLEADERS) {
      expect(b.short).toMatch(/^[A-Z][a-z]+$/);
      expect(b.short.length).toBeLessThanOrEqual(7);
    }
  });
});
