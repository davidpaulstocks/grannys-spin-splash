import { describe, expect, it } from 'vitest';

import { TOUCH_HIT_SCALE } from '../../src/scenes/carnival/carnival.data';
import { firstHit } from '../../src/scenes/carnival/controls/boltSweep';
import type { Bolt, FireHost, Hittable } from '../../src/scenes/carnival/controls/fire.types';
import { settleAim } from '../../src/scenes/carnival/controls/shotAim';

/** A bolt at (x, y) that has hit nothing yet (only the fields a sweep reads matter). */
function bolt(x: number, y: number, more: Partial<Bolt> = {}): Bolt {
  return { x, y, cageOnly: false, hits: new Set<number>(), ...more } as Bolt;
}

function thing(
  id: number,
  x: number,
  y: number,
  r = 20,
  kind: Hittable['kind'] = 'target',
): Hittable {
  return { id, x, y, r, kind, ref: null };
}

describe("a bolt's step across the field (controls/boltSweep.ts)", () => {
  it('meets nothing when the step passes wide of everything', () => {
    expect(firstHit(bolt(0, 0), [thing(1, 50, 100)], 100, 0, 10, false)).toBeNull();
    expect(firstHit(bolt(0, 0), [], 100, 0, 10, false)).toBeNull();
  });

  it('meets a thing the step passes within its radius plus the reach, and says where', () => {
    const hit = firstHit(bolt(0, 0), [thing(1, 50, 25)], 100, 0, 10, false);
    expect(hit?.h.id).toBe(1);
    expect(hit?.t).toBeCloseTo(0.5);
    expect(hit?.off).toBeCloseTo(25);
    // One pixel farther than radius 20 + reach 10 is a miss.
    expect(firstHit(bolt(0, 0), [thing(1, 50, 31)], 100, 0, 10, false)).toBeNull();
  });

  it('takes the nearest along the step, whatever the order of the list', () => {
    const near = thing(1, 30, 0);
    const far = thing(2, 70, 0);
    expect(firstHit(bolt(0, 0), [far, near], 100, 0, 5, false)?.h.id).toBe(1);
    expect(firstHit(bolt(0, 0), [near, far], 100, 0, 5, false)?.h.id).toBe(1);
  });

  it('never reaches past the end of the step or behind its start', () => {
    // 160 px ahead of a 100 px step: nearest point is the step's end, 60 px short.
    expect(firstHit(bolt(0, 0), [thing(1, 160, 0)], 100, 0, 10, false)).toBeNull();
    expect(firstHit(bolt(0, 0), [thing(1, -60, 0)], 100, 0, 10, false)).toBeNull();
    expect(firstHit(bolt(0, 0), [thing(1, 125, 0)], 100, 0, 10, false)?.t).toBe(1);
  });

  it('passes by what the bolt has already hit', () => {
    const b = bolt(0, 0, { hits: new Set([1]) });
    expect(firstHit(b, [thing(1, 30, 0), thing(2, 70, 0)], 100, 0, 5, false)?.h.id).toBe(2);
  });

  it('passes by what its kind of shot flies over: a cage shot meets only the cage, a locked shot only its prize', () => {
    const things = [thing(1, 30, 0), thing(2, 60, 0, 20, 'cage'), thing(3, 90, 0, 20, 'gong')];
    expect(firstHit(bolt(0, 0, { cageOnly: true }), things, 100, 0, 5, false)?.h.id).toBe(2);
    expect(firstHit(bolt(0, 0, { onlyId: 3 }), things, 100, 0, 5, false)?.h.id).toBe(3);
  });

  it("gives a finger's creatures a bigger body, and nothing else", () => {
    const gap = 20 * TOUCH_HIT_SCALE + 10 - 1; // inside a finger's reach, outside a mouse's
    expect(gap).toBeGreaterThan(30);
    expect(firstHit(bolt(0, 0), [thing(1, 50, gap)], 100, 0, 10, true)?.h.id).toBe(1);
    expect(firstHit(bolt(0, 0), [thing(1, 50, gap)], 100, 0, 10, false)).toBeNull();
    expect(firstHit(bolt(0, 0), [thing(1, 50, gap, 20, 'prop')], 100, 0, 10, true)).toBeNull();
  });

  it('stands still without dividing by nothing', () => {
    expect(firstHit(bolt(0, 0), [thing(1, 5, 0)], 0, 0, 10, false)?.h.id).toBe(1);
  });
});

