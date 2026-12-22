import { describe, expect, it } from 'vitest';

import { SEAM } from '../../src/scenes/carnival/seam/seam.data';
import {
  newSeam,
  perchSpot,
  seamBusy,
  stepSeam,
  type SeamInput,
  type SeamMachine,
} from '../../src/scenes/carnival/seam/seamRules';
import {
  markSeamUsed,
  resetSeamSession,
  seamUsed,
} from '../../src/scenes/carnival/seam/seamSession';

const frame = (o: Partial<SeamInput> = {}): SeamInput => ({
  dtMs: 100,
  round: 0,
  mode: 'play',
  bursting: false,
  finished: false,
  shot: false,
  hit: false,
  ...o,
});

function run(m: SeamMachine, ms: number, o: Partial<SeamInput> = {}) {
  const events: string[] = [];
  for (let t = 0; t < ms; t += 100) events.push(...stepSeam(m, frame(o), false));
  return events;
}

describe('the seam thief never steals during the freeing itself', () => {
  it('stays quiet through the whole burst and only moves once the climax has finished', () => {
    const m = newSeam();
    expect(stepSeam(m, frame({ bursting: true }), false)).toEqual(['start']);
    expect(run(m, 4000, { bursting: true })).toEqual([]);
    expect(seamBusy(m)).toBe(false);
    expect(stepSeam(m, frame({ bursting: true, finished: true }), false)).toEqual(['prize']);
    expect(seamBusy(m)).toBe(true);
  });
  it('holds the round open until he has run off, then lets it end', () => {
    const m = newSeam();
    stepSeam(m, frame({ bursting: true }), false);
    stepSeam(m, frame({ finished: true }), false);
    const ev = run(m, SEAM.prizeShowMs + SEAM.runMs + 300, { finished: true });
    expect(ev).toEqual(['snatch', 'grab', 'gone']);
    expect(seamBusy(m)).toBe(false);
  });
});

describe('he never steals twice in a session', () => {
  it('does not start when the session has used him', () => {
    const m = newSeam();
    expect(stepSeam(m, frame({ bursting: true, finished: true }), true)).toEqual([]);
    expect(m.phase).toBe('idle');
  });
  it('the session flag survives and resets for tests', () => {
    resetSeamSession();
    expect(seamUsed()).toBe(false);
    markSeamUsed();
    expect(seamUsed()).toBe(true);
    resetSeamSession();
  });
});

function toAway(): SeamMachine {
  const m = newSeam();
  stepSeam(m, frame({ bursting: true }), false);
  stepSeam(m, frame({ finished: true }), false);
  run(m, SEAM.prizeShowMs + SEAM.runMs + 200, { finished: true });
  return m;
}

describe('world two: the crossing completes on the first shot and he is dealt with in 15 s', () => {
  it('completes on the first shot of the next round, only once', () => {
    const m = toAway();
    expect(stepSeam(m, frame({ round: 0, shot: true }), true)).toEqual([]);
    expect(stepSeam(m, frame({ round: 1, shot: true }), true)).toEqual(['complete']);
    expect(stepSeam(m, frame({ round: 1, shot: true }), true)).toEqual([]);
  });
  it('perches after a beat of play, not on the results screen', () => {
    const m = toAway();
    expect(run(m, 5000, { round: 1, mode: 'results' })).toEqual([]);
    expect(run(m, SEAM.perchDelayMs + 200, { round: 1 })).toContain('perch');
  });
  it('the first hit on him returns the prize', () => {
    const m = toAway();
    run(m, SEAM.perchDelayMs + 200, { round: 1 });
    expect(stepSeam(m, frame({ round: 1, hit: true }), true)).toEqual(['recovered-shot']);
    expect(m.phase).toBe('done');
  });
  it('gives the prize back by himself within 15 seconds of perching', () => {
    const m = toAway();
    run(m, SEAM.perchDelayMs + 200, { round: 1 });
    const ev = run(m, SEAM.recoverWithinMs + 200, { round: 1 });
    expect(ev).toContain('recovered-timeout');
    expect(m.phase).toBe('done');
  });
  it('completes even when the player fires before he perches', () => {
    const m = toAway();
    expect(stepSeam(m, frame({ round: 1, shot: true }), true)).toEqual(['complete']);
  });
});

describe('where he perches', () => {
  const box = { left: 0, right: 1280, top: 70, bottom: 570 };
  it('takes the first spot that clears every zone', () => {
    const open = perchSpot(box, []);
    expect(open.x).toBe(1280 - 120);
    const blocked = perchSpot(box, [{ x: open.x, y: open.y, r: 200 }]);
    expect(Math.hypot(blocked.x - open.x, blocked.y - open.y)).toBeGreaterThan(100);
  });
  it('never returns nothing', () => {
    const all = [{ x: 640, y: 320, r: 5000 }];
    expect(perchSpot(box, all)).toBeTruthy();
  });
});
