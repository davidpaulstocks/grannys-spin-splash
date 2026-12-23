import { describe, expect, it } from 'vitest';

import { maxLinksFor, reachOf } from '../../src/scenes/carnival/chain/chainRules';
import { ARCHETYPES } from '../../src/scenes/carnival/launchers/launcher.data';
import type { LauncherId } from '../../src/scenes/carnival/launchers/launcher.types';
import {
  FORMATION_BY_LAUNCHER,
  GROUP_QUOTA_SCALE,
  SOLO,
  USHER,
  formable,
  formationFor,
  groupSchedule,
  groupedQuota,
  onStageAlong,
  slotOffset,
} from '../../src/scenes/carnival/waves/formationRules';
import { WaveFlow } from '../../src/scenes/carnival/waves/WaveFlow';
import { longestGap, shapeSchedule } from '../../src/scenes/carnival/waves/waveShapes';

const IDS = Object.keys(ARCHETYPES) as LauncherId[];
const RIGHT = { x: 1, y: 0 };
const LEFT = { x: -1, y: 0 };
const UP = { x: 0, y: -1 };
const DOWN = { x: 0, y: 1 };

describe('formations: a group for every launcher', () => {
  it('has one for each of the eight launchers, upright and sideways', () => {
    expect(Object.keys(FORMATION_BY_LAUNCHER).sort()).toEqual([...IDS].sort());
    for (const id of IDS) {
      for (const portrait of [true, false]) {
        const f = formationFor(id, portrait);
        expect(f.size).toBeGreaterThanOrEqual(3);
        expect(f.spacing).toBeGreaterThan(0.8);
      }
    }
  });

  it('never brings more than one chain can pop in that view', () => {
    for (const id of IDS) {
      expect(formationFor(id, true).size).toBeLessThanOrEqual(maxLinksFor(true));
      expect(formationFor(id, false).size).toBeLessThanOrEqual(maxLinksFor(false));
      expect(formationFor(id, true).size).toBeLessThanOrEqual(formationFor(id, false).size + 1);
    }
  });

  it('suits the launcher: rows for bombs and fans, a line up the stage for a piercer, a crowd for a puddle or a lob', () => {
    expect(formationFor('bomb', false).shape).toBe('row');
    expect(formationFor('triple', false).shape).toBe('row');
    expect(formationFor('wide', false).shape).toBe('row');
    expect(formationFor('piercer', false).shape).toBe('column');
    expect(formationFor('puddle', false).shape).toBe('cluster');
    expect(formationFor('lobber', false).shape).toBe('cluster');
    // A fan of three wants a longer row than one bomb does.
    expect(formationFor('triple', false).size).toBeGreaterThan(formationFor('bomb', false).size);
  });

  it('leaves treats, thieves, blockers, giants, the band and anything tough or shielded out of a group', () => {
    expect(formable('plain', 1, 0)).toBe(true);
    expect(formable('baddie', 1, 0)).toBe(true);
    for (const kind of ['treat', 'thief', 'blocker', 'giant', 'singer'])
      expect(formable(kind, 1, 0)).toBe(false);
    expect(formable('plain', 2, 0)).toBe(false);
    expect(formable('plain', 1, 1)).toBe(false);
  });
});

describe('formations: where each member stands', () => {
  const SIZE = 100;
  /** The members' centres for a leader at the origin. */
  const places = (id: LauncherId, portrait: boolean, travel: { x: number; y: number }) => {
    const f = formationFor(id, portrait);
    return Array.from({ length: f.size }, (_, k) => {
      const o = slotOffset(f, k, travel);
      return { x: o.dx * SIZE, y: o.dy * SIZE };
    });
  };

  it('puts the leader at its own place', () => {
    for (const id of IDS)
      for (const travel of [RIGHT, LEFT, UP, DOWN])
        expect(slotOffset(formationFor(id, false), 0, travel)).toEqual({ dx: 0, dy: 0 });
  });

  it('a row is a line across the screen, a column a line up it, whichever way the creatures travel', () => {
    for (const travel of [RIGHT, LEFT, UP, DOWN]) {
      for (const p of places('bomb', false, travel)) expect(Math.abs(p.y)).toBe(0);
      for (const p of places('piercer', true, travel)) expect(Math.abs(p.x)).toBe(0);
    }
  });

  it('members crossing the stage follow behind the leader, never ahead of it', () => {
    for (const p of places('bomb', false, RIGHT)) expect(p.x).toBeLessThanOrEqual(0);
    for (const p of places('bomb', false, LEFT)) expect(p.x).toBeGreaterThanOrEqual(0);
    // Rising from below, a column trails below the leader; dropping from above, above it.
    for (const p of places('piercer', true, UP)) expect(p.y).toBeGreaterThanOrEqual(0);
    for (const p of places('piercer', true, DOWN)) expect(p.y).toBeLessThanOrEqual(0);
  });

  it('nobody stands on anybody else', () => {
    for (const id of IDS) {
      for (const portrait of [true, false]) {
        for (const travel of [RIGHT, UP]) {
          const ps = places(id, portrait, travel);
          for (let i = 0; i < ps.length; i++) {
            for (let j = i + 1; j < ps.length; j++) {
              const a = ps[i];
              const b = ps[j];
              if (!a || !b) continue;
              expect(Math.hypot(a.x - b.x, a.y - b.y), `${id} ${i} ${j}`).toBeGreaterThan(
                SIZE * 0.85,
              );
            }
          }
        }
      }
    }
  });

  it('every member is within a splash of another, so one hit can run through the whole group', () => {
    // A creature's hit circle is about 0.45 of its size; the splash reaches from the burst one's centre to a neighbour's edge.
    const R = SIZE * 0.45;
    for (const id of IDS) {
      for (const portrait of [true, false]) {
        const reach = reachOf(SIZE, portrait);
        for (const travel of [RIGHT, UP]) {
          const ps = places(id, portrait, travel);
          // Flood from the leader: who can be reached link by link?
          const seen = new Set([0]);
          const todo = [0];
          while (todo.length > 0) {
            const a = ps[todo.pop() ?? 0];
            if (!a) continue;
            ps.forEach((b, j) => {
              if (seen.has(j) || Math.hypot(a.x - b.x, a.y - b.y) - R > reach) return;
              seen.add(j);
              todo.push(j);
            });
          }
          expect(seen.size, `${id} ${portrait ? 'upright' : 'sideways'}`).toBe(ps.length);
        }
      }
    }
  });
});

