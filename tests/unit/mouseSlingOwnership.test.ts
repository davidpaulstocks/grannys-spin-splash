import { describe, expect, it } from 'vitest';

import { inSlingZone, pressBeginsSling } from '../../src/scenes/carnival/controls/mouseRules';

const muzzle = { x: 640, y: 600 };

describe('mouse scheme: who owns a press', () => {
  it('a mouse press on the stage is the click-throw only, never also a sling tap (the double first shot)', () => {
    expect(pressBeginsSling(false, { x: 640, y: 200 }, muzzle)).toBe(false);
  });
  it('a mouse press beside the blaster is the sling', () => {
    expect(pressBeginsSling(false, { x: 650, y: 620 }, muzzle)).toBe(true);
    expect(inSlingZone({ x: 650, y: 620 }, muzzle)).toBe(true);
  });
  it('a finger is always the sling', () => {
    expect(pressBeginsSling(true, { x: 640, y: 200 }, muzzle)).toBe(true);
  });
});
