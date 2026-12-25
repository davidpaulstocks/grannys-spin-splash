import { describe, expect, it } from 'vitest';

import { LEVEL_LITERAL, LITERAL } from '../../src/scenes/carnival/level/levelLiteral.data';
import { badgeChoice, showsNumber } from '../../src/scenes/carnival/level/levelLiteralRules';

describe('literal level-up', () => {
  it('is on, and its badge is big and brief', () => {
    expect(LEVEL_LITERAL).toBe(true);
    expect(LITERAL.badgeR.landscape * 2).toBeGreaterThanOrEqual(96);
    expect(LITERAL.badgeR.portrait * 2).toBeGreaterThanOrEqual(96);
    expect(LITERAL.flyUpMs + LITERAL.holdMs + LITERAL.flyDownMs).toBeLessThanOrEqual(1200);
  });

  it('shows the badge when the middle is clear, waits while a stamp or banner is up, then plays plain', () => {
    expect(badgeChoice(true, 0, 1500)).toBe('badge');
    expect(badgeChoice(true, 9999, 1500)).toBe('badge');
    expect(badgeChoice(false, 200, 1500)).toBe('wait');
    expect(badgeChoice(false, 1500, 1500)).toBe('plain');
  });

  it('puts a number only on powers that grow by a share', () => {
    expect(showsNumber('size')).toBe(true);
    expect(showsNumber('reload')).toBe(true);
    expect(showsNumber('reach')).toBe(true);
    expect(showsNumber('pierce')).toBe(false);
    expect(showsNumber('ricochet')).toBe(false);
  });
});
