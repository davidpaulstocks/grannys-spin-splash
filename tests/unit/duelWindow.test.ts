/** Package D2 of the duel: the open window, the damage rule and its silent floor, and the old extras standing down. */
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { Scale: {} } }));
vi.mock('../../src/poki', () => ({ measure: vi.fn() }));

import { patienceMs } from '../../src/scenes/carnival/bosses/rubberBand';
import { BossPace } from '../../src/scenes/carnival/bosspace/BossPace';
import { HEARTS_PER_ROUND, HIT, PLAIN } from '../../src/scenes/carnival/duel/duel.data';
import type { DuelEvent } from '../../src/scenes/carnival/duel/duel.types';
import { DuelFight } from '../../src/scenes/carnival/duel/DuelFight';
import {
  duelDamage,
  plainScale,
  windowCap,
  windowRoom,
} from '../../src/scenes/carnival/duel/duelHits';
import {
  PLAIN_CASUAL,
  PLAIN_CHILD,
  RETURNER,
  playDuel,
  type DuelPlayer,
} from '../../src/scenes/carnival/duel/duelModel';
import { setActiveDuel } from '../../src/scenes/carnival/duel/duelSeam';
import {
  blowJudged,
  blowNow,
  dazeShare,
  guardDownOr,
  openOr,
  pairShift,
  posedStage,
  shownLand,
} from '../../src/scenes/carnival/duel/window/openNow';
import { WINDOW } from '../../src/scenes/carnival/duel/window/window.data';
import { heavyNow } from '../../src/scenes/carnival/scarebig/heavyBlow';
import { bossHit } from '../../src/scenes/carnival/skill/bossSkill';
import { resetSkillArm, setCurrentShot } from '../../src/scenes/carnival/skill/currentShot';
import { LOB, bossGoldScale } from '../../src/scenes/carnival/skill/shotRules';

const MAX = 18;

/** A live duel at `stage`, moved on to its first open window when asked. */
function live(
  stage = 1,
  open = false,
): { fight: DuelFight; events: DuelEvent[]; hp: () => number } {
  let hp = MAX;
  const events: DuelEvent[] = [];
  const fight = new DuelFight({
    stage,
    maxHp: MAX,
    kinds: ['throw'],
    hp: () => hp,
    knockOuts: () => 0,
    slow: () => false,
    rng: () => 0,
  });
  fight.setParts([
    {
      on: (e) => {
        events.push(e);
        if (e.type === 'hit') {
          hp -= e.damage;
          blowJudged(e.open);
        }
      },
    },
  ]);
  setActiveDuel(fight);
  for (let i = 0; open && !fight.open && i < 2000; i++) {
    fight.step(0.016);
    if (fight.gold) fight.answer();
  }
  return { fight, events, hp: () => hp };
}

afterEach(() => {
  setActiveDuel(null);
  resetSkillArm();
  setCurrentShot(null);
});

describe('with no duel every old answer stands', () => {
  it('looks, guard, hearts and patience', () => {
    blowJudged(true);
    expect(blowNow()).toBeNull();
    expect([openOr(true), openOr(false), guardDownOr(true), guardDownOr(false)]).toEqual([
      true,
      false,
      true,
      false,
    ]);
    expect([dazeShare(0.3), posedStage(3, 3), pairShift(4, 6)]).toEqual([0.3, 3, 0]);
    expect(shownLand('weak')).toBe('weak');
    expect([heavyNow('garden'), heavyNow('kitchen')]).toEqual([true, false]);
    expect([patienceMs('garden'), patienceMs('mountains')]).toEqual([Infinity, 42000]);
    expect(bossGoldScale(LOB)).toBeLessThan(1);
  });
});

describe('open and shut, two states', () => {
  it('a hit is heavy in the window, in any world, and small outside it', () => {
    const { fight } = live(6);
    fight.hit({ weak: true });
    expect([blowNow(), heavyNow('garden'), heavyNow('kitchen')]).toEqual(['small', false, false]);
    expect([shownLand('weak'), shownLand('body'), shownLand('muted')]).toEqual([
      'body',
      'body',
      'muted',
    ]);
    const open = live(6, true);
    open.fight.hit({ weak: true });
    expect([blowNow(), heavyNow('garden'), heavyNow('kitchen')]).toEqual(['heavy', true, true]);
    expect(shownLand('weak')).toBe('weak');
  });
  it('the hit that empties the window is still a heavy blow', () => {
    const { fight, events } = live(1, true);
    for (let i = 0; i < HIT.hitsPerWindow; i++) fight.hit({ weak: true });
    expect(events.at(-1)).toMatchObject({ type: 'recover', spent: true });
    expect([fight.open, blowNow()]).toEqual([false, 'heavy']);
  });
  it('he is dazed while he is open and not for being low', () => {
    live(1);
    expect([openOr(true), dazeShare(0.05), posedStage(4, 3)]).toEqual([false, 1, 0]);
    live(1, true);
    expect([openOr(false), dazeShare(0.9), posedStage(0, 3)]).toEqual([true, 0, 3]);
  });
  it('his guard is his one shield: none in the first three stages, off in the window', () => {
    live(1);
    expect(guardDownOr(false)).toBe(true);
    live(4);
    expect(guardDownOr(true)).toBe(false);
    live(4, true);
    expect(guardDownOr(false)).toBe(true);
  });
  it('a tap on the weak point says so, shut or open, and asks no counter', () => {
    live(9);
    const g = { open: false, counter: vi.fn(() => 5) };
    resetSkillArm(true);
    setCurrentShot(LOB);
    const tap = (x: number) => bossHit({ x: 0, y: 0, r: 20 }, x, 0, 1, 0.5, g);
    expect(tap(0)).toEqual({ damage: 1, weak: true, tink: false });
    expect(tap(200)).toMatchObject({ weak: false, tink: false });
    expect(g.counter).not.toHaveBeenCalled();
    setActiveDuel(null);
    expect(tap(0)).toMatchObject({ weak: false, tink: true });
  });
  it('a tap in the window pays in full', () => {
    expect(bossGoldScale(LOB, true)).toBe(1);
  });
});

