import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { setReward } from '../../src/scenes/carnival/reward/rewardSwitch';
import { CHAIN } from '../../src/scenes/carnival/chain/chain.data';
import { maxLinksFor, reachOf, soaked } from '../../src/scenes/carnival/chain/chainRules';
import { MAX_ALIVE_FIRST } from '../../src/scenes/carnival/carnival.data';
import { slotOffset } from '../../src/scenes/carnival/waves/formationRules';
import { swarmFlow } from '../../src/scenes/carnival/waves/openingSwarm';
import { paceSetup } from '../../src/scenes/carnival/waves/paceSetup';
import { SWARM, SWARM_ON } from '../../src/scenes/carnival/waves/swarm.data';
import { WaveFlow } from '../../src/scenes/carnival/waves/WaveFlow';

import { resetGardenLen } from '../../src/scenes/carnival/gardenlen/gardenLen';
// The Garden's length is dealt (quick or long) in a plain build: these tests describe the long Garden, so say so.
resetGardenLen('long');

const SIDE = { portrait: false, light: false };
const UP = { portrait: true, light: false };

/** The pops a splash on member `hit` of a fresh bunch sets off (every creature `size` px across, bursting a beat after the one before). */
function pops(count: number, size: number, portrait: boolean, hit: number): number {
  const spots = Array.from({ length: count }, (_, k) => {
    const o = slotOffset({ shape: 'cluster', size: count, spacing: SWARM.spacing }, k, {
      x: 1,
      y: 0,
    });
    return { id: k, x: o.dx * size, y: o.dy * size, r: size * 0.42 };
  });
  const burst = new Set([hit]);
  const queue = [hit];
  while (queue.length) {
    const s = spots[queue.shift() ?? 0];
    if (!s) break;
    for (const n of soaked(s.x, s.y, reachOf(size, portrait), spots)) {
      if (!burst.has(n.id) && burst.size < maxLinksFor(portrait)) {
        burst.add(n.id);
        queue.push(n.id);
      }
    }
  }
  return burst.size;
}

describe('the swarm', () => {
  // The world as it is with the new win and wheel off (on: `oneGoal.test.ts`).
  beforeAll(() => setReward(false));
  afterAll(() => setReward(null));

  it('is on, with reach 70 and one more link', () => {
    expect(SWARM_ON).toBe(true);
    expect(CHAIN.reachPx).toBe(70);
    expect(maxLinksFor(false)).toBe(CHAIN.maxLinks.landscape + 1);
    expect(maxLinksFor(true)).toBe(CHAIN.maxLinks.portrait + 1);
  });

  it('opens the Garden on a full wall: 15 sideways, 10 upright, in bunches of five', () => {
    const a = swarmFlow('garden', 1, 0, SIDE);
    const b = swarmFlow('garden', 1, 0, UP);
    expect(a?.openBurst).toBe(15);
    expect(b?.openBurst).toBe(10);
    expect(a?.group).toBe(5);
    expect((a?.quota ?? 0) % 5).toBe(0);
    expect(MAX_ALIVE_FIRST).toBeGreaterThanOrEqual(a?.openBurst ?? 99);
  });

  it('a slow phone gets at most two thirds of the extra creatures over the old three', () => {
    for (const portrait of [false, true]) {
      const full = swarmFlow('garden', 1, 0, { portrait, light: false })?.openBurst ?? 0;
      const light = swarmFlow('garden', 1, 0, { portrait, light: true })?.openBurst ?? 0;
      expect(light - 3).toBeLessThanOrEqual(Math.ceil(((full - 3) * 2) / 3));
      expect(light).toBeGreaterThanOrEqual(5);
    }
  });

  it('keeps a wall of at least 6 (5 upright) in the first three worlds, never in later ones', () => {
    for (const id of ['garden', 'kitchen', 'workshop']) {
      expect(swarmFlow(id, 1, 0, SIDE)?.minAlive).toBeGreaterThanOrEqual(6);
      expect(swarmFlow(id, 2, 0, UP)?.minAlive).toBeGreaterThanOrEqual(5);
    }
    expect(swarmFlow('toyshop', 1, 0, SIDE)).toBeNull();
    // The Garden's golden parade is its own set piece.
    expect(swarmFlow('garden', 3, 0, SIDE)).toBeNull();
    expect(paceSetup('toyshop', 1, 0).group).toBeUndefined();
  });

  it('a single splash on the middle of an opening bunch pops 5+ sideways and 4+ upright, whichever member is hit', () => {
    for (let hit = 0; hit < 5; hit++) {
      expect(pops(5, 130, false, hit)).toBeGreaterThanOrEqual(5);
      expect(pops(5, 117, true, hit)).toBeGreaterThanOrEqual(4);
    }
  });

  it('the flow throws the next bunch at once when the wall thins below the floor', () => {
    const mk = (minAlive?: number): WaveFlow =>
      new WaveFlow({
        quota: 10,
        gapMs: 950,
        shape: 'trickle',
        introHoldMs: 0,
        lastWave: false,
        openBurst: 0,
        group: 5,
        ...(minAlive ? { minAlive } : {}),
      });
    const thrownAfter = (f: WaveFlow): number => {
      let n = 0;
      for (let i = 0; i < 4; i++) n += f.step(16, 3, 20, 1).due;
      return n;
    };
    expect(thrownAfter(mk(6))).toBe(10);
    expect(thrownAfter(mk())).toBeLessThan(10);
  });

  it('a swarm flow throws whole bunches only: a bunch that does not fit waits', () => {
    const f = new WaveFlow({
      quota: 20,
      gapMs: 950,
      shape: 'lineUp',
      introHoldMs: 0,
      lastWave: false,
      openBurst: 15,
      group: 5,
      minAlive: 6,
    });
    // Room for 16 with 15 alive: the 16th would be a lone creature, so nothing is thrown past the opening bunches.
    const first = f.step(200, 0, 15, 1).due;
    expect(first).toBe(15);
    let more = 0;
    for (let i = 0; i < 60; i++) more += f.step(16, 15, 1, 1).due;
    expect(more).toBe(0);
    expect(f.step(16, 5, 11, 1).due).toBe(5);
  });
});
