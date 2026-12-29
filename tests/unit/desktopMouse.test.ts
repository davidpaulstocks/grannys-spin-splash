/** desk2: the mouse's sweep, held-button rate, throw on press, magnet and the cursor's reload ring (pure rules). */

import { describe, expect, it, vi } from 'vitest';

// These pin the legacy assist rules; free aim (the default) has its own tests in freeaim.test.ts.
vi.mock('../../src/scenes/carnival/freeaim/freeaim.data', async (orig) => ({
  ...(await orig<typeof import('../../src/scenes/carnival/freeaim/freeaim.data')>()),
  FREEAIM_ON: false,
  FIXES_ON: false,
}));

import type { AimEntry } from '../../src/scenes/carnival/controls/aimRules';
import {
  DRAG_START_PX,
  HOLD_BACK_PX,
  decidePress,
  isDragBack,
  repeats,
} from '../../src/scenes/carnival/controls/dragRules';
import {
  HOLD_THROW_MS,
  MOUSE_MAGNET_KEEP_PX,
  MOUSE_MAGNET_PX,
  holdDue,
  mouseMagnet,
  throwsOnPress,
} from '../../src/scenes/carnival/controls/mouseRules';
import {
  PUNCH,
  PUNCH_MS,
  RELOAD_STEPS,
  reloadStep,
  threwBetween,
  throwPunch,
} from '../../src/scenes/carnival/controls/cursor/cursorRules';
import { RELOAD_MS } from '../../src/scenes/carnival/skill/skill.data';

const entry = (id: number, x: number, y: number, r = 30, extra = {}): AimEntry => ({
  id,
  t: { x, y, r, ...extra },
});

describe('a held button swept across the stage keeps throwing (desk2)', () => {
  const press = { x: 400, y: 300 };

  it('a press moved across or up the stage is a sweep that repeats', () => {
    expect(decidePress('pending', press, { x: 400 + DRAG_START_PX, y: 300 }, 30)).toBe('sweep');
    expect(decidePress('pending', press, { x: 410, y: 280 }, 30)).toBe('sweep');
    expect(decidePress('pending', press, { x: 420, y: 310 }, 30)).toBe('sweep');
    expect(repeats('sweep')).toBe(true);
    expect(repeats('hold')).toBe(true);
    expect(repeats('pending')).toBe(false);
    expect(repeats('pull')).toBe(false);
  });

  it('a drag back down toward the blaster is still the sling', () => {
    expect(isDragBack(press, { x: 400, y: 320 })).toBe(true);
    expect(isDragBack(press, { x: 415, y: 318 })).toBe(true);
    expect(isDragBack(press, { x: 430, y: 310 })).toBe(false);
    expect(isDragBack(press, { x: 400, y: 280 })).toBe(false);
    expect(decidePress('pending', press, { x: 404, y: 300 + DRAG_START_PX }, 30)).toBe('pull');
  });

  it('a sweep follows the cursor down onto a low creature without becoming a pull', () => {
    expect(decidePress('sweep', press, { x: 400, y: 300 + HOLD_BACK_PX * 3 }, 2000)).toBe('sweep');
    // A still hold keeps its old rule: a clear drag back is the sling.
    expect(decidePress('hold', press, { x: 400, y: 300 + HOLD_BACK_PX }, 2000)).toBe('pull');
  });

  it('a held button throws once a reload, never closer than HOLD_THROW_MS', () => {
    expect(HOLD_THROW_MS).toBeLessThan(RELOAD_MS.bomb);
    expect(holdDue(1000, 1000 - HOLD_THROW_MS, true)).toBe(true);
    expect(holdDue(1000, 1000 - HOLD_THROW_MS + 1, true)).toBe(false);
    expect(holdDue(1000, 0, false)).toBe(false);
  });
});

describe('a press on a locked target throws on the way down (desk2)', () => {
  it('only with the brackets on, only for a mouse', () => {
    expect(throwsOnPress(true, false)).toBe(true);
    expect(throwsOnPress(false, false)).toBe(false);
    expect(throwsOnPress(true, true)).toBe(false);
  });
});

describe('the mouse magnet (desk2)', () => {
  it('a cursor near a creature aims at its led spot; far away it aims at itself', () => {
    const e = entry(1, 500, 300);
    expect(mouseMagnet({ x: 500 + 30 + MOUSE_MAGNET_PX - 1, y: 300 }, [e])).toEqual({
      x: 500,
      y: 300,
    });
    const far = { x: 500 + 30 + MOUSE_MAGNET_PX + 2, y: 300 };
    expect(mouseMagnet(far, [e])).toEqual(far);
  });

  it('takes the nearest; the locked one keeps a wider reach', () => {
    const a = entry(1, 400, 300);
    const b = entry(2, 560, 300);
    expect(mouseMagnet({ x: 470, y: 300 }, [a, b])).toEqual({ x: 400, y: 300 });
    const out = { x: 400 + 30 + MOUSE_MAGNET_PX + MOUSE_MAGNET_KEEP_PX - 2, y: 300 };
    expect(mouseMagnet(out, [a], 1)).toEqual({ x: 400, y: 300 });
    expect(mouseMagnet(out, [a])).toEqual(out);
  });

  it('a prize beats a nearer creature; a fixture only under the cursor', () => {
    const c = entry(1, 500, 300);
    const heart = entry(2, 580, 300, 24, { prize: true });
    expect(mouseMagnet({ x: 535, y: 300 }, [c, heart])).toEqual({ x: 580, y: 300 });
    const prop = entry(3, 300, 300, 40, { fixed: true });
    expect(mouseMagnet({ x: 350, y: 300 }, [prop])).toEqual({ x: 350, y: 300 });
    expect(mouseMagnet({ x: 320, y: 300 }, [prop])).toEqual({ x: 300, y: 300 });
  });

  it('aims at the led spot of a mover, where the bomb will meet it', () => {
    const mover: AimEntry = { id: 4, t: { x: 660, y: 300, r: 30 }, seen: { x: 600, y: 300 } };
    expect(mouseMagnet({ x: 600, y: 360 }, [mover])).toEqual({ x: 660, y: 300 });
  });
});

describe('the cursor shows the reload (desk2)', () => {
  it('a ring fills in steps and hides when the pouch is full', () => {
    expect(reloadStep(1)).toBe(-1);
    expect(reloadStep(0)).toBe(0);
    expect(reloadStep(0.999)).toBe(RELOAD_STEPS - 1);
    expect(reloadStep(0.5)).toBe(Math.floor(RELOAD_STEPS / 2));
  });

  it('a throw kicks the cursor and it eases back', () => {
    expect(throwPunch(0)).toBeCloseTo(1 + PUNCH);
    expect(throwPunch(PUNCH_MS / 2)).toBeGreaterThan(1);
    expect(throwPunch(PUNCH_MS)).toBe(1);
    expect(throwPunch(-5)).toBe(1);
    expect(threwBetween(1, 0.02)).toBe(true);
    expect(threwBetween(0.3, 0.32)).toBe(false);
  });
});
