/**
 * The duel as a pure state machine (unit-tested; no Phaser, no clock of its own):
 *   rest -> windup -> flight -> returned -> [rest -> next question] -> open -> recover -> rest
 * Each function takes a state and gives the next one with what happened on the way. A flight ends only
 * when it is answered or reported landed. One question at a time, so never two gold things in the air.
 */

import { BEAT, OPEN_MS } from './duel.data';
import type { Beat, DuelEvent, OpenWhy, Question, QuestionKind, ShieldState } from './duel.types';
import {
  crackShield,
  duelDamage,
  lastPair,
  plainScale,
  windowCap,
  windowRoom,
  windowSpent,
  type HitIn,
} from './duelHits';
import type { DuelPlan } from './ladder';

export interface DuelState {
  readonly beat: Beat;
  /** Into the beat, and how long it lasts, ms. */
  readonly ms: number;
  readonly lenMs: number;
  /** The question being asked, or the last one. */
  readonly q: Question | null;
  /** The kinds of the series under way (empty: the next rest ends with a new series). */
  readonly series: readonly QuestionKind[];
  readonly index: number;
  /** Of this series: returned, returned perfectly, and whether the one flying back now was perfect. */
  readonly returned: number;
  readonly perfects: number;
  readonly perfect: boolean;
  /** Questions and series asked, and windows opened, in the whole fight. */
  readonly asked: number;
  readonly seriesDone: number;
  readonly rounds: number;
  /** Throws sent back in the whole fight (a lunge is met by any hit on him, so it does not count), and whether she has thrown at him at all (him or his shield). */
  readonly sentBack: number;
  readonly engaged: boolean;
  /** Taken from him in this window. */
  readonly taken: number;
  /** The most this window may take. */
  readonly room: number;
  /** The fight's age, and its age at the last throw that hit him while he was shut, ms. */
  readonly ageMs: number;
  readonly plainAt: number;
  readonly shield: ShieldState;
}

/** What the rules must know from outside. */
export interface DuelCtx {
  readonly plan: DuelPlan;
  readonly hp: number;
  readonly maxHp: number;
  /** The kinds that are built (a lunge is asked only when its part is there). */
  readonly kinds: readonly QuestionKind[];
  rng(): number;
}

export interface DuelStep {
  readonly s: DuelState;
  readonly events: readonly DuelEvent[];
}

const NO_SERIES = { series: [], index: 0, returned: 0, perfects: 0, perfect: false } as const;

/** A fight about to begin. */
export function newDuel(plan: Pick<DuelPlan, 'shield'>): DuelState {
  return {
    beat: 'rest',
    ms: 0,
    lenMs: BEAT.firstRestMs,
    q: null,
    ...NO_SERIES,
    asked: 0,
    seriesDone: 0,
    rounds: 0,
    sentBack: 0,
    engaged: false,
    taken: 0,
    room: 0,
    ageMs: 0,
    plainAt: -Infinity,
    shield: { up: plan.shield, cracks: 0 },
  };
}

/** Something gold can be hit now: the thing in the air, or him before he lunges. */
export function goldUp(s: DuelState): boolean {
  return s.q?.kind === 'lunge' ? s.beat === 'windup' : s.beat === 'flight';
}

/** Time to the blow while something is gold, ms (Infinity when nothing is). */
export const goldLeftMs = (s: DuelState): number =>
  goldUp(s) ? Math.max(0, s.lenMs - s.ms) : Infinity;

/**
 * The kinds of a series: the fight's first question is always a throw; its second series, and every
 * series of three, has a lunge in it; the rest is chance.
 */
export function seriesFor(ctx: DuelCtx, seriesDone: number): QuestionKind[] {
  const kinds = ctx.plan.kinds.filter((k) => ctx.kinds.includes(k));
  const pick = (): QuestionKind => kinds[Math.floor(ctx.rng() * kinds.length)] ?? 'throw';
  const out = Array.from({ length: ctx.plan.questions }, pick);
  if (seriesDone === 0) out[0] = 'throw';
  if (!kinds.includes('lunge') || !kinds.includes('throw')) return out;
  if (seriesDone === 1 && !out.includes('lunge')) out[out.length - 1] = 'lunge';
  if (out.length < 3) return out;
  if (!out.includes('lunge')) out[out.length - 1] = 'lunge';
  if (!out.includes('throw')) out[0] = 'throw';
  return out;
}

const to = (s: DuelState, beat: Beat, lenMs: number, more: Partial<DuelState> = {}): DuelState => ({
  ...s,
  beat,
  ms: 0,
  lenMs,
  ...more,
});

