/**
 * A whole duel played on paper by the real rules (deterministic from its seed; unit-tested): a player who
 * throws so often, so well, and returns so many of his questions. Granny's hearts, her safety after a hit,
 * the last-quarter mercy, the heart balloon at one heart and the ladder after a knock-out are the game's
 * own numbers. The time is the fight's own; a knock-out's card is counted apart (`knockOuts`).
 */

import { HEALTH, HEART } from '../jeopardy/jeopardy.data';
import { MERCY } from '../jeopardy/mercy/mercy.data';
import { BEAT } from './duel.data';
import type { DuelEvent, QuestionKind } from './duel.types';
import {
  answerDuel,
  cancelDuel,
  goldLeftMs,
  goldUp,
  hitDuel,
  landDuel,
  newDuel,
  stepDuel,
  type DuelCtx,
  type DuelStep,
} from './duelRules';
import { sparesLast } from './spare';
import { planFor } from './ladder';

export interface DuelPlayer {
  /** A throw this often, ms; the share that meet him, and of those the share on his weak point. */
  readonly everyMs: number;
  readonly accuracy: number;
  readonly weakShare: number;
  /** The share of gold things sent back with a warning of 0.9 s and with one of 1.4 s (even steps between and on past it), and how long after the gold shows she does it, ms. */
  readonly returns: readonly [number, number];
  readonly reactMs: number;
  /** The share of heart balloons she pops. */
  readonly balloons: number;
}

/** Returns everything, and throws as the old model's decent player does (`skill/bossFightModel.ts` `SKILLED`). */
export const RETURNER: DuelPlayer = {
  everyMs: 1000,
  accuracy: 0.9,
  weakShare: 0.85,
  returns: [1, 1],
  reactMs: 700,
  balloons: 1,
};

/** Never sends anything back: a casual thrower, and a young child (its `CASUAL_LOB`, `CHILD_LOB`). */
export const PLAIN_CASUAL: DuelPlayer = {
  everyMs: 1200,
  accuracy: 0.65,
  weakShare: 0.7,
  returns: [0, 0],
  reactMs: 0,
  balloons: 0.5,
};
export const PLAIN_CHILD: DuelPlayer = {
  ...PLAIN_CASUAL,
  everyMs: 1800,
  accuracy: 0.5,
  weakShare: 0.6,
};

/** Guesses of the assessment (section 7, D5), to be fitted to what real players do. */
export const DECENT: DuelPlayer = { ...RETURNER, returns: [0.7, 0.95] };
export const TAPPING_CHILD: DuelPlayer = {
  everyMs: 1500,
  accuracy: 0.6,
  weakShare: 0.6,
  returns: [0.4, 0.75],
  reactMs: 800,
  balloons: 0.5,
};

/** The warnings the two shares are for, ms; a player who can miss still misses one in twenty however long she has. */
const RETURN_WARN_MS = [900, 1400] as const;
const RETURN_BEST = 0.95;

/** The chance she sends back a question with `warnMs` of warning. */
export function returnChance(p: Pick<DuelPlayer, 'returns'>, warnMs: number): number {
  const [a, b] = p.returns;
  const k = Math.max(0, (warnMs - RETURN_WARN_MS[0]) / (RETURN_WARN_MS[1] - RETURN_WARN_MS[0]));
  return Math.min(Math.max(b, RETURN_BEST), a + (b - a) * k);
}

export interface DuelTold {
  readonly won: boolean;
  readonly ms: number;
  readonly rounds: number;
  readonly hearts: number;
  readonly knockOuts: number;
  readonly returned: number;
  readonly landed: number;
}

const STEP_MS = 16;
const MAX_HP = 18;
/** After a knock-out his next round is this far off, ms. */
const RETRY_MS = 2500;

/** The fight at `stage` against `p`. */
export function playDuel(
  stage: number,
  p: DuelPlayer,
  seed = 1,
  kinds: readonly QuestionKind[] = ['throw', 'lunge'],
  capMs = 180000,
): DuelTold {
  let n = (seed * 7919 + stage * 104729) % 2147483647 || 1;
  const rng = (): number => (n = (n * 16807) % 2147483647) / 2147483647;
  let plan = planFor(stage);
  let s = newDuel(plan);
  let hp = MAX_HP;
  let hearts: number = HEALTH.hearts;
  let safeMs = 0;
  let mercy = true;
  let lowMs = 0;
  let willReturn = false;
  let throwAt = p.everyMs;
  let ms = 0;
  const told = { rounds: 0, knockOuts: 0, returned: 0, landed: 0 };

  const ctx = (): DuelCtx => ({ plan, hp, maxHp: MAX_HP, kinds, rng });
  const blow = (e: Extract<DuelEvent, { type: 'landed' }>): void => {
    if (e.stalled) return;
    told.landed++;
    if (safeMs > 0) return;
    safeMs = HEALTH.mercyMs;
    if (hearts > 1) return void (hearts -= 1);
    if (mercy && hp <= MAX_HP * MERCY.bossShare)
      return void ((mercy = false), (safeMs = MERCY.safeMs));
    if (sparesLast(s, plan)) return;
    hearts = 0;
  };
  const take = (r: DuelStep): void => {
    s = r.s;
    for (const e of r.events) {
      if (e.type === 'open') told.rounds++;
      if (e.type === 'returned') told.returned++;
      if (e.type === 'struck') hp -= e.damage;
      if (e.type === 'landed') blow(e);
      const gold = e.type === 'flight' || (e.type === 'windup' && e.q.kind === 'lunge');
      if (gold) willReturn = rng() < returnChance(p, e.q.warnMs);
    }
  };
  for (; ms < capMs && hp > 0; ms += STEP_MS) {
    safeMs -= STEP_MS;
    take(stepDuel(s, STEP_MS, ctx()));
    if (willReturn && goldUp(s) && s.ms >= Math.min(p.reactMs, s.lenMs - BEAT.perfectMs / 2)) {
      willReturn = false;
      take(answerDuel(s, goldLeftMs(s)));
    } else if (s.beat === 'flight' && s.ms >= s.lenMs) take(landDuel(s, ctx()));
    if (hearts === 0) {
      told.knockOuts++;
      plan = planFor(stage, told.knockOuts);
      hearts = HEALTH.hearts + plan.extraHearts;
      take(cancelDuel(s, RETRY_MS, plan));
      continue;
    }
    lowMs = hearts === 1 ? lowMs + STEP_MS : 0;
    if (lowMs >= HEART.lowFirstMs) {
      lowMs -= HEART.lowEveryMs;
      if (rng() < p.balloons) hearts = 2;
    }
    if (ms < throwAt || hp <= 0) continue;
    throwAt = ms + p.everyMs;
    // A throw while something is gold went at that.
    if (p.returns[1] > 0 && goldUp(s)) continue;
    if (rng() >= p.accuracy) continue;
    const h = hitDuel(s, { weak: rng() < p.weakShare }, ctx());
    hp -= h.damage;
    take(h);
  }
  return { won: hp <= 0, ms, hearts, ...told };
}
