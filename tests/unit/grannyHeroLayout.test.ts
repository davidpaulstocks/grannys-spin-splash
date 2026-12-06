import { describe, expect, it } from 'vitest';

import { grannyHeroLayout } from '../../src/scenes/grannies/grannyHeroLayout';

const SUB_HALF_HEIGHT = 14;
const NAME_HALF_HEIGHT = 24;

describe.each([
  [672, 500],
  [500, 556],
])('grannyHeroLayout %i x %i', (width, height) => {
  const at = grannyHeroLayout(width, height);

  it('keeps the picture inside the panel', () => {
    expect(at.picture.x).toBeGreaterThanOrEqual(0);
    expect(at.picture.y).toBeGreaterThanOrEqual(0);
    expect(at.picture.x + at.picture.width).toBeLessThanOrEqual(width);
    expect(at.picture.y + at.picture.height).toBeLessThanOrEqual(height);
  });

  it('keeps the column of words inside the panel', () => {
    expect(at.textX - at.textWidth / 2).toBeGreaterThanOrEqual(0);
    expect(at.textX + at.textWidth / 2).toBeLessThanOrEqual(width);
  });

  it('stacks the words top to bottom without leaving the panel', () => {
    expect(at.nameY - NAME_HALF_HEIGHT).toBeGreaterThanOrEqual(0);
    expect(at.nameY).toBeLessThan(at.talentY);
    expect(at.talentY).toBeLessThan(at.descriptionTop);
    expect(at.descriptionTop + at.descriptionHeight).toBeLessThan(at.statusY);
    expect(at.statusY).toBeLessThan(at.subY);
    expect(at.subY + SUB_HALF_HEIGHT).toBeLessThanOrEqual(height);
  });
});

describe('grannyHeroLayout shapes', () => {
  it('puts the picture beside the words in a wide panel', () => {
    const at = grannyHeroLayout(672, 500);
    expect(at.picture.x + at.picture.width).toBeLessThanOrEqual(at.textX - at.textWidth / 2);
  });

  it('puts the picture above the words in a tall panel', () => {
    const at = grannyHeroLayout(500, 556);
    expect(at.picture.y + at.picture.height).toBeLessThanOrEqual(at.nameY - NAME_HALF_HEIGHT);
  });
});
