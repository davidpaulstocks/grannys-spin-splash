/** "Splat it back": the duel's state machine, its damage, its stages and its ladder (docs/BOSS_DUEL_ASSESSMENT_2026-12-31.md). */
import { describe, expect, it } from 'vitest';

import {
  BEAT,
  HEARTS_PER_ROUND,
  HIT,
  MIN_WARN_MS,
  OPEN_MS,
} from '../../src/scenes/carnival/duel/duel.data';
import type { DuelEvent, QuestionKind } from '../../src/scenes/carnival/duel/duel.types';
import { duelDamage, windowCap } from '../../src/scenes/carnival/duel/duelHits';
import {
  answerDuel,
  cancelDuel,
  endDuel,
  goldLeftMs,
  goldUp,
  hitDuel,
  hitShieldDuel,
  landDuel,
  newDuel,
  seriesFor,
  stepDuel,
  type DuelCtx,
  type DuelState,
  type DuelStep,
} from '../../src/scenes/carnival/duel/duelRules';
import { planFor, type DuelPlan } from '../../src/scenes/carnival/duel/ladder';
import { BOSSHEARTS } from '../../src/scenes/carnival/bosshit/bosshit.data';

const BOTH: readonly QuestionKind[] = ['throw', 'lunge'];
const MAX = 18;

function ctx(plan: DuelPlan, more: Partial<DuelCtx> = {}): DuelCtx {
  return { plan, hp: MAX, maxHp: MAX, kinds: BOTH, rng: () => 0, ...more };
}
const types = (r: DuelStep): string[] => r.events.map((e) => e.type);
const only = (stage: number, kind: QuestionKind): DuelPlan => ({
  ...planFor(stage),
  kinds: [kind],
});

/** Steps until the state answers `ok`. */
function until(s0: DuelState, c: DuelCtx, ok: (s: DuelState) => boolean): DuelState {
  let s = s0;
  for (let i = 0; i < 4000 && !ok(s); i++) s = stepDuel(s, 10, c).s;
  expect(ok(s)).toBe(true);
  return s;
}
const flying = (c: DuelCtx): DuelState =>
  until(newDuel(c.plan), c, (s) => s.beat === 'flight' && goldUp(s));

describe('the beats', () => {
  const c = ctx(planFor(1));

  it('rests, winds up, and throws one gold thing', () => {
    let r = stepDuel(newDuel(c.plan), BEAT.firstRestMs, c);
    expect(types(r)).toEqual(['windup']);
    expect(goldUp(r.s)).toBe(false);
    r = stepDuel(r.s, c.plan.poseMs, c);
    expect(r.events).toMatchObject([{ type: 'flight', ms: 1400, q: { kind: 'throw', id: 1 } }]);
    expect(goldUp(r.s)).toBe(true);
    expect(goldLeftMs(r.s)).toBe(1400);
  });

  it('a plain return flies back, strikes him and opens him for 2.5 s, then he recovers', () => {
    const a = answerDuel(flying(c));
    expect(a.events).toMatchObject([{ type: 'returned', perfect: false, ms: BEAT.returnMs }]);
    const o = stepDuel(a.s, BEAT.returnMs, c);
    expect(o.events).toMatchObject([
      { type: 'struck', damage: 0 },
      { type: 'open', why: 'full', ms: OPEN_MS.full, round: 1 },
    ]);
    const v = stepDuel(o.s, OPEN_MS.full, c);
    expect(v.events).toMatchObject([{ type: 'recover', spent: false }]);
    const b = stepDuel(v.s, BEAT.recoverMs, c);
    expect(b.s.beat).toBe('rest');
    expect(b.s.lenMs).toBe(BEAT.restMs);
  });

  it('a return in the last 0.4 s is perfect: faster back, 3.5 s open', () => {
    const f = flying(c);
    expect(answerDuel(f, BEAT.perfectMs + 1).events).toMatchObject([{ perfect: false }]);
    const late = stepDuel(f, goldLeftMs(f) - BEAT.perfectMs, c).s;
    const a = answerDuel(late);
    expect(a.events).toMatchObject([{ perfect: true, ms: BEAT.perfectReturnMs }]);
    const o = stepDuel(a.s, BEAT.perfectReturnMs, c);
    expect(o.events[1]).toMatchObject({ why: 'perfect', ms: OPEN_MS.perfect });
  });

  it('an unanswered blow lands and opens nothing; a landing nobody reports is dropped', () => {
    const f = flying(c);
    const l = landDuel(f, c);
    expect(l.events).toMatchObject([{ type: 'landed', stalled: false }]);
    expect(l.s.beat).toBe('rest');
    expect(landDuel(l.s, c).events).toEqual([]);
    const lost = stepDuel(f, c.plan.warnMs + BEAT.stallMs, c);
    expect(lost.events[0]).toMatchObject({ type: 'landed', stalled: true });
  });

  it('an answer counts only while something is gold', () => {
    const s = newDuel(c.plan);
    expect(answerDuel(s).events).toEqual([]);
    const w = stepDuel(s, BEAT.firstRestMs, c).s;
    expect(answerDuel(w).events).toEqual([]);
    expect(answerDuel(answerDuel(flying(c)).s).events).toEqual([]);
  });

  it('a retry clears the air; the end is the end', () => {
    const r = cancelDuel(flying(c), 900, c.plan);
    expect(types(r)).toEqual(['cancel']);
    expect([r.s.beat, r.s.lenMs, goldUp(r.s)]).toEqual(['rest', 900, false]);
    const e = endDuel(r.s);
    expect(types(e)).toEqual(['over']);
    expect(endDuel(e.s).events).toEqual([]);
    expect(stepDuel(e.s, 99999, c).events).toEqual([]);
    expect(hitDuel(e.s, { weak: true }, c).damage).toBe(0);
    expect(cancelDuel(e.s, 0, c.plan).s.beat).toBe('over');
  });

  it('one long frame passes through the beats it covers', () => {
    const r = stepDuel(newDuel(c.plan), BEAT.firstRestMs + c.plan.poseMs + 100, c);
    expect(types(r)).toEqual(['windup', 'flight']);
    expect(r.s.ms).toBe(100);
  });
});

