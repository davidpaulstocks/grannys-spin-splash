import { afterEach, describe, expect, it, vi } from 'vitest';

import type { CarnivalBoss } from '../../src/scenes/carnival/CarnivalBoss';
import type { Bolt } from '../../src/scenes/carnival/controls/fire.types';
import type { DuelEvent } from '../../src/scenes/carnival/duel/duel.types';
import { DuelFight } from '../../src/scenes/carnival/duel/DuelFight';
import { setActiveDuel } from '../../src/scenes/carnival/duel/duelSeam';
import { SHIELD_HITS } from '../../src/scenes/carnival/duel/duel.data';
import {
  DUEL_SHIELD,
  holdAnchor,
  holdX,
  isDiving,
  lieAt,
  newThrow,
  raiseAt,
  shardAt,
  shieldStops,
  tossAt,
} from '../../src/scenes/carnival/skill/duelShieldRules';
import { shieldDeflect } from '../../src/scenes/carnival/skill/shieldDeflect';
import { shieldLive } from '../../src/scenes/carnival/skill/shieldLive';

afterEach(() => {
  setActiveDuel(null);
  shieldLive.now = null;
});

const fightAt = (stage: number, slow = false) => {
  const seen: DuelEvent[] = [];
  const f = new DuelFight({
    stage,
    maxHp: 18,
    kinds: ['throw', 'lunge'],
    hp: () => 18,
    knockOuts: () => 0,
    slow: () => slow,
    rng: () => 0,
  });
  f.setParts([{ on: (e) => void seen.push(e) }]);
  return { f, seen };
};

