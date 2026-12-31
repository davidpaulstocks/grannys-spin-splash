/** The calm Garden's promises (docs/GARDEN_CALM_2026-12-29.md): how long a bomb flies, how many creatures are out, how far apart the big things are. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { BUSY, CALM_FLIGHT, CALM_WAVES } from '../../src/scenes/carnival/calm/calm.data';
import {
  calmFlow,
  calmFor,
  calmRoom,
  calmSpeed,
  fewer,
  forceCalm,
  pick,
} from '../../src/scenes/carnival/calm/calmRules';
import { BOLT_SPEED } from '../../src/scenes/carnival/carnival.data';
import { forceQuickPace } from '../../src/scenes/carnival/fastfirst/fastFirst';
import { flightSeconds } from '../../src/scenes/carnival/depthfire/depthFireRules';
import { chaseFor, chaseStep, type Chase } from '../../src/scenes/carnival/depthfire/calmFlight';
import { PACK_WHEN } from '../../src/scenes/carnival/charge/chargeLesson.data';
import { packHasRoom } from '../../src/scenes/carnival/charge/lessonRules';
import { rungFor } from '../../src/scenes/carnival/idle/idleRules';
import type { Hittable } from '../../src/scenes/carnival/controls/fire.types';
import {
  BusyBudget,
  bigStarted,
  busyNow,
  freshBudget,
  lockIsSoon,
  mayStart,
} from '../../src/scenes/carnival/moments/busyBudget';
import { keepRoom, noteRoom, roomNow } from '../../src/scenes/carnival/waves/crowdRules';
import { isParadeWave } from '../../src/scenes/carnival/waves/paceSetup';
import { paceFor } from '../../src/scenes/carnival/waves/placePace';

beforeEach(() => {
  forceCalm(true);
  forceQuickPace(false);
});
afterEach(() => {
  forceCalm(null);
  forceQuickPace(null);
});

describe('the calm flag', () => {
  it('is the Garden alone, and off everywhere when forced off', () => {
    forceCalm(null);
    expect(calmFor('garden')).toBe(true);
    expect(calmFor('kitchen')).toBe(false);
    forceCalm(false);
    expect(pick(1, 2)).toBe(1);
    expect(fewer(10, 0.5)).toBe(10);
  });
});

describe('a bomb in the air', () => {
  const at = (band: 'lob' | 'throw' | 'zinger', u: number) => flightSeconds(band, u, false, false);

  it('is seen for about a second on an ordinary throw, longer the deeper it goes, and a lob longest', () => {
    for (const u of [0.55, 0.75, 1]) {
      expect(at('throw', u)).toBeGreaterThanOrEqual(0.85);
      expect(at('throw', u)).toBeLessThanOrEqual(1.4);
      expect(at('lob', u)).toBeGreaterThan(at('throw', u));
    }
    for (const band of ['lob', 'throw', 'zinger'] as const)
      expect(at(band, 1)).toBeGreaterThan(at(band, 0.2));
  });

  it('is quicker on the first throws ever and at the villain, and always slower than it was', () => {
    expect(flightSeconds('lob', 1, true, false)).toBeLessThanOrEqual(CALM_FLIGHT.capS.first);
    expect(flightSeconds('lob', 1, false, true)).toBeLessThanOrEqual(CALM_FLIGHT.capS.boss);
    const calm = at('throw', 0.8);
    forceCalm(false);
    expect(calm).toBeGreaterThan(at('throw', 0.8) * 1.4);
  });
});

describe('a bomb that follows what it was aimed at', () => {
  const thing = (id: number, x: number, y: number) =>
    ({ id, x, y, r: 40, kind: 'target' }) as unknown as Hittable;

  /** Flies one at `h`, which moves `vx` px a second; returns how near it came down and whether it could touch early. */
  function fly(vx: number) {
    let h = thing(1, 600, 200);
    const from = { x: 640, y: 700 };
    const way = Math.hypot(h.x - from.x, h.y - from.y);
    const secs = 1.1;
    const speed = way / secs / BOLT_SPEED;
    const b = {
      ...from,
      angle: Math.atan2(h.y - from.y, h.x - from.x),
      left: way + 70,
      speed,
      size: 1,
      high: false,
    };
    const f = { meet: way };
    const foresee = (o: { x: number; y: number }, s: number) => ({ x: o.x + vx * s, y: o.y });
    const id = chaseFor(h, secs, [h], foresee as never);
    expect(id).toBe(1);
    const c: Chase = { id, flown: 0, first: way, speed };
    let early = 0;
    let near = Infinity;
    const dt = 1 / 60;
    for (let i = 0; i < 200 && b.left > 0; i++) {
      h = thing(1, h.x + vx * dt, h.y);
      chaseStep(b as never, f, c, [h], dt, foresee as never);
      const step = BOLT_SPEED * speed * dt;
      b.x += Math.cos(b.angle) * step;
      b.y += Math.sin(b.angle) * step;
      b.left -= step;
      const gap = Math.hypot(b.x - h.x, b.y - h.y);
      if (!b.high) near = Math.min(near, gap);
      if (!b.high && c.flown < way * 0.6) early++;
    }
    return { near, early };
  }

  it('meets one that stands and one that walks, and touches nothing on the way up', () => {
    for (const vx of [0, 60, -60, 110]) {
      const { near, early } = fly(vx);
      expect(early).toBe(0);
      expect(near).toBeLessThan(40 + 26);
    }
  });

  it('follows nothing when it was aimed at nothing', () => {
    expect(chaseFor({ x: 100, y: 100 }, 1, [thing(1, 600, 200)], (h) => h)).toBeNull();
  });
});