describe('the lunge', () => {
  const c = ctx(only(2, 'lunge'));
  const first = until(newDuel(c.plan), c, (s) => s.beat === 'flight');
  const wind = until(landDuel(first, c).s, c, (s) => s.beat === 'windup');

  it('opens a fight with a throw, then he is the gold thing himself', () => {
    expect(first.q?.kind).toBe('throw');
    expect(wind.q?.kind).toBe('lunge');
    expect(goldUp(wind)).toBe(true);
    expect(wind.lenMs).toBe(c.plan.warnMs);
  });
  it('any hit on him then is the return; once he comes down it is too late', () => {
    const h = hitDuel(wind, { weak: false }, c);
    expect(types(h)).toEqual(['hit', 'returned']);
    const down = stepDuel(wind, goldLeftMs(wind), c);
    expect(down.events).toMatchObject([{ type: 'flight', ms: 0 }]);
    expect(goldUp(down.s)).toBe(false);
    expect(types(hitDuel(down.s, { weak: true }, c))).toEqual(['hit']);
    expect(types(landDuel(down.s, c))).toEqual(['landed']);
  });
  it('is never asked while its part is missing', () => {
    const plain = ctx(planFor(20), { kinds: ['throw'], rng: () => 0.99 });
    expect(seriesFor(plain, 1)).toEqual(['throw', 'throw', 'throw']);
  });
});

describe('a series', () => {
  const c = ctx(only(9, 'throw'));
  const back = (s: DuelState): DuelStep => stepDuel(answerDuel(s).s, BEAT.returnMs, c);

  it('asks the next one 0.8 s after the first is answered, and opens after the last', () => {
    const one = back(flying(c));
    expect(types(one)).toEqual(['struck', 'shield']);
    expect([one.s.beat, one.s.lenMs]).toEqual(['rest', BEAT.betweenMs - BEAT.returnMs]);
    const two = back(until(one.s, c, goldUp));
    expect(two.events).toMatchObject([{ type: 'struck' }, { type: 'open', why: 'full' }]);
  });
  it('half an answer opens him for 1.5 s; a blow ends the round there', () => {
    const missLast = landDuel(until(back(flying(c)).s, c, goldUp), c);
    expect(missLast.events[1]).toMatchObject({ type: 'open', why: 'partial', ms: 1500 });
    const missFirst = landDuel(flying(c), c);
    expect(types(missFirst)).toEqual(['landed']);
    expect(missFirst.s.lenMs).toBe(BEAT.restMs + c.plan.gloatMs);
    expect(missFirst.s.series).toEqual([]);
  });
  it('three are always mixed, and the second round of a fight has a lunge', () => {
    for (const r of [0, 0.3, 0.6, 0.99])
      for (const done of [1, 2, 5]) {
        const kinds = seriesFor(ctx(planFor(20), { rng: () => r }), done);
        expect(new Set(kinds).size).toBe(2);
      }
    expect(seriesFor(ctx(planFor(2)), 1)).toEqual(['lunge']);
  });
});