describe('when the duel shield stops a throw', () => {
  it('is there from the fourth stage', () => {
    expect([1, 2, 3, 4, 9, 25].map((s) => fightAt(s).f.state.shield.up)).toEqual([
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
  });
  it('stops everything while it is up and before him, and nothing once it is off or aside', () => {
    const { f } = fightAt(4);
    expect(shieldStops(f.state, false)).toBe(true);
    expect(shieldStops(f.state, true)).toBe(false);
    for (let i = 0; i < SHIELD_HITS; i++) f.hitShield();
    expect(shieldStops(f.state, false)).toBe(false);
  });
  it('never stands between a throw and a gold lunge, nor on a slow page while he throws', () => {
    const { f } = fightAt(4);
    const q = { kind: 'lunge', warnMs: 1000, index: 0, of: 1, id: 1 } as const;
    expect(shieldStops({ ...f.state, beat: 'windup', q }, false)).toBe(false);
    const t = { ...q, kind: 'throw' } as const;
    expect(shieldStops({ ...f.state, beat: 'flight', q: t }, false)).toBe(true);
    expect(shieldStops({ ...f.state, beat: 'flight', q: t }, false, true)).toBe(false);
    expect(shieldStops({ ...f.state, beat: 'rest', q: t }, false, true)).toBe(true);
  });
  it('counts the bombs of one throw once', () => {
    expect(newThrow(Infinity)).toBe(true);
    expect(newThrow(0.1)).toBe(false);
    // The quickest reload in a fight is 420 ms: the next throw always counts.
    expect(newThrow(0.42)).toBe(true);
  });
});

describe('how it moves', () => {
  it('stands on the line of fire, never further from him than its reach', () => {
    expect(holdX(null, 210, 200, 300, 0.016)).toBe(210);
    expect(holdX(null, 900, 200, 300, 0.016)).toBe(200 + 300 * DUEL_SHIELD.reach);
    let x = holdX(null, 200, 200, 300, 0);
    for (let i = 0; i < 60; i++) x = holdX(x, 240, 200, 300, 1 / 60);
    expect(x).toBeCloseTo(240, 0);
  });
  it('is always somewhere to be seen: on his belly, or over his chin when the launcher is in the way', () => {
    const body = { x: 200, y: 300, size: 300, aspect: 1 };
    const w = { x: 200, y: 230, r: 40 };
    const low = holdAnchor(body, w, 760);
    expect(low.y - low.hh).toBeGreaterThanOrEqual(w.y + w.r);
    const high = holdAnchor(body, w, 420);
    expect(high.hh).toBe(low.hh);
    expect(high.y + high.hh).toBeLessThanOrEqual(420);
    const squeezed = holdAnchor(body, w, 100);
    expect(squeezed.y - squeezed.hh).toBeCloseTo(w.y - 2 * squeezed.hh * DUEL_SHIELD.chin);
  });
  it('is left out of his dive at Granny, not of a small hop', () => {
    expect(isDiving({ x: 200, y: 330 }, { x: 200, y: 300 }, 300)).toBe(false);
    expect(isDiving({ x: 230, y: 560 }, { x: 200, y: 300 }, 300)).toBe(true);
  });
  it('lands on the floor inside the screen, on the roomier side, and comes back from there', () => {
    const s = { left: 0, right: 720, floorY: 800, rigX: 360 };
    for (const bodyX of [120, 360, 620]) {
      const to = lieAt(bodyX, 400, { hw: 80 }, s);
      expect(to.x).toBeGreaterThanOrEqual(80);
      expect(to.x).toBeLessThanOrEqual(640);
      expect(Math.abs(to.x - s.rigX)).toBeGreaterThanOrEqual(80 + DUEL_SHIELD.lie.clearPx);
      const from = { x: bodyX, y: 500 };
      const start = tossAt(0, from, to);
      expect([start.x, start.y, start.sx, start.sy]).toEqual([bodyX, 500, 1, 1]);
      const end = tossAt(9, from, to);
      expect(end.y).toBeCloseTo(to.y);
      expect(end.sy).toBeLessThan(end.sx * 0.5);
      const lift = raiseAt(0, from, to);
      expect([lift.x, lift.y, lift.sx]).toEqual([end.x, to.y, end.sx]);
      expect(lift.sy).toBeCloseTo(end.sy);
      expect(raiseAt(1, from, to)).toMatchObject({ ...from, sx: 1, sy: 1 });
    }
    expect(lieAt(120, 400, { hw: 80 }, s).side).toBe(1);
    expect(lieAt(620, 400, { hw: 80 }, s).side).toBe(-1);
  });
  it('pops up whole after it was broken, and its pieces are soon gone', () => {
    expect(raiseAt(0, { x: 1, y: 2 }, null).sx).toBe(0);
    expect(raiseAt(1, { x: 1, y: 2 }, null)).toEqual({ x: 1, y: 2, rot: 0, sx: 1, sy: 1 });
    expect(shardAt(0, 5, 0)).toMatchObject({ dx: 0, dy: 0, alpha: 1 });
    expect(shardAt(0, 5, DUEL_SHIELD.shards.s).alpha).toBe(0);
  });
});

describe('a throw at the duel shield', () => {
  const plate = { x: 200, y: 300, r: 60, ry: 70 };
  const make = (stage = 4) => {
    const { f, seen } = fightAt(stage);
    setActiveDuel(f);
    const counter = vi.fn(() => 0);
    const old = vi.fn();
    const boss = {
      vulnerable: true,
      // The old guard's word (open after an attack) means nothing in a duel.
      atk: { open: true, counter },
      dmg: { quiet: false, deflect: old, guardPlate: () => null },
      target: { size: 300, x: 200, y: 200, hitRadius: 90 },
      missiles: [] as { on: boolean; x: number; y: number }[],
    };
    shieldLive.now = {
      plate: () => (shieldStops(f.state, false) ? plate : null),
      deflect: () => void f.hitShield(),
    };
    const bolt = {
      shot: { kind: 'lob', power: 0.4 },
      x: 200,
      y: 420,
      left: 300,
      img: { texture: { key: 'k' }, frame: { name: 0 }, scaleX: 1, tintTopLeft: 0xffffff },
    } as unknown as Bolt;
    const go = (isBoss = true) =>
      shieldDeflect(boss as unknown as CarnivalBoss, isBoss, bolt, 0, -260);
    return { f, seen, boss, counter, old, go };
  };

  it('cracks, cracks and breaks it, then the next one gets through; none of it is a hit on him', () => {
    const { seen, go, counter, old } = make();
    expect([go(), go(), go(), go()]).toEqual(['bounce', 'bounce', 'bounce', 'no']);
    expect(seen.map((e) => (e.type === 'shield' ? `${e.change} ${e.cracks}` : e.type))).toEqual([
      'crack 1',
      'crack 2',
      'broken 3',
    ]);
    expect(counter).not.toHaveBeenCalled();
    expect(old).not.toHaveBeenCalled();
  });
  it('is not in the way of a stage without one, or of a villain who cannot be hurt', () => {
    expect(make(3).go()).toBe('no');
    const m = make();
    m.boss.vulnerable = false;
    expect(m.go()).toBe('no');
  });
  it('lets a throw hit the gold thing in front of it', () => {
    const { f, boss, go } = make();
    while (!f.gold) f.step(0.05);
    boss.missiles.push({ on: true, x: 200, y: 395 });
    expect(go(false)).toBe('no');
    // One that is behind the shield, or gone, changes nothing.
    boss.missiles[0] = { on: false, x: 200, y: 395 };
    expect(go(false)).toBe('bounce');
  });
  it('is back, whole, once he has recovered', () => {
    const { f, seen, go } = make();
    while (!f.gold) f.step(0.05);
    go();
    f.answer();
    for (let i = 0; i < 200 && !seen.some((e) => e.type === 'shield' && e.change === 'up'); i++)
      f.step(0.05);
    const shield = seen.flatMap((e) => (e.type === 'shield' ? [e.change] : []));
    expect(shield).toEqual(['crack', 'knocked', 'up']);
    expect(f.state.shield).toEqual({ up: true, cracks: 0 });
  });
});
