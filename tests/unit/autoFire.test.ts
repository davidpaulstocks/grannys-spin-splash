import { describe, expect, it } from 'vitest';

import {
  AUTO_CADENCE_BY_LAUNCHER,
  AUTO_CADENCE_MS,
  AUTO_PULL_MS,
  AUTO_PULL_PEAK,
  AUTO_REACH_PAD_PX,
  AUTO_VOLLEY_TAIL_MS,
  CLICK_MIN_GAP_MS,
  autoAllowed,
  autoCadenceMs,
  autoDue,
  autoPullShare,
  clickAllowed,
  cursorOnLock,
  type AutoGate,
} from '../../src/scenes/carnival/controls/autoFireRules';
import type { AimEntry } from '../../src/scenes/carnival/controls/aimRules';
import { HOLD_THROW_MS } from '../../src/scenes/carnival/controls/mouseRules';
import { RELOAD_MS } from '../../src/scenes/carnival/skill/skill.data';
import { ARCHETYPES } from '../../src/scenes/carnival/launchers/launcher.data';
import { resolveAutofireArm } from '../../src/systems/btFactors';

const OPEN: AutoGate = {
  on: true,
  mouse: true,
  moved: true,
  over: true,
  playing: true,
  held: false,
  coldOpen: false,
  hidden: false,
  dragging: false,
};

const creature = (x: number, y: number, r = 40, seen?: { x: number; y: number }): AimEntry => ({
  id: 3,
  t: { x, y, r, body: r * 0.9 },
  ...(seen ? { seen } : {}),
});

describe('auto-fire cadence', () => {
  it('is about 0.4 s for the plain bomb and its own rhythm for each launcher', () => {
    expect(AUTO_CADENCE_MS).toBe(400);
    for (const a of Object.values(ARCHETYPES)) {
      const ms = autoCadenceMs(a);
      expect(ms).toBeGreaterThanOrEqual(AUTO_CADENCE_BY_LAUNCHER[a.id]);
      // Never faster than a keen clicker (5 a second) and never slower than a held button's repeat by much.
      expect(ms).toBeGreaterThan(200);
      expect(ms).toBeLessThanOrEqual(700);
    }
    expect(autoCadenceMs(ARCHETYPES.lobber)).toBeGreaterThan(autoCadenceMs(ARCHETYPES.bomb));
    expect(autoCadenceMs(ARCHETYPES.piercer)).toBeLessThan(autoCadenceMs(ARCHETYPES.bomb));
  });

  it('lets a whole volley land before the next automatic one', () => {
    const big = { id: 'rapid' as const, burst: 6, burstGapMs: 95 };
    expect(autoCadenceMs(big)).toBe(5 * 95 + AUTO_VOLLEY_TAIL_MS);
    expect(autoCadenceMs({ id: 'bomb', burst: 1, burstGapMs: 0 })).toBe(AUTO_CADENCE_MS);
  });

  it('is due only once the beat has come round since the last throw, by hand or by itself', () => {
    expect(autoDue(1000, 700, 400)).toBe(false);
    expect(autoDue(1100, 700, 400)).toBe(true);
  });
});

describe('auto-fire gates', () => {
  it('throws only when nothing holds it back', () => {
    expect(autoAllowed(OPEN)).toBe(true);
  });

  it.each([
    ['the factor is off', { on: false }],
    ['the pointer is a finger', { mouse: false }],
    ['the mouse has not moved over the game yet', { moved: false }],
    ['the pointer is outside the canvas', { over: false }],
    ['the round is not being played (results, freed, win)', { playing: false }],
    ['a knock-out card or the gloat holds the game', { held: true }],
    ['the cold open holds the stage', { coldOpen: true }],
    ['the tab is hidden', { hidden: true }],
    ['a drag-back is under way', { dragging: true }],
  ])('never throws when %s', (_why, change) => {
    expect(autoAllowed({ ...OPEN, ...change })).toBe(false);
  });
});

describe('auto-fire needs the cursor on the locked thing', () => {
  it('never throws with nothing locked (empty space)', () => {
    expect(cursorOnLock({ x: 0, y: 0 }, null)).toBe(false);
  });

  it('throws at a creature under or just beside the cursor, not at the sky behind it', () => {
    const c = creature(500, 300, 40);
    expect(cursorOnLock({ x: 500, y: 300 }, c)).toBe(true);
    expect(cursorOnLock({ x: 500 + 40 + AUTO_REACH_PAD_PX - 1, y: 300 }, c)).toBe(true);
    expect(cursorOnLock({ x: 500, y: 300 - 40 - AUTO_REACH_PAD_PX - 30 }, c)).toBe(false);
  });

  it('counts the creature where it is seen as well as where it is led to', () => {
    const c = creature(600, 300, 30, { x: 520, y: 300 });
    expect(cursorOnLock({ x: 520, y: 300 }, c)).toBe(true);
  });

  it('takes the boss only on its weak point, not anywhere on its body', () => {
    const boss: AimEntry = { id: 9, t: { x: 640, y: 260, r: 160, body: 70, boss: true } };
    expect(cursorOnLock({ x: 650, y: 270 }, boss)).toBe(true);
    expect(cursorOnLock({ x: 640 + 120, y: 260 }, boss)).toBe(false);
  });
});

describe('a click with auto-fire', () => {
  it('throws at once but never within the minimum gap of the last throw', () => {
    expect(CLICK_MIN_GAP_MS).toBe(120);
    expect(clickAllowed(1000, 900)).toBe(false);
    expect(clickAllowed(1000, 880)).toBe(true);
    // Faster than the automatic beat: a click is how a keen player bursts.
    expect(CLICK_MIN_GAP_MS).toBeLessThan(AUTO_CADENCE_MS);
    // A held button throws once a reload (and never closer than HOLD_THROW_MS): the automatic beat is no slower.
    expect(AUTO_CADENCE_MS).toBeLessThan(Math.max(HOLD_THROW_MS, RELOAD_MS.bomb));
  });
});

describe('the automatic draw', () => {
  it('rests until the last moments before the throw, then pulls back to its peak', () => {
    expect(autoPullShare(1000, 1000, 400)).toBe(0);
    expect(autoPullShare(1000 + 400 - AUTO_PULL_MS, 1000, 400)).toBe(0);
    const mid = autoPullShare(1000 + 400 - AUTO_PULL_MS / 2, 1000, 400);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(AUTO_PULL_PEAK);
    expect(autoPullShare(1400, 1000, 400)).toBeCloseTo(AUTO_PULL_PEAK);
  });
});

describe('the autofire arm', () => {
  it('is off for everyone unless a test link turns it on (click and drag-back is the default)', () => {
    expect(resolveAutofireArm('', true)).toBe('off');
    expect(resolveAutofireArm('?verb=carnival', true)).toBe('off');
    expect(resolveAutofireArm('?verb=carnival&arm=autofire:on', true)).toBe('on');
    expect(resolveAutofireArm('?arm=autofire:on', false)).toBe('off');
  });
});
