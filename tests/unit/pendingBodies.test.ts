import { describe, expect, it } from 'vitest';

import { PENDING_GIVE_UP_MS } from '../../src/r3d/creatures/creatures.data';
import { holdsBack } from '../../src/r3d/creatures/holdRules';

describe('holdsBack (no sticker, then a model)', () => {
  it('holds a picture whose model is on its way', () => {
    expect(holdsBack(true, true, 0, true)).toBe(true);
    expect(holdsBack(true, true, PENDING_GIVE_UP_MS - 1, true)).toBe(true);
  });
  it('lets the sticker show once the model is up, never comes, or the wait is over', () => {
    expect(holdsBack(true, false, 0, true)).toBe(false);
    expect(holdsBack(false, true, 0, true)).toBe(false);
    expect(holdsBack(true, true, PENDING_GIVE_UP_MS, true)).toBe(false);
  });
  it('does nothing with the kill switch off', () => {
    expect(holdsBack(true, true, 0, false)).toBe(false);
  });
});
