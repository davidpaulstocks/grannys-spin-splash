import { describe, expect, it } from 'vitest';

import {
  DRAG_START_PX,
  HOLD_BACK_PX,
  HOLD_START_MS,
  decidePress,
  releaseIsClick,
} from '../../src/scenes/carnival/controls/dragRules';
import { pressBeginsSling } from '../../src/scenes/carnival/controls/mouseRules';
import { pullFrom } from '../../src/scenes/carnival/controls/slingRules';

const muzzle = { x: 640, y: 600 };

describe('mouse press: decided on movement, from anywhere', () => {
  it('a press that has not moved yet is still undecided', () => {
    expect(decidePress('pending', { x: 100, y: 120 }, { x: 100, y: 120 }, 50)).toBe('pending');
  });

  it('a press far from the blaster (top-left of the field) dragged past the threshold is a pull', () => {
    const press = { x: 120, y: 110 };
    expect(pressBeginsSling(false, press, muzzle)).toBe(false);
    expect(decidePress('pending', press, { x: 120, y: 110 + DRAG_START_PX }, 40)).toBe('pull');
    // Down and to the side toward the blaster is still a drag back (desk2: within 45 degrees of straight down).
    expect(decidePress('pending', press, { x: 132, y: 124 }, 40)).toBe('pull');
    // Across or up the stage is a sweep, not a backwards pull (desk2).
    expect(decidePress('pending', press, { x: 120 + DRAG_START_PX, y: 110 }, 40)).toBe('sweep');
  });

  it('movement under the threshold is still a click', () => {
    const press = { x: 900, y: 200 };
    expect(decidePress('pending', press, { x: 905, y: 208 }, 90)).toBe('pending');
    expect(releaseIsClick(press, { x: 905, y: 208 })).toBe(true);
  });

  it('a release past the threshold that was never reported as a move throws no click', () => {
    expect(releaseIsClick({ x: 10, y: 10 }, { x: 10, y: 10 + DRAG_START_PX })).toBe(false);
  });

  it('a press held still becomes a hold that repeats', () => {
    const press = { x: 640, y: 300 };
    expect(decidePress('pending', press, press, HOLD_START_MS - 1)).toBe('pending');
    expect(decidePress('pending', press, press, HOLD_START_MS)).toBe('hold');
  });

  it('a hold aimed about the stage stays a hold; a clear drag back takes the sling', () => {
    const press = { x: 640, y: 300 };
    expect(decidePress('hold', press, { x: 760, y: 260 }, 900)).toBe('hold');
    expect(decidePress('hold', press, { x: 700, y: 340 }, 900)).toBe('hold');
    expect(decidePress('hold', press, { x: 650, y: 300 + HOLD_BACK_PX }, 900)).toBe('pull');
  });

  it('a pull stays a pull', () => {
    expect(decidePress('pull', { x: 0, y: 0 }, { x: 0, y: 0 }, 0)).toBe('pull');
  });

  it('a drag back from anywhere is measured from the press point, as on touch', () => {
    const press = { x: 120, y: 110 };
    const pull = pullFrom(press, { x: 120, y: 110 + 160 });
    expect(pull.active).toBe(true);
    // Dragged straight down, the water goes straight up.
    expect(pull.angle).toBeCloseTo(-Math.PI / 2);
    expect(pull.power).toBeGreaterThan(0.7);
  });
});
