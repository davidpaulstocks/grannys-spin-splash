import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { setReward } from '../../src/scenes/carnival/reward/rewardSwitch';
import { launcherLayout, hudRects, type HudView } from '../../src/scenes/carnival/hud/hudLayout';
import { barLayout } from '../../src/scenes/carnival/goalbar/goalbarLayout';
import {
  chestLook,
  hopsDue,
  moneyBarShown,
  onebarOn,
  slotLauncher,
  slotOf,
} from '../../src/scenes/carnival/goalbar/onebarRules';
import { ONEBAR_ON } from '../../src/scenes/carnival/goalbar/onebar.data';
import { CARNIVAL_LADDER } from '../../src/scenes/carnival/launchers/catalogRules';

const VIEWS: HudView[] = [
  { left: 0, right: 1280, top: 0, portrait: false },
  { left: -140, right: 1420, top: 0, portrait: false },
  { left: 0, right: 720, top: 0, portrait: true },
  { left: -150, right: 870, top: 0, portrait: true },
];

const apart = (
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;

describe('the one bar', () => {
  // The world as it is with the new win and wheel off (on: `oneGoal.test.ts`).
  beforeAll(() => setReward(false));
  afterAll(() => setReward(null));

  it('is on, and `?onebar=0` turns it off only in a test build', () => {
    expect(ONEBAR_ON).toBe(true);
    expect(onebarOn(true, '?onebar=0', true)).toBe(false);
    expect(onebarOn(true, '?onebar=0', false)).toBe(true);
    expect(onebarOn(false, '', true)).toBe(false);
  });

  it('draws no second (gold) bar when on', () => {
    expect(moneyBarShown(true)).toBe(false);
    expect(moneyBarShown(false)).toBe(true);
    for (const v of VIEWS) expect(launcherLayout(v).barW).toBe(0);
  });

  it.each(VIEWS)('puts the prize slot between the goal bar and the hearts in %o', (v) => {
    const slot = barLayout(v).slot;
    if (!slot) throw new Error('no slot');
    const bar = barLayout(v).box;
    const c = slot.chest;
    const chest = { x: c.x - c.w / 2, y: c.y - c.h / 2, w: c.w, h: c.h };
    const ring = {
      x: slot.ringX - slot.ringR,
      y: slot.ringY - slot.ringR,
      w: slot.ringR * 2,
      h: slot.ringR * 2,
    };
    for (const r of hudRects(v, 3, false)) {
      if (r.name === 'hearts' || r.name === 'pause') {
        expect(apart(chest, r.rect), r.name).toBe(true);
        expect(apart(ring, r.rect), r.name).toBe(true);
      }
    }
    expect(apart(chest, bar)).toBe(true);
    expect(launcherLayout(v).ringX).toBe(slot.ringX);
  });

  it('keeps the slot left of the hearts and on the same row', () => {
    const s = slotOf(1000, 50, false);
    expect(s.chest.x + s.chest.w / 2).toBeLessThan(1000);
    expect(s.ringY).toBeLessThan(50);
    expect(s.chest.y).toBeGreaterThan(50);
  });
});

describe('the prize in the slot', () => {
  const ladder = ['a', 'b', 'c', 'd'];
  it('is the next launcher not owned, whatever the padlocks have done', () => {
    expect(slotLauncher(['a'], ladder)).toBe('b');
    expect(slotLauncher(['a', 'b', 'd'], ladder)).toBe('c');
  });
  it('is nothing (a plain chest) at the last place when every launcher is owned', () => {
    expect(slotLauncher(ladder, ladder)).toBeNull();
    expect(slotLauncher(CARNIVAL_LADDER, CARNIVAL_LADDER)).toBeNull();
  });
  it('is the same on a replay of a freed place: nothing about owned launchers changes the slot', () => {
    const owned = ['a', 'b'];
    expect(slotLauncher(owned, ladder)).toBe(slotLauncher([...owned], ladder));
  });
  it('hops the chest once for each padlock that breaks and never for a fall back', () => {
    expect(hopsDue(0, 1)).toBe(1);
    expect(hopsDue(1, 3)).toBe(2);
    expect(hopsDue(3, 2)).toBe(0);
  });
  it('opens when handed over, glows when full, else is shut', () => {
    expect(chestLook(0.2, 500)).toBe('open');
    expect(chestLook(1, 0)).toBe('ready');
    expect(chestLook(0.5, 0)).toBe('shut');
  });
});