type Entry = ReturnType<FireHost['assistTargets']>[number];

/** A scene as the aim sees it: what can be aimed at, how long the run is, where the lit cage pulls. */
function host(
  entries: Entry[],
  more: { runMs?: number; cage?: { x: number; y: number } | null } = {},
): FireHost {
  return {
    assistTargets: () => entries,
    runMs: () => more.runMs ?? 60_000,
    cageAim: () => more.cage ?? null,
  } as unknown as FireHost;
}

const creature = (id: number, x: number, y: number): Entry => ({ id, t: { x, y, r: 30 } });
const prize = (id: number, x: number, y: number): Entry => ({
  id,
  t: { x, y, r: 30, prize: true },
});
const prop = (id: number, x: number, y: number): Entry => ({ id, t: { x, y, r: 30, fixed: true } });

describe('where a shot goes, settled as it is thrown (controls/shotAim.ts)', () => {
  it('sends the very first shot dead onto the nearest creature', () => {
    const aim = settleAim(host([creature(1, 400, 300)]), 500, 380, {}, true, false);
    expect([aim.x, aim.y]).toEqual([400, 300]);
    expect(aim).toMatchObject({ fixed: false, cageOnly: false, onlyId: undefined });
  });

  it('leaves an aim in the open where it was put', () => {
    const aim = settleAim(host([creature(1, 100, 100)]), 900, 500, {}, false, false);
    expect([aim.x, aim.y]).toEqual([900, 500]);
    expect(aim.fixed).toBe(false);
  });

  it('locks a press on a prize onto it: the bolt meets nothing else on the way', () => {
    const aim = settleAim(
      host([creature(1, 380, 300), prize(7, 400, 300)]),
      405,
      305,
      {},
      false,
      false,
    );
    expect(aim).toEqual({ x: 400, y: 300, fixed: true, cageOnly: false, onlyId: 7 });
  });

  it('never drags a press on a prop off it', () => {
    const aim = settleAim(
      host([prop(4, 400, 300), creature(1, 440, 300)]),
      395,
      300,
      {},
      false,
      false,
    );
    expect(aim).toMatchObject({ x: 395, y: 300, fixed: true, onlyId: undefined });
  });

  it('lets the lit cage take an aim in the open, as a cage-only shot', () => {
    const aim = settleAim(host([], { cage: { x: 60, y: 80 } }), 100, 120, {}, false, false);
    expect(aim).toEqual({ x: 60, y: 80, fixed: false, cageOnly: true, onlyId: undefined });
  });

  it('keeps the cage off a press that is on a creature, a prop or a prize, and off the first shot', () => {
    const cage = { cage: { x: 60, y: 80 } };
    expect(
      settleAim(host([creature(1, 100, 120)], cage), 100, 120, {}, false, false).cageOnly,
    ).toBe(false);
    expect(settleAim(host([prop(2, 100, 120)], cage), 100, 120, {}, false, false).cageOnly).toBe(
      false,
    );
    expect(settleAim(host([prize(3, 100, 120)], cage), 100, 120, {}, false, false).cageOnly).toBe(
      false,
    );
    expect(settleAim(host([], cage), 100, 120, {}, true, false).cageOnly).toBe(false);
  });

  it('takes an aim a sling has already resolved as it is: no assist, no cage pull', () => {
    const h = host([creature(1, 400, 300)], { cage: { x: 60, y: 80 } });
    const aim = settleAim(h, 430, 330, { resolved: true }, false, true);
    expect(aim).toEqual({ x: 430, y: 330, fixed: false, cageOnly: false, onlyId: undefined });
    expect(settleAim(h, 430, 330, { resolved: true, fixed: true }, false, true).fixed).toBe(true);
    expect(settleAim(h, 430, 330, { resolved: true, cageOnly: true }, false, true).cageOnly).toBe(
      true,
    );
  });

  it('still locks a resolved aim that sits on a prize', () => {
    const aim = settleAim(host([prize(7, 400, 300)]), 402, 301, { resolved: true }, false, true);
    expect(aim.onlyId).toBe(7);
  });
});