describe('what is off while a duel is fought', () => {
  const pace = (): BossPace =>
    new BossPace(1, { ring: vi.fn() } as never, { x: 0, y: 0, size: 100 } as never, 'garden');
  it('the old hit window never opens, and he hangs nearly still in the new one', () => {
    const old = pace();
    const now = pace();
    let oldOpened = false;
    for (let ms = 0; ms < 60000; ms += 100) {
      setActiveDuel(null);
      old.step(ms, true);
      oldOpened ||= old.moveScale < 1;
      live(1);
      now.step(ms, true);
      expect([now.moveScale, now.stand.up]).toEqual([1, false]);
    }
    expect(oldOpened).toBe(true);
    live(1, true);
    expect(now.moveScale).toBe(WINDOW.moveScale);
  });
  it('he waits out the whole duel', () => {
    live(20);
    expect(patienceMs('mountains')).toBe(WINDOW.patienceMs);
    expect(patienceMs('garden')).toBe(Infinity);
  });
});

describe('his hearts', () => {
  it('stand in three pairs about the same middle', () => {
    live(1);
    const at = [0, 1, 2, 3, 4, 5].map((i) => pairShift(i, 6));
    const g = WINDOW.pairGapPx;
    expect(at).toEqual([-g, -g, 0, 0, g, g]);
    expect(HEARTS_PER_ROUND).toBe(2);
  });
});

describe('the floor under a player who never returns', () => {
  it('plain hits share one a second, a handful in one throw too', () => {
    expect(plainScale(0, Infinity)).toBe(1);
    expect([plainScale(0, 500), plainScale(0, 0)]).toEqual([0.5, 0]);
    const { fight, hp } = live(1);
    for (let i = 0; i < 5; i++) fight.hit({ weak: true });
    expect(MAX - hp()).toBeCloseTo(MAX / 36, 6);
  });
  it('and are worth more as the fight goes on; an open hit is not', () => {
    expect(plainScale(PLAIN.startMs, Infinity)).toBe(1);
    expect(plainScale(PLAIN.startMs + PLAIN.rampMs, Infinity)).toBeCloseTo(2, 9);
    const open = duelDamage({ weak: true }, true, 0, MAX);
    expect(duelDamage({ weak: true }, true, 0, MAX, windowCap(MAX), 4)).toBe(open);
  });
  it('a window takes what is left of his pair, or a third when little is', () => {
    expect(windowRoom(MAX, MAX)).toBeCloseTo(6, 5);
    expect(windowRoom(MAX - 2, MAX)).toBeCloseTo(4, 5);
    expect(windowRoom(MAX - 5, MAX)).toBeCloseTo(6, 5);
    expect(windowRoom(12, MAX)).toBeCloseTo(6, 5);
    expect(windowRoom(1, MAX)).toBeCloseTo(6, 5);
  });
});

describe('a whole fight against a model player', () => {
  const RUNS = 200;
  const runs = (stage: number, p: DuelPlayer) =>
    Array.from({ length: RUNS }, (_, i) => playDuel(stage, p, i + 1));
  const at = (v: number[], q: number): number =>
    [...v].sort((a, b) => a - b)[Math.floor(q * (v.length - 1))] ?? 0;

  it('who returns everything wins the first stage in three rounds, in 18 to 30 s, unhurt', () => {
    const f = runs(1, RETURNER);
    expect(
      at(
        f.map((r) => r.rounds),
        0.5,
      ),
    ).toBe(3);
    const ms = f.map((r) => r.ms);
    expect(at(ms, 0.05)).toBeGreaterThanOrEqual(18000);
    expect(at(ms, 0.95)).toBeLessThanOrEqual(30000);
    expect(f.every((r) => r.won && r.hearts === 3 && r.knockOuts === 0)).toBe(true);
  });
  it('who returns nothing still wins stages 1 to 3 in under 55 s with a heart left', () => {
    for (const stage of [1, 2, 3]) {
      const casual = runs(stage, PLAIN_CASUAL);
      expect(casual.every((r) => r.won && r.ms < 55000 && r.hearts >= 1)).toBe(true);
      const child = runs(stage, PLAIN_CHILD);
      expect(child.every((r) => r.won && r.hearts >= 1)).toBe(true);
      expect(
        at(
          child.map((r) => r.ms),
          0.5,
        ),
      ).toBeLessThan(55000);
    }
  });
  it('and returning is always the quicker way', () => {
    for (const stage of [1, 2, 3, 4, 9, 17]) {
      const mid = (p: DuelPlayer): number =>
        at(
          runs(stage, p).map((r) => r.ms),
          0.5,
        );
      expect(mid(RETURNER) * 1.3).toBeLessThan(mid(PLAIN_CASUAL));
    }
  });
});