describe('how much is out at once', () => {
  it('three to five sideways, two to four upright, never more', () => {
    expect(calmRoom(0, false)).toBe(CALM_WAVES.most.landscape);
    expect(CALM_WAVES.most.landscape).toBeLessThanOrEqual(5);
    expect(CALM_WAVES.most.portrait).toBeLessThanOrEqual(4);
    expect(calmRoom(9, true)).toBe(0);
    expect(CALM_WAVES.bossMost).toBeLessThanOrEqual(2);
    expect(CALM_WAVES.pack.cols * CALM_WAVES.pack.rows).toBeLessThanOrEqual(4);
  });

  it('one or two at a time, over a second apart, slower than they were', () => {
    for (const tall of [true, false])
      for (let w = 1; w <= 5; w++) {
        const f = calmFlow(w, w === 3, tall);
        expect(f.group).toBeLessThanOrEqual(2);
        expect(f.gapMs).toBeGreaterThanOrEqual(1200);
        expect(f.gapMs).toBeLessThanOrEqual(2000);
        expect(calmSpeed(w)).toBeLessThan(0.8);
        // The clock is no threat: all of them thrown, and time over.
        expect((f.quota / f.group) * f.gapMs).toBeLessThan(f.timeoutMs - 5000);
      }
  });

  it('throws for well over a minute and a half in all, before any of it is chased', () => {
    const ms = [1, 2, 4, 5].reduce((sum, w) => {
      const f = calmFlow(w, false, true);
      return sum + (f.quota / f.group) * f.gapMs;
    }, 0);
    expect(ms).toBeGreaterThan(85000);
  });
});

