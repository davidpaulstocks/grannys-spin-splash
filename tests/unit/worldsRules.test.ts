import { describe, expect, it } from 'vitest';

import { lockedWorldLine } from '../../src/scenes/tour/worldsRules';

describe('the locked world line', () => {
  it('says star for one and stars for more', () => {
    expect(lockedWorldLine('Funfair', 17)).toBe('17 more stars open the Funfair');
    expect(lockedWorldLine('Funfair', 1)).toBe('1 more star opens the Funfair');
  });
});