describe('what a hit takes', () => {
  it('shut is a quarter of open, tap or pull alike', () => {
    const open = duelDamage({ weak: true }, true, 0, MAX);
    expect(duelDamage({ weak: true }, false, 0, MAX)).toBeCloseTo(open / 4, 9);
    expect(duelDamage({ weak: true, perfect: true }, false, 0, MAX)).toBeCloseTo(open / 4, 9);
    expect(duelDamage({ weak: true, perfect: true }, true, 0, MAX)).toBeCloseTo(open * 1.5, 9);
    expect(duelDamage({ weak: false }, true, 0, MAX)).toBeCloseTo(open * HIT.body, 9);
  });
  it('a window never takes more than a third, a blast included', () => {
    expect(duelDamage({ weak: true, chunk: MAX }, true, 0, MAX)).toBeCloseTo(MAX / 3, 6);
    expect(duelDamage({ weak: true }, true, windowCap(MAX), MAX)).toBe(0);
  });
  it('three rounds are his whole row of hearts', () => {
    expect(HEARTS_PER_ROUND * HIT.rounds).toBe(BOSSHEARTS.count);
  });
  it('a spent window closes at once', () => {
    const c = ctx(planFor(1));
    const s = until(answerDuel(flying(c)).s, c, (q) => q.beat === 'open');
    const h = hitDuel(s, { weak: true, chunk: MAX }, c);
    expect(h.events).toMatchObject([
      { type: 'hit', open: true },
      { type: 'recover', spent: true },
    ]);
  });
  it('on his last pair, late, a perfect return takes the pair', () => {
    const c = ctx(only(20, 'throw'), { hp: MAX / 3 });
    const a = answerDuel(flying(c), 100);
    const r = stepDuel(a.s, BEAT.perfectReturnMs, c);
    expect(r.events).toHaveLength(2);
    const e = r.events[0] as Extract<DuelEvent, { type: 'struck' }>;
    expect(e.damage).toBeGreaterThanOrEqual(MAX / 3);
    const early = ctx(only(8, 'throw'), { hp: MAX / 3 });
    const b = stepDuel(answerDuel(flying(early), 100).s, BEAT.perfectReturnMs, early);
    expect(b.events[0]).toMatchObject({ damage: 0 });
  });
});

describe('the shield', () => {
  const c = ctx(only(4, 'throw'));
  it('takes three hits: a crack, a crack, broken for the round, and is back when he recovers', () => {
    let s = newDuel(c.plan);
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) {
      const r = hitShieldDuel(s);
      s = r.s;
      for (const e of r.events) if (e.type === 'shield') seen.push(`${e.change}${e.cracks}`);
    }
    expect(seen).toEqual(['crack1', 'crack2', 'broken3']);
    s = until(s, c, goldUp);
    s = until(answerDuel(s).s, c, (q) => q.beat === 'recover');
    expect(s.shield.up).toBe(false);
    s = until(s, c, (q) => q.beat === 'rest');
    expect(s.shield).toEqual({ up: true, cracks: 0 });
  });
  it('a return knocks it away; the first three stages have none', () => {
    const r = stepDuel(answerDuel(flying(c)).s, BEAT.returnMs, c);
    expect(r.events[1]).toMatchObject({ type: 'shield', change: 'knocked' });
    expect(r.s.shield.up).toBe(false);
    for (const n of [1, 2, 3]) expect(newDuel(planFor(n)).shield.up).toBe(false);
  });
});

