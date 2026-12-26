import { describe, expect, it } from 'vitest';

import { BOSS_EARNED_ON, EARNED } from '../../src/scenes/carnival/earned/earned.data';
import {
  bossMayCome,
  earnedOn,
  lastOnesShown,
  lastWaveClear,
  rollGapMs,
  steerBack,
  valveDue,
  valveOpen,
} from '../../src/scenes/carnival/earned/earnedRules';
import {
  ENCORE_CLEAR_ON,
  FRIEND,
  READY_MS,
} from '../../src/scenes/carnival/encore/clear/encoreClear.data';
import { dealFriends, segmentAt, showMs } from '../../src/scenes/carnival/encore/clear/friendRules';
import { WaveDirector, type DirectorView } from '../../src/scenes/carnival/waveDirector';
import { WaveFlow } from '../../src/scenes/carnival/waves/WaveFlow';
import type { Motion } from '../../src/scenes/carnival/behaviours';

const BOUNDS = { left: 0, right: 1280, top: 0, bottom: 600 };

function motion(over: Partial<Motion> = {}): Motion {
  return {
    x: 600,
    y: 300,
    vx: 200,
    vy: 0,
    age: 5,
    dir: 1,
    phase: 0,
    cx: 600,
    cy: 300,
    amp: 0,
    life: 6,
    leaving: false,
    entered: true,
    ...over,
  };
}

describe('the kill switches', () => {
  it('both are on and the earned rule follows its switch', () => {
    expect(BOSS_EARNED_ON).toBe(true);
    expect(ENCORE_CLEAR_ON).toBe(true);
    expect(earnedOn(true, false)).toBe(false);
    expect(earnedOn(false, true)).toBe(false);
    expect(earnedOn(true, true)).toBe(true);
  });
});

describe('the final wave clear rule', () => {
  it('is over only when everything is out and nothing is left', () => {
    const v = { out: true, alive: 0, sinceMs: 1000, settleMs: 450 };
    expect(lastWaveClear(v)).toBe(true);
    expect(lastWaveClear({ ...v, alive: 1 })).toBe(false);
    expect(lastWaveClear({ ...v, out: false })).toBe(false);
    expect(lastWaveClear({ ...v, sinceMs: 100 })).toBe(false);
  });

  it('a last wave with creatures left never clears, not even past its clock', () => {
    const flow = new WaveFlow({
      quota: 4,
      gapMs: 200,
      shape: 'trickle',
      introHoldMs: 0,
      lastWave: true,
      openBurst: 4,
      timeoutMs: 3000,
    });
    let thrown = 0;
    for (let ms = 0; ms < 60_000; ms += 50) {
      const step = flow.step(50, 2, 10, 1);
      thrown += step.due;
      expect(step.events).not.toContain('clear');
    }
    expect(flow.allOut).toBe(true);
    expect(flow.lastOnes).toBe(true);
    expect(thrown).toBeLessThanOrEqual(4);
    // The player pops the last two: the wave clears.
    let cleared = false;
    for (let ms = 0; ms < 2000; ms += 50)
      if (flow.step(50, 0, 10, 1).events.includes('clear')) cleared = true;
    expect(cleared).toBe(true);
  });

  it('a wave that is not the last still ends on its clock', () => {
    const flow = new WaveFlow({
      quota: 4,
      gapMs: 200,
      shape: 'trickle',
      introHoldMs: 0,
      lastWave: false,
      openBurst: 4,
      timeoutMs: 3000,
    });
    let cleared = false;
    for (let ms = 0; ms < 6000; ms += 50)
      if (flow.step(50, 2, 10, 1).events.includes('clear')) cleared = true;
    expect(cleared).toBe(true);
  });
});

describe('never a boss with live creatures', () => {
  it('the director sends no boss while anything is alive, and sends it once the field is empty', () => {
    window.history.replaceState({}, '', '/?verb=carnival');
    const d = new WaveDirector(() => 0.4, 'garden');
    let alive = 0;
    let boss = false;
    let maxAliveAtBoss = -1;
    let lastOnesMs = 0;
    for (let ms = 0; ms < 400_000 && !boss; ms += 20) {
      const view: DirectorView = {
        alive,
        instrumentsAlive: 3,
        instrumentsFree: 3,
        bossAlive: false,
        gold: 0,
      };
      const out = d.update(20, view);
      alive += out.spawns.filter((id) => !id.startsWith('singer_')).length;
      if (out.startBoss) {
        boss = true;
        maxAliveAtBoss = alive;
      }
      // Elsewhere the player pops at once; in the last wave two are kept on the field for 30 s after the last throw.
      const flow = (d as unknown as { _flow: WaveFlow })._flow;
      if (d.phase !== 'waves' || !flow.setup.lastWave) alive = 0;
      else if (!flow.allOut) alive = Math.min(alive, 2);
      else {
        lastOnesMs += 20;
        if (lastOnesMs < 30_000) {
          alive = 2;
          expect(out.startBoss).toBe(false);
        } else alive = 0;
      }
    }
    expect(boss).toBe(true);
    expect(maxAliveAtBoss).toBe(0);
    expect(bossMayCome(0)).toBe(true);
    expect(bossMayCome(1)).toBe(false);
  });
});