/** Asks the next question of the series (a new series when there is none). */
function ask(s0: DuelState, ctx: DuelCtx): DuelStep {
  const s = s0.series.length > 0 ? s0 : { ...s0, series: seriesFor(ctx, s0.seriesDone) };
  const kind = s.series[s.index] ?? 'throw';
  const { warnMs, poseMs } = ctx.plan;
  const q: Question = { kind, warnMs, index: s.index, of: s.series.length, id: s.asked + 1 };
  const ms = kind === 'lunge' ? warnMs : poseMs;
  return {
    s: to(s, 'windup', ms, { q, asked: q.id, perfect: false }),
    events: [{ type: 'windup', q, ms }],
  };
}

/** The rest before the next round. */
function restMs(ctx: DuelCtx): number {
  return BEAT.restMs * (lastPair(ctx.hp, ctx.maxHp) ? ctx.plan.lastRest : 1);
}

/** The question is settled (`sinceMs` ago it was answered or landed): the next one, or the end of the series (at once when this was its `last`). */
function settled(s: DuelState, ctx: DuelCtx, sinceMs: number, last = false): DuelStep {
  if (!last && s.index + 1 < s.series.length)
    return {
      s: to(s, 'rest', Math.max(0, BEAT.betweenMs - sinceMs), { index: s.index + 1 }),
      events: [],
    };
  const all = s.returned === s.series.length;
  const done = { ...s, seriesDone: s.seriesDone + 1 };
  let why: OpenWhy | null = null;
  if (all) why = s.perfects > 0 ? 'perfect' : 'full';
  else if (ctx.plan.selfOpens) why = 'self';
  else if (s.returned > 0) why = 'partial';
  if (!why) return { s: to(done, 'rest', restMs(ctx) + ctx.plan.gloatMs, NO_SERIES), events: [] };
  const ms = OPEN_MS[why];
  const round = s.rounds + 1;
  const events: DuelEvent[] = [];
  if (s.shield.up) events.push({ type: 'shield', change: 'knocked', cracks: s.shield.cracks });
  events.push({ type: 'open', why, ms, round });
  const shield = { ...s.shield, up: false };
  const room = windowRoom(ctx.hp, ctx.maxHp);
  const window = { ...NO_SERIES, rounds: round, taken: 0, room, shield };
  return { s: to(done, 'open', ms, window), events };
}

/** The thing hits him in the face: his shield goes, and in the last stages a perfect one may finish him. */
function struck(s0: DuelState, ctx: DuelCtx): DuelStep {
  if (!s0.q) return { s: s0, events: [] };
  const ends = ctx.plan.perfectFinishes && s0.perfect && lastPair(ctx.hp, ctx.maxHp);
  const damage = ends ? windowCap(ctx.maxHp) : 0;
  const events: DuelEvent[] = [{ type: 'struck', q: s0.q, perfect: s0.perfect, damage }];
  if (s0.shield.up) events.push({ type: 'shield', change: 'knocked', cracks: s0.shield.cracks });
  const next = settled({ ...s0, shield: { ...s0.shield, up: false } }, ctx, s0.lenMs);
  // Nothing opens over a boss who has just been finished.
  return ends ? { s: next.s, events } : { s: next.s, events: [...events, ...next.events] };
}

function recover(s: DuelState, spent: boolean): DuelStep {
  const ms = BEAT.recoverMs;
  return { s: to(s, 'recover', ms), events: [{ type: 'recover', spent, ms }] };
}

/** What the end of the beat brings (a flight's end is not here: it is answered, or reported). */
function beatEnds(s: DuelState, ctx: DuelCtx): DuelStep {
  if (s.beat === 'rest') return ask(s, ctx);
  if (s.beat === 'returned') return struck(s, ctx);
  if (s.beat === 'open') return recover(s, false);
  if (s.beat === 'windup' && s.q) {
    const ms = s.q.kind === 'throw' ? s.q.warnMs : 0;
    return { s: to(s, 'flight', ms), events: [{ type: 'flight', q: s.q, ms }] };
  }
  if (s.beat === 'flight') return blowLands(s, ctx, true);
  const shield = { up: ctx.plan.shield, cracks: 0 };
  return {
    s: to(s, 'rest', restMs(ctx), { taken: 0, shield }),
    events: shield.up ? [{ type: 'shield', change: 'up', cracks: 0 }] : [],
  };
}