describe('what comes besides the wave', () => {
  it('the pack waits for room, though not for ever; elsewhere it comes at once', () => {
    const out = (n: number) => Array.from({ length: n }, () => ({ alive: true }));
    expect(packHasRoom(out(1), 0, true)).toBe(true);
    expect(packHasRoom(out(2), 0, true)).toBe(false);
    expect(packHasRoom(out(3), 0, false)).toBe(false);
    expect(packHasRoom(out(4), CALM_WAVES.packWaitMs, true)).toBe(true);
    // The rule that asks for it is still open then.
    expect(CALM_WAVES.packWaitMs).toBeLessThan(PACK_WHEN.lateMs);
    forceCalm(false);
    expect(packHasRoom(out(9), 0, true)).toBe(true);
  });

  it('while the pack waits, the wave sends nobody', () => {
    const b = { left: 0, right: 700, top: 0, bottom: 900, width: 700, height: 900 };
    keepRoom();
    noteRoom([], b as never);
    expect(roomNow()).toBe(0);
    noteRoom([], b as never);
    expect(roomNow()).toBeGreaterThan(0);
  });

  it('a player who stands still is left alone for longer', () => {
    expect(rungFor(4000)).toBe('notice');
    expect(rungFor(8900)).toBe('fire');
    forceCalm(false);
    expect(rungFor(4000)).toBe('fire');
  });
});

describe('one big thing at a time', () => {
  it('nothing starts while one plays, nor in the quiet after it', () => {
    const b = new BusyBudget();
    expect(b.may('rainbow')).toBe(true);
    b.start('rainbow');
    b.step(BUSY.holds.rainbow + BUSY.gapMs - 1);
    expect(b.may('runner')).toBe(false);
    b.step(1);
    expect(b.may('runner')).toBe(true);
    expect(b.may('rainbow')).toBe(false);
    expect(BUSY.gapMs).toBeGreaterThanOrEqual(5000);
  });

  it('an hour of everybody asking: never two within the quiet, padlocks 25 s apart or more', () => {
    const b = new BusyBudget();
    const kinds = Object.keys(BUSY.holds) as (keyof typeof BUSY.holds)[];
    let r = 7;
    for (let t = 0; t < 3600000; t += 100) {
      b.step(100);
      r = (r * 16807) % 2147483647;
      const k = kinds[r % kinds.length] ?? 'word';
      if (b.may(k)) b.start(k);
    }
    const locks = b.log.filter((s) => s.kind === 'lock').map((s) => s.at);
    expect(locks.length).toBeGreaterThan(20);
    locks.slice(1).forEach((at, i) => expect(at - (locks[i] ?? 0)).toBeGreaterThanOrEqual(25000));
    b.log.slice(1).forEach((s, i) => {
      const was = b.log[i];
      if (was) expect(s.at - was.at).toBeGreaterThanOrEqual(BUSY.holds[was.kind] + BUSY.gapMs);
    });
  });

  it('a padlock that is due keeps the stage free, and is never kept waiting for ever', () => {
    const b = new BusyBudget();
    b.start('level');
    b.lockSoon = true;
    b.step(60000);
    expect(b.may('golden')).toBe(false);
    expect(b.lockTurn(0)).toBe(true);
    b.start('lock');
    expect(b.lockSoon).toBe(false);
    expect(b.lockTurn(0)).toBe(false);
    expect(b.lockTurn(BUSY.lockWaitMaxMs)).toBe(true);
  });

  it('padlocks come only at the end of the waves that earn them, and never near a parade wave', () => {
    const { lockAfter } = paceFor('garden');
    expect(lockAfter).toHaveLength(2);
    const s = { inRound: lockAfter[0] as number, phase: 'run', thrown: 9, quota: 10 };
    expect(lockIsSoon(s, lockAfter)).toBe(true);
    expect(lockIsSoon({ ...s, thrown: 3 }, lockAfter)).toBe(false);
    expect(lockIsSoon({ ...s, inRound: 5 }, lockAfter)).toBe(false);
    expect(isParadeWave('garden', 1, 0)).toBe(false);
  });

  it('nobody asks where it is not calm', () => {
    freshBudget();
    bigStarted('golden');
    expect(mayStart('word')).toBe(false);
    forceCalm(false);
    expect(mayStart('word')).toBe(true);
    bigStarted('word');
    expect(busyNow().log).toHaveLength(1);
  });
});