describe('formations: the wave still throws as many, as long', () => {
  it('a group arrives together, when its first member was due', () => {
    expect(groupSchedule([0, 100, 200, 300, 400, 500, 600], 3)).toEqual([
      0, 0, 0, 300, 300, 300, 600,
    ]);
    expect(groupSchedule([0, 100, 200], 1)).toEqual([0, 100, 200]);
    expect(groupSchedule([], 4)).toEqual([]);
  });

  it('keeps the count, never throws later than before, and stays in order', () => {
    for (const shape of ['trickle', 'lineUp', 'burst', 'twoLane'] as const) {
      for (const group of [3, 4, 5, 6]) {
        const plain = shapeSchedule(shape, 14, 900, 0);
        const grouped = groupSchedule(plain, group);
        expect(grouped).toHaveLength(plain.length);
        grouped.forEach((t, i) => expect(t).toBeLessThanOrEqual(plain[i] ?? 0));
        for (let i = 1; i < grouped.length; i++)
          expect(grouped[i] ?? 0).toBeGreaterThanOrEqual(grouped[i - 1] ?? 0);
        expect(grouped[0]).toBe(0);
        // The wave ends no later than it did, and no sooner than its last group was due.
        expect(grouped[grouped.length - 1] ?? 0).toBeGreaterThan(
          (plain[plain.length - 1] ?? 0) / 2,
        );
      }
    }
    expect(longestGap(groupSchedule(shapeSchedule('trickle', 12, 900, 0), 4))).toBe(3600);
  });

  it('a wave flow hands a whole group over in one step', () => {
    const flow = new WaveFlow({
      quota: 8,
      gapMs: 900,
      shape: 'trickle',
      introHoldMs: 0,
      lastWave: false,
      openBurst: 0,
      group: 4,
    });
    const first = flow.step(16, 0, 10, 1);
    expect(first.due).toBe(4);
    // With the wall still full of that group, nothing more comes until the next group is due.
    let due = 0;
    for (let t = 16; t < 3000; t += 16) due += flow.step(16, 4, 10, 1).due;
    expect(due).toBe(0);
    for (let t = 3000; t < 4000; t += 16) due += flow.step(16, 4, 10, 1).due;
    expect(due).toBe(4);
  });

  it('a grouped wave throws more, in whole groups, so it is not over in two shots', () => {
    expect(groupedQuota(8, 1)).toBe(8);
    for (const group of [3, 4, 5, 6]) {
      for (const quota of [8, 10, 12, 14, 20]) {
        const q = groupedQuota(quota, group);
        expect(q % group).toBe(0);
        expect(q).toBeGreaterThanOrEqual(quota * GROUP_QUOTA_SCALE);
        expect(q).toBeLessThan(quota * GROUP_QUOTA_SCALE + group);
        // At least two groups in every wave.
        expect(q / group).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('a group is hurried in only until its last member is wholly on the stage', () => {
    expect(onStageAlong(-30, 50, 0, 1280)).toBe(false);
    expect(onStageAlong(49, 50, 0, 1280)).toBe(false);
    expect(onStageAlong(50, 50, 0, 1280)).toBe(true);
    expect(onStageAlong(1240, 50, 0, 1280)).toBe(false);
    // The longest row is on the stage within the usher's time: five creatures of 120 px, spaced 1.15.
    const rowPx = 4 * 1.15 * 120 + 120;
    expect(rowPx / USHER.pxPerS).toBeLessThan(USHER.maxS);
  });

  it('with Chain Splash off nobody is grouped', () => {
    expect(SOLO.size).toBe(1);
    expect(groupSchedule([0, 500, 1000], SOLO.size)).toEqual([0, 500, 1000]);
  });
});
