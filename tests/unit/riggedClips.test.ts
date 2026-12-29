import { describe, expect, it } from 'vitest';

import { START, locomotion, rateFor, stepClip, type DriveIn } from '../../src/r3d/rigged/clipRules';
import { CLIPS } from '../../src/r3d/rigged/rigged.data';
import { chooseRigged } from '../../src/r3d/rigged/riggedCap';
import { riggedAsked } from '../../src/r3d/rigged/riggedFlag';

const calm: DriveIn = { flung: false, squash: 0, speed: 0, motion: 'ground', attacking: false };

describe('clip choice', () => {
  it('stands when still, walks when it moves, flaps when it flies', () => {
    expect(locomotion(calm)).toBe('idle');
    expect(locomotion({ ...calm, speed: 80 })).toBe('walk');
    expect(locomotion({ ...calm, motion: 'fly' })).toBe('fly');
    expect(locomotion({ ...calm, motion: 'fly', speed: 300 })).toBe('fly');
  });

  it('walks as fast as the ground it covers, within bounds', () => {
    expect(rateFor('walk', CLIPS.stridePx)).toBeCloseTo(1);
    expect(rateFor('walk', 1)).toBe(CLIPS.rateMin);
    expect(rateFor('walk', 1e6)).toBe(CLIPS.rateMax);
    expect(rateFor('fly', 500)).toBe(1);
  });

  it('starts one hit clip for one hit, and goes back to moving when it is over', () => {
    const hit = stepClip(START, { ...calm, squash: 1 }, 0.016);
    expect(hit.state.clip).toBe('hit');
    expect(hit.started).toBe(true);
    // Still squashed a moment later: the same clip, not a new start.
    const again = stepClip(hit.state, { ...calm, squash: 0.9 }, 0.016);
    expect(again.state.clip).toBe('hit');
    expect(again.started).toBe(false);
    // The clip has played out but the squash has not died down: no second hit.
    const after = stepClip({ ...again.state, ageS: CLIPS.hitS }, { ...calm, squash: 0.8 }, 0.016);
    expect(after.state.clip).toBe('idle');
    // It dies down, then a new hit counts.
    const rested = stepClip(after.state, { ...calm, squash: 0 }, 0.016);
    expect(stepClip(rested.state, { ...calm, squash: 1 }, 0.016).state.clip).toBe('hit');
  });

  it('plays the defeat while it is flung, and gets up after', () => {
    const d = stepClip(START, { ...calm, flung: true, squash: 1 }, 0.016);
    expect(d.state.clip).toBe('defeat');
    expect(stepClip(d.state, { ...calm, flung: true }, 0.016).started).toBe(false);
    expect(stepClip(d.state, { ...calm, speed: 90 }, 0.016).state.clip).toBe('walk');
  });

  it('throws when it winds up, and a hit cuts the throw short', () => {
    const t = stepClip(START, { ...calm, attacking: true }, 0.016);
    expect(t.state.clip).toBe('attack');
    expect(stepClip(t.state, { ...calm, squash: 1 }, 0.016).state.clip).toBe('hit');
    // The throw holds the body until it has played.
    expect(stepClip(t.state, calm, 0.016).state.clip).toBe('attack');
  });
});

describe('who wears a skinned body', () => {
  const c = (key: number, size: number) => ({ key, size });

  it('gives at most the cap, to the biggest', () => {
    const out = chooseRigged([c(1, 10), c(2, 90), c(3, 50), c(4, 70)], new Set(), 2);
    expect([...out].sort()).toEqual([2, 4]);
  });

  it('lets those who have one keep it, even when someone bigger comes', () => {
    const out = chooseRigged([c(1, 10), c(2, 90), c(3, 50)], new Set([1]), 2);
    expect(out.has(1)).toBe(true);
    expect(out.has(2)).toBe(true);
    expect(out.has(3)).toBe(false);
  });

  it('holds nobody over the cap and does nothing with nobody', () => {
    expect(chooseRigged([c(1, 1), c(2, 2), c(3, 3)], new Set([1, 2, 3]), 2).size).toBe(2);
    expect(chooseRigged([], new Set([1]), 3).size).toBe(0);
  });
});

describe('the switch', () => {
  it('is on unless the kill switch or the test link says otherwise', () => {
    expect(riggedAsked('', true, true)).toBe(true);
    expect(riggedAsked('?rigged=0', true, true)).toBe(false);
    expect(riggedAsked('?rigged=0', false, true)).toBe(true);
    expect(riggedAsked('', true, false)).toBe(false);
  });
});
