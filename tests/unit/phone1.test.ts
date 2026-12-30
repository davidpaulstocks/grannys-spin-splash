import { describe, expect, it } from 'vitest';

import { cueDue, nearestOnScreen, ringPulse } from '../../src/phone1/idleCueRules';
import { FlatCrawl } from '../../src/phone1/flatRules';
import { creatureLiftMul, exposureMul, fogMul, ringMul } from '../../src/phone1/gardenLift';
import { burstHold, rescueMs } from '../../src/phone1/handover';
import { capFor } from '../../src/phone1/phoneScale';
import { waitFor } from '../../src/phone1/phoneWait';
import {
  FLAT_WATCH,
  HANDOVER,
  IDLE_CUE,
  PHONE_PENDING_GIVE_UP_MS,
} from '../../src/phone1/phone1.data';
import { stageGateOpen } from '../../src/phone1/stageGate';
import { giveUp, holdsBack } from '../../src/r3d/creatures/holdRules';
import { PENDING_GIVE_UP_MS } from '../../src/r3d/creatures/creatures.data';
import { TierWatch } from '../../src/r3d/quality/tierRules';

describe('phone1 render scale', () => {
  it('only a device below the full tier drops to 1', () => {
    expect(capFor('full', 1.25, true)).toBe(1.25);
    expect(capFor('mid', 1.25, true)).toBe(1);
    expect(capFor('flat', 1.25, true)).toBe(1);
    expect(capFor('mid', 1.25, false)).toBe(1.25);
    expect(capFor('reduced', 0.9, true)).toBe(0.9);
  });
});

describe('phone1 waits', () => {
  it('a weak handheld waits less; everything else as before', () => {
    expect(waitFor(7000, 1800, true, 'mid', true)).toBe(1800);
    expect(waitFor(7000, 1800, true, 'full', true)).toBe(7000);
    expect(waitFor(7000, 1800, false, 'mid', true)).toBe(7000);
    expect(waitFor(7000, 1800, true, 'mid', false)).toBe(7000);
  });
  it('creatures are held for a shorter time on a handheld', () => {
    expect(giveUp(true, true)).toBe(PHONE_PENDING_GIVE_UP_MS);
    expect(giveUp(false, true)).toBe(PENDING_GIVE_UP_MS);
    expect(giveUp(true, false)).toBe(PENDING_GIVE_UP_MS);
    expect(holdsBack(true, true, 1000, true, 900)).toBe(false);
    expect(holdsBack(true, true, 500, true, 900)).toBe(true);
  });
});

describe('phone1 stage gate', () => {
  it('holds the painted garden until the HUD has drawn and the stage has', () => {
    expect(stageGateOpen(0, 0, true, true)).toBe(false);
    expect(stageGateOpen(5, 100, true, true)).toBe(false);
    expect(stageGateOpen(2, 100, false, true)).toBe(false);
    expect(stageGateOpen(3, 100, false, true)).toBe(true);
    expect(stageGateOpen(5, 100, false, true, false)).toBe(false);
    expect(stageGateOpen(0, 99999, true, true, false)).toBe(false);
    expect(stageGateOpen(0, 99999, true, true, true)).toBe(true);
    expect(stageGateOpen(0, 0, true, false)).toBe(true);
  });
});

describe('phone1 crawl watch', () => {
  const run = (fps: number, ms: number, held = false): boolean => {
    const w = new FlatCrawl();
    let hit = false;
    for (let t = 0; t < ms; t += 1000 / fps) hit = w.frame(1000 / fps, held) || hit;
    return hit;
  };
  it('drops after two crawling windows past the grace', () => {
    const need = FLAT_WATCH.graceMs + FLAT_WATCH.windowMs * (FLAT_WATCH.windows + 1);
    expect(run(3, need)).toBe(true);
    expect(run(3, FLAT_WATCH.graceMs + 1000)).toBe(false);
    expect(run(20, 30000)).toBe(false);
    expect(run(3, 30000, true)).toBe(false);
  });
});

describe('phone1 tier watch', () => {
  it('goes off after one hopeless window at the lowest tier', () => {
    const w = new TierWatch();
    let v = 'stay';
    for (let t = 0; t < 4000 && v !== 'off'; t += 300) v = w.frame(300, 'reduced');
    expect(v).toBe('off');
  });
});

describe('phone1 idle cue', () => {
  it('is due sooner before the first throw', () => {
    expect(cueDue(IDLE_CUE.firstMs, 0)).toBe(true);
    expect(cueDue(IDLE_CUE.firstMs, 1)).toBe(false);
    expect(cueDue(IDLE_CUE.afterMs, 3)).toBe(true);
  });
  it('points at the nearest creature that is on screen', () => {
    const box = { left: 0, right: 400, top: 0, bottom: 800 };
    const spots = [
      { id: 1, x: -50, y: 400 },
      { id: 2, x: 300, y: 100 },
      { id: 3, x: 200, y: 500 },
    ];
    expect(nearestOnScreen(spots, { x: 200, y: 700 }, box)?.id).toBe(3);
    expect(nearestOnScreen([spots[0] as (typeof spots)[0]], { x: 0, y: 0 }, box)).toBeNull();
    expect(ringPulse(0)).toBeCloseTo(1, 5);
  });
});

describe('phone1 garden lift and hand-over', () => {
  it('lifts only the Garden, and only when on', () => {
    expect(exposureMul('garden', true)).toBeGreaterThan(1);
    expect(exposureMul('kitchen', true)).toBe(1);
    expect(exposureMul('garden', false)).toBe(1);
    expect(fogMul('garden', true)).toBeLessThan(1);
    expect(fogMul('garden', false)).toBe(1);
    expect(creatureLiftMul('garden', true)).toBeGreaterThan(1);
    expect(ringMul(true)).toBeGreaterThan(1);
    expect(ringMul(false)).toBe(1);
  });
  it('shortens the holds and never lengthens them', () => {
    expect(rescueMs(2600, true)).toBe(HANDOVER.rescueMs);
    expect(rescueMs(2600, false)).toBe(2600);
    expect(rescueMs(1000, true)).toBe(1000);
    expect(burstHold(900, true)).toBe(HANDOVER.burstHoldMs);
    expect(burstHold(900, false)).toBe(900);
  });
});