/** Moves the fight on by `dtMs`. A long frame passes through as many beats as it covers. */
export function stepDuel(s0: DuelState, dtMs: number, ctx: DuelCtx): DuelStep {
  let left = Math.max(0, dtMs);
  let s: DuelState = { ...s0, ageMs: s0.ageMs + left };
  const events: DuelEvent[] = [];
  while (s.beat !== 'over') {
    const end = s.lenMs + (s.beat === 'flight' ? BEAT.stallMs : 0);
    if (s.ms + left < end) return { s: { ...s, ms: s.ms + left }, events };
    left -= Math.max(0, end - s.ms);
    const next = beatEnds(s, ctx);
    s = next.s;
    events.push(...next.events);
    // A finishing blow is told before anything else happens.
    if (next.events.some((e) => e.type === 'struck' && e.damage > 0)) break;
  }
  return { s, events };
}

/**
 * The gold thing (or he, lunging) was hit: `leftMs` is the time to the blow (the machine's own when not
 * given). Nothing when no question is open. `early` lets a throw still in his hand be answered (a slow page).
 */
export function answerDuel(s: DuelState, leftMs = goldLeftMs(s), early = false): DuelStep {
  if (!s.q || !(goldUp(s) || (early && s.beat === 'windup'))) return { s, events: [] };
  const perfect = leftMs <= BEAT.perfectMs;
  const ms = perfect ? BEAT.perfectReturnMs : BEAT.returnMs;
  return {
    s: to(s, 'returned', ms, {
      perfect,
      returned: s.returned + 1,
      sentBack: s.sentBack + (s.q.kind === 'throw' ? 1 : 0),
      perfects: s.perfects + (perfect ? 1 : 0),
    }),
    events: [{ type: 'returned', q: s.q, perfect, ms }],
  };
}

function blowLands(s: DuelState, ctx: DuelCtx, stalled: boolean): DuelStep {
  if (s.beat !== 'flight' || !s.q) return { s, events: [] };
  const next = settled(s, ctx, 0, ctx.plan.blowEnds);
  return { s: next.s, events: [{ type: 'landed', q: s.q, stalled }, ...next.events] };
}

/** The blow reached Granny (hit, spared or shielded alike). Nothing unless one was on its way. */
export const landDuel = (s: DuelState, ctx: DuelCtx): DuelStep => blowLands(s, ctx, false);

/** A hit on him, not on his shield: what it takes, and what it sets off. */
export function hitDuel(
  s0: DuelState,
  hit: HitIn,
  ctx: DuelCtx,
): DuelStep & { readonly damage: number } {
  if (s0.beat === 'over') return { s: s0, events: [], damage: 0 };
  const open = s0.beat === 'open';
  const plain = plainScale(s0.ageMs, s0.ageMs - s0.plainAt);
  const damage = duelDamage(hit, open, s0.taken, ctx.maxHp, s0.room, plain);
  const events: DuelEvent[] = [{ type: 'hit', open, weak: hit.weak, damage }];
  let s: DuelState = open
    ? { ...s0, engaged: true, taken: s0.taken + damage }
    : { ...s0, engaged: true, plainAt: hit.chunk === undefined ? s0.ageMs : s0.plainAt };
  const asked = s.q?.kind === 'lunge' ? goldUp(s) : s.beat === 'windup' || s.beat === 'flight';
  let next: DuelStep = { s, events: [] };
  if (open && windowSpent(s.taken, ctx.maxHp, s.room)) next = recover(s, true);
  // A lunge is answered by any hit on him; on a slow page a throw is too.
  else if (asked && (s.q?.kind === 'lunge' || ctx.plan.anyHitReturns))
    next = answerDuel(s, goldLeftMs(s), ctx.plan.anyHitReturns);
  s = next.s;
  return { s, events: [...events, ...next.events], damage };
}

/** A throw met his shield. It takes nothing from him. */
export function hitShieldDuel(s: DuelState): DuelStep {
  if (!s.shield.up || s.beat === 'over') return { s, events: [] };
  const { shield, change } = crackShield(s.shield);
  return {
    s: { ...s, shield, engaged: true },
    events: [{ type: 'shield', change, cracks: shield.cracks }],
  };
}

/** A retry or a gloat: the air is cleared and the next round starts after `restMsFor`. */
export function cancelDuel(s: DuelState, restMsFor: number, plan: DuelPlan): DuelStep {
  if (s.beat === 'over') return { s, events: [] };
  const shield = { up: plan.shield, cracks: 0 };
  return {
    s: to(s, 'rest', Math.max(0, restMsFor), { ...NO_SERIES, taken: 0, shield }),
    events: [{ type: 'cancel' }],
  };
}

/** The fight is over. */
export function endDuel(s: DuelState): DuelStep {
  return s.beat === 'over'
    ? { s, events: [] }
    : { s: to(s, 'over', 0), events: [{ type: 'over' }] };
}