describe('LAST ONES and the safety valve', () => {
  it('shows with three or fewer left, none special, everything out', () => {
    expect(lastOnesShown(true, EARNED.lastOnesAt, 0)).toBe(true);
    expect(lastOnesShown(true, EARNED.lastOnesAt + 1, 0)).toBe(false);
    expect(lastOnesShown(true, 2, 1)).toBe(false);
    expect(lastOnesShown(false, 2, 0)).toBe(false);
    expect(lastOnesShown(true, 0, 0)).toBe(false);
  });

  it('the roll tightens as fewer are left', () => {
    expect(rollGapMs(3)).toBe(EARNED.rollSlowMs);
    expect(rollGapMs(1)).toBe(EARNED.rollFastMs);
    expect(rollGapMs(2)).toBeLessThan(rollGapMs(3));
  });

  it('opens 18 s after the last throw and pops one every quarter second', () => {
    expect(EARNED.valveMs).toBe(18_000);
    expect(valveOpen(17_999, 3)).toBe(false);
    expect(valveOpen(18_000, 3)).toBe(true);
    expect(valveOpen(30_000, 0)).toBe(false);
    expect(valveDue(0, 0)).toBe(1);
    expect(valveDue(100, 1)).toBe(0);
    expect(valveDue(EARNED.valveGapMs, 1)).toBe(1);
    expect(valveDue(EARNED.valveGapMs * 3, 1)).toBe(3);
  });
});

describe('lingering creatures', () => {
  it('never run out of life, come back if leaving, and turn round at an edge', () => {
    const leaving = motion({ leaving: true, x: 1200, vx: 900 });
    expect(steerBack(leaving, BOUNDS, 100)).toBe(true);
    expect(leaving.leaving).toBe(false);
    expect(leaving.vx).toBeLessThan(0);
    expect(leaving.life).toBe(Infinity);
    const edge = motion({ x: 30, vx: -200 });
    steerBack(edge, BOUNDS, 100);
    expect(edge.vx).toBeGreaterThan(0);
    const top = motion({ y: 20, vy: -100 });
    steerBack(top, BOUNDS, 100);
    expect(top.vy).toBeGreaterThan(0);
    const old = motion({ age: 41 });
    steerBack(old, BOUNDS, 100);
    expect(old.age).toBeLessThan(EARNED.ageCapS);
  });
});

describe('the Encore made clear', () => {
  it('waits a READY beat of 1 to 2 s and the whole show stays under 2.5 s', () => {
    expect(READY_MS).toBeGreaterThanOrEqual(1000);
    expect(READY_MS).toBeLessThanOrEqual(2000);
    expect(showMs(3, FRIEND.maxEach)).toBeLessThanOrEqual(FRIEND.maxMs);
    expect(showMs(3, FRIEND.maxEach)).toBeLessThanOrEqual(2500);
  });

  it('each friend pops out, dashes, bonks and goes home, and is done after the show', () => {
    expect(segmentAt(0, 1, 2).kind).toBe('wait');
    expect(segmentAt(FRIEND.staggerMs + 10, 1, 2).kind).toBe('out');
    expect(segmentAt(FRIEND.outMs + 10, 0, 2)).toMatchObject({ kind: 'dash', k: 0 });
    expect(segmentAt(FRIEND.outMs + FRIEND.dashMs + 10, 0, 2)).toMatchObject({
      kind: 'bonk',
      k: 0,
    });
    expect(segmentAt(showMs(3, 2) + 1, 2, 2).kind).toBe('done');
  });

  it('deals each creature once, nearest first, at most two each and six in all', () => {
    const targets = Array.from({ length: 9 }, (_, i) => ({ id: i, x: i * 100, y: 200 }));
    const dealt = dealFriends(targets, [
      { x: 0, y: 200 },
      { x: 800, y: 200 },
      { x: 400, y: 200 },
    ]);
    const all = dealt.flat();
    expect(all.length).toBe(6);
    expect(new Set(all).size).toBe(6);
    for (const d of dealt) expect(d.length).toBeLessThanOrEqual(2);
    expect(dealt[0]?.[0]).toBe(0);
    expect(dealt[1]?.[0]).toBe(8);
  });
});
