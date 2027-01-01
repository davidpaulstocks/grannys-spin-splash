import { afterEach, describe, expect, it } from 'vitest';

import { LOCK_ROUND_SCALE, LOCK_THRESHOLDS } from '../../src/scenes/carnival/arc.data';
import { BARFULL } from '../../src/scenes/carnival/barfull/barfull.data';
import {
  MAX_FULL_TO_BOSS_MS,
  barIsFull,
  barfullOn,
  bossDue,
  fullMark,
  gateStep,
} from '../../src/scenes/carnival/barfull/barfullRules';
import { forceFastWorlds } from '../../src/scenes/carnival/fastworlds/fastWorlds';
import { setGoalProgress } from '../../src/scenes/carnival/goalbar/goalbarState';
import { segmentOf } from '../../src/scenes/carnival/goalbar/goalbarRules';
import { WaveDirector, type DirectorView } from '../../src/scenes/carnival/waveDirector';
import { BOSS_APPROACH } from '../../src/scenes/carnival/waves/waveThemes.data';

const VIEW: DirectorView = {
  alive: 4,
  instrumentsAlive: 0,
  instrumentsFree: 0,
  bossAlive: false,
  gold: 500,
};
const rng = (): number => 0.37;

afterEach(() => {
  setGoalProgress(0, 0);
  forceFastWorlds(null);
});

describe('the full bar', () => {
  it('is full exactly at the last padlock mark, in every round', () => {
    for (const round of [0, 1, 3]) {
      const mark = (LOCK_THRESHOLDS[2] ?? 0) * (1 + LOCK_ROUND_SCALE * round);
      expect(fullMark(round)).toBeCloseTo(mark);
      expect(barIsFull(mark - 0.01, round)).toBe(false);
      expect(barIsFull(mark, round)).toBe(true);
    }
  });
  it('agrees with the goal bar counter (goal / goal)', () => {
    const seg = segmentOf(fullMark(0), 0, 2);
    expect(seg.hits).toBe(seg.goal);
    expect(barIsFull(fullMark(0), 0)).toBe(true);
    const before = segmentOf(fullMark(0) - 2, 0, 2);
    expect(before.hits).toBeLessThan(before.goal);
  });
  it('can be switched off', () => {
    expect(barfullOn(true, '', true)).toBe(true);
    expect(barfullOn(true, '?barfull=0', true)).toBe(false);
    expect(barfullOn(true, '?barfull=0', false)).toBe(true);
    expect(barfullOn(false, '', true)).toBe(false);
  });
  it('lets the last ones finish only briefly, then goes quiet for the boss', () => {
    expect(gateStep(null, 9)).toBe('run');
    expect(gateStep(0, 3)).toBe('drain');
    expect(gateStep(100, 0)).toBe('calm');
    expect(gateStep(BARFULL.drainMs, 3)).toBe('calm');
  });
  it('keeps the whole gap from full to boss within six seconds', () => {
    expect(MAX_FULL_TO_BOSS_MS).toBeLessThanOrEqual(6000);
    expect(BARFULL.holdMs).toBeGreaterThanOrEqual(1500);
    expect(bossDue(true, BARFULL.holdMs - 1, 9999, BOSS_APPROACH)).toBe(false);
    expect(bossDue(true, BARFULL.holdMs, 0, BOSS_APPROACH)).toBe(true);
    expect(bossDue(false, 100, BOSS_APPROACH.calmMs, BOSS_APPROACH)).toBe(true);
  });
});

describe('the wave director with a full bar', () => {
  it('throws nothing new once the bar is full and sends the boss within the cap, stragglers or not', () => {
    for (const round of [0, 2]) {
      setGoalProgress(0, 0);
      const d = new WaveDirector(rng, 'garden');
      for (let t = 0; t < 1500; t += 50) d.update(50, { ...VIEW, alive: 0 });
      setGoalProgress(fullMark(round), round);
      let spawned = 0;
      let boss = -1;
      let calmAt = -1;
      for (let t = 0; t < 8000 && boss < 0; t += 50) {
        const out = d.update(50, VIEW); // stragglers never leave
        spawned += out.spawns.length;
        if (out.events?.includes('calm') && calmAt < 0) calmAt = t;
        if (out.startBoss) boss = t + 50;
      }
      expect(spawned).toBe(0);
      expect(calmAt).toBeGreaterThanOrEqual(0);
      expect(boss).toBeGreaterThan(0);
      expect(boss).toBeLessThanOrEqual(MAX_FULL_TO_BOSS_MS + 100);
      expect(d.phase).toBe('boss');
    }
  });
  it('skips the drain when the wall is already empty and still holds the calm beat', () => {
    const d = new WaveDirector(rng, 'garden');
    setGoalProgress(fullMark(0), 0);
    const first = d.update(50, { ...VIEW, alive: 0 });
    expect(first.events).toContain('calm');
    let t = 50;
    let boss = false;
    while (!boss && t < 6000) {
      boss = d.update(50, { ...VIEW, alive: 0 }).startBoss;
      t += 50;
    }
    expect(t).toBeGreaterThanOrEqual(BARFULL.holdMs);
    expect(t).toBeLessThanOrEqual(BARFULL.holdMs + 150);
  });
  it('reads as approaching while the last ones finish, so extras and rails hold off', () => {
    const d = new WaveDirector(rng, 'garden');
    d.update(50, VIEW);
    expect(d.approaching).toBe(false);
    setGoalProgress(fullMark(0), 0);
    d.update(50, VIEW);
    expect(d.approaching).toBe(true);
  });
  it('works for every place and does nothing while the bar is not full', () => {
    forceFastWorlds(false); // two crowds nobody has to hit are over inside the 4 s this waits
    for (const place of ['garden', 'kitchen', 'workshop', 'toyshop', 'mountains', 'unknown']) {
      const d = new WaveDirector(rng, place);
      setGoalProgress(fullMark(0) - 1, 0);
      let spawns = 0;
      for (let t = 0; t < 4000; t += 50)
        spawns += d.update(50, { ...VIEW, alive: 0 }).spawns.length;
      expect(spawns).toBeGreaterThan(0);
      expect(d.phase).toBe('waves');
      setGoalProgress(fullMark(0), 0);
      let boss = false;
      for (let t = 0; t < MAX_FULL_TO_BOSS_MS + 200 && !boss; t += 50)
        boss = d.update(50, VIEW).startBoss;
      expect(boss).toBe(true);
    }
  });
  it('a new lap starts with waves again', () => {
    const d = new WaveDirector(rng, 'garden');
    setGoalProgress(fullMark(0), 0);
    for (let t = 0; t < 4000; t += 50) d.update(50, { ...VIEW, alive: 0 });
    expect(d.phase).toBe('boss');
    d.bossDone();
    setGoalProgress(0, 1);
    d.nextRound();
    expect(d.phase).toBe('waves');
    let spawns = 0;
    for (let t = 0; t < 4000; t += 50) spawns += d.update(50, { ...VIEW, alive: 0 }).spawns.length;
    expect(spawns).toBeGreaterThan(0);
  });
});