describe('the stages and the ladder', () => {
  it('scales by questions and warning, never under 0.9 s', () => {
    const at = [1, 2, 3, 4, 8, 9, 16, 17, 25, 40].map((n) => planFor(n));
    expect(at.map((p) => p.questions)).toEqual([1, 1, 1, 1, 1, 2, 2, 3, 3, 3]);
    expect(at.map((p) => p.warnMs)).toEqual([
      1400, 1300, 1200, 1100, 1100, 1100, 1080, 900, 900, 900,
    ]);
    for (let n = 1; n <= 30; n++)
      for (let ko = 0; ko < 5; ko++)
        for (const slow of [false, true])
          expect(planFor(n, ko, slow).warnMs).toBeGreaterThanOrEqual(MIN_WARN_MS);
  });
  it('each knock-out helps more', () => {
    const at = [0, 1, 2, 3, 9].map((ko) => planFor(20, ko));
    expect(at.map((p) => p.warnMs)).toEqual([900, 1350, 1530, 1530, 1530]);
    expect(at.map((p) => p.questions)).toEqual([3, 2, 1, 1, 1]);
    expect(at.map((p) => p.selfOpens)).toEqual([false, false, true, true, true]);
    expect(planFor(1, 3).questions).toBe(1);
  });
  it('the third rung opens him after a throw that landed', () => {
    const c = ctx(planFor(1, 2));
    expect(landDuel(flying(c), c).events[1]).toMatchObject({ type: 'open', why: 'self' });
  });
  it('on a slow page a hit on him answers a throw, even in his hand', () => {
    const c = ctx(planFor(1, 0, true));
    expect(c.plan.warnMs).toBe(2100);
    const w = stepDuel(newDuel(c.plan), BEAT.firstRestMs, c).s;
    expect(types(hitDuel(w, { weak: false }, c))).toEqual(['hit', 'returned']);
    const fast = ctx(planFor(1));
    expect(types(hitDuel(flying(fast), { weak: true }, fast))).toEqual(['hit']);
  });
});

interface Told {
  windows: number;
  landed: number;
  ms: number;
  hp: number;
}

/** A whole fight by the rules alone: `returns` answers every question, `reloadMs` throws at him (`shut` too, when set). */
function fight(stage: number, p: { returns: boolean; shut: boolean }, reloadMs = 420): Told {
  let seed = stage * 7919;
  const rng = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const plan = planFor(stage);
  let s = newDuel(plan);
  const out: Told = { windows: 0, landed: 0, ms: 0, hp: MAX };
  let gold = 0;
  let ready = 0;
  const take = (r: DuelStep): void => {
    s = r.s;
    for (const e of r.events) {
      if (e.type === 'open') out.windows++;
      if (e.type === 'landed') out.landed++;
      if (e.type === 'struck') out.hp -= e.damage;
      if (e.type === 'flight' || (e.type === 'windup' && e.q.kind === 'lunge')) gold = e.q.id;
    }
  };
  for (; out.hp > 0 && out.ms < 300000; out.ms += 16) {
    const c = ctx(plan, { hp: out.hp, rng });
    take(stepDuel(s, 16, c));
    expect(goldUp(s) ? s.q?.id : gold).toBe(gold);
    if (p.returns && goldUp(s) && goldLeftMs(s) < 700) take(answerDuel(s));
    else if (s.beat === 'flight' && s.ms >= s.lenMs) take(landDuel(s, c));
    if (out.ms < ready || !(s.beat === 'open' || p.shut) || out.hp <= 0) continue;
    ready = out.ms + reloadMs;
    const h = hitDuel(s, { weak: true }, c);
    out.hp -= h.damage;
    take(h);
  }
  return out;
}

describe('a whole fight', () => {
  const stages = [1, 2, 3, 4, 8, 9, 16, 17, 25];
  it('is won in exactly three windows by one who returns everything', () => {
    for (const n of stages) {
      const f = fight(n, { returns: true, shut: false });
      expect([n, f.windows, f.landed, f.hp <= 0]).toEqual([n, 3, 0, true]);
      expect(f.ms).toBeLessThan(45000);
    }
  });
  it('is won by plain hits by one who returns nothing (his hits still answer a lunge)', () => {
    for (const n of stages) {
      const f = fight(n, { returns: false, shut: true }, 1000);
      expect([n, f.hp <= 0]).toEqual([n, true]);
      if (n === 1) expect(f.windows).toBe(0);
      expect(f.ms).toBeLessThan(55000);
    }
  });
  it('one who does nothing is asked for ever and never opens him', () => {
    const f = fight(1, { returns: false, shut: false });
    expect([f.windows, f.hp]).toEqual([0, MAX]);
    expect(f.landed).toBeGreaterThan(20);
  });
});
