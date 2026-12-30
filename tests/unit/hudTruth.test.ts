import { describe, expect, it } from 'vitest';

import { AudioBus } from '../../src/audio/AudioBus';
import {
  LEAN_GOLD,
  LEVEL_RING,
  MISS_TAKES,
} from '../../src/scenes/carnival/hudtruth/hudtruth.data';
import {
  chainAfterMiss,
  easeGold,
  goldText,
  ringStep,
} from '../../src/scenes/carnival/hudtruth/hudtruthRules';
import { featureOn } from '../../src/systems/featureSwitch';

describe('HUD truth: the counting number', () => {
  it('counts up toward the gold and lands on it', () => {
    let shown = 0;
    let last = 0;
    for (let i = 0; i < 600 && shown !== 1659; i++) {
      shown = easeGold(shown, 1659, 16);
      expect(shown).toBeGreaterThanOrEqual(last);
      expect(shown).toBeLessThanOrEqual(1659);
      last = shown;
    }
    expect(shown).toBe(1659);
  });
  it('is quick for a big gap and never slower than the floor for a small one', () => {
    expect(easeGold(0, 10000, 100)).toBeGreaterThan(easeGold(0, 100, 100));
    expect(easeGold(0, 1, 100)).toBeGreaterThanOrEqual(
      Math.min(1, (LEAN_GOLD.minPerS * 100) / 1000),
    );
  });
  it('comes down when coins are spent, and stays put when level', () => {
    expect(easeGold(500, 200, 100)).toBeLessThan(500);
    expect(easeGold(500, 500, 100)).toBe(500);
  });
  it('writes thousands with separators', () => {
    expect(goldText(1659.4)).toBe('1,659');
    expect(goldText(0)).toBe('0');
  });
});

describe('HUD truth: the level ring', () => {
  it('draws 0 empty and the last step full, clamping nonsense', () => {
    expect(ringStep(0)).toBe(0);
    expect(ringStep(1)).toBe(LEVEL_RING.steps);
    expect(ringStep(2)).toBe(LEVEL_RING.steps);
    expect(ringStep(-1)).toBe(0);
    expect(ringStep(Number.NaN)).toBe(0);
    expect(ringStep(0.5)).toBe(LEVEL_RING.steps / 2);
  });
});

describe('HUD truth: a miss takes one off the chain', () => {
  it('takes one and never goes below zero', () => {
    expect(MISS_TAKES).toBe(1);
    expect(chainAfterMiss(7, true)).toBe(6);
    expect(chainAfterMiss(1, true)).toBe(0);
    expect(chainAfterMiss(0, true)).toBe(0);
  });
  it('clears the chain as before when switched off', () => {
    expect(chainAfterMiss(7, false)).toBe(0);
  });
});

describe('HUD truth: the switches', () => {
  it('turn off by their link in a test build only', () => {
    expect(featureOn('leangold', true, '?leangold=0', true)).toBe(false);
    expect(featureOn('leangold', true, '?leangold=0', false)).toBe(true);
    expect(featureOn('leangold', false, '', true)).toBe(false);
    expect(featureOn('levelring', true, '?x=1', true)).toBe(true);
  });
});

describe('HUD truth: the player mute', () => {
  it("survives an ad's unmute and ends when the player turns it off", () => {
    const bus = new AudioBus();
    expect(bus.playerMuted).toBe(false);
    bus.setPlayerMute(true);
    bus.mute(); // an ad starts
    bus.unmute(); // an ad ends
    expect(bus.playerMuted).toBe(true);
    expect(bus.ready).toBe(false);
    bus.setPlayerMute(false);
    expect(bus.playerMuted).toBe(false);
  });
});
