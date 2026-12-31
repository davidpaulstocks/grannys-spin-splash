import { describe, expect, it } from 'vitest';

import { PENDING_GIVE_UP_MS, VILLAIN_HOLD_MS } from '../../src/r3d/creatures/creatures.data';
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

describe('holdsBack for a villain (one Scarecrow, never a sticker and then a model)', () => {
  const phoneLimit = 900;
  it('holds a villain past a phone\'s short wait, but not a small creature', () => {
    expect(holdsBack(true, true, 1500, true, phoneLimit, false, true)).toBe(false);
    expect(holdsBack(true, true, 1500, true, phoneLimit, true, true)).toBe(true);
    expect(holdsBack(true, true, PENDING_GIVE_UP_MS + 1, true, PENDING_GIVE_UP_MS, true, true)).toBe(true);
  });
  it('lets him show once his model is up, or after the safety limit', () => {
    expect(holdsBack(true, false, 100, true, phoneLimit, true, true)).toBe(false);
    expect(holdsBack(true, true, VILLAIN_HOLD_MS, true, phoneLimit, true, true)).toBe(false);
  });
  it('is the plain hold with its own switch off', () => {
    expect(holdsBack(true, true, 1500, true, phoneLimit, true, false)).toBe(false);
  });
});
