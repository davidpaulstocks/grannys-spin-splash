/** The Great Gong's pure rules: when one may come, how big and how slow it is, where it flies, and who its shockwave knocks. */

import type { Rng } from '../behaviours';
import { WAVE_MS, WAVES_PER_ROUND } from '../carnival.data';
import type { Pt, Zone } from '../rails/railRules';
import { planClear, planSwoop, swoopAt, type SwoopBox, type SwoopPlan } from '../rails/swoopRules';
import { LANE_TRIES, WIN_PAY_PER_PLACE } from '../rails/swoop.data';
import {
  GG_AFTER_SWOOPER_MS,
  GG_CLEAR_OF_FEATURE_MS,
  GG_BEFORE_BOSS_MS,
  GG_DURATION_S,
  GG_FIRST_AFTER_WAVES,
  GG_FIRST_DELAY_MS,
  GG_GAP_MS,
  GG_HIT_MIN_R,
  GG_HIT_SCALE,
  GG_HUM_EASE_FROM,
  GG_HUM_FULL_AT,
  GG_KNOCK_MAX,
  GG_PAY,
  GG_PLAN_SCALE,
  GG_R_MAX,
  GG_R_MIN,
  GG_R_SHARE,
  GG_RIPPLE_MAX_MS,
  GG_RIPPLE_SPEED,
  GG_WAVE_INTRO_MS,
} from './greatGong.data';

const between = (rng: Rng, lo: number, hi: number): number => lo + (hi - lo) * rng();

/** What the director knows when it asks whether a gong may start its warning. */
export interface GongGate {
  /** Ms of this round's play (the wave clock). */
  readonly roundMs: number;
  /** The boss or the cage's last stand has the stage. */
  readonly retreat: boolean;
  /** The round is being played (not the results beat) and the cold open has let go. */
  readonly playing: boolean;
  /** A boss-like target is on the wall. */
  readonly bossOnWall: boolean;
  /** Swoopers in the air, and ms since the last one left. */
  readonly swoopers: number;
  readonly sinceSwooperMs: number;
  /** A gong is already up. */
  readonly gongUp: boolean;
  /** The wave being played is the one this world's plan gives the Gong (undefined: the old rule, by the round's clock). */
  readonly inPlannedWave?: boolean;
  /** Ms since a set piece, a big moment or a boss was last out (undefined: not known). */
  readonly sinceFeatureMs?: number;
}

/** Whole waves played this round. */
export const wavesDone = (roundMs: number): number => Math.floor(Math.max(0, roundMs) / WAVE_MS);

/** True in the first moments of a wave (its banner and the burst of new targets). */
export const inWaveIntro = (roundMs: number): boolean =>
  roundMs >= 0 && roundMs % WAVE_MS < GG_WAVE_INTRO_MS;

/** True once the round is close to its boss (the last wave's tail). */
export const nearBoss = (roundMs: number): boolean =>
  roundMs >= WAVE_MS * WAVES_PER_ROUND - GG_BEFORE_BOSS_MS;

/** Whether this round has gone far enough for the first gong of a run (after wave two). */
export const armsAt = (roundMs: number): boolean => wavesDone(roundMs) >= GG_FIRST_AFTER_WAVES;

/** Whether a gong's warning may start now: never in the boss, the cage, a wave's intro, near the boss, with a swooper about, or with a gong up. */
export function mayStart(g: GongGate): boolean {
  if (!g.playing || g.retreat || g.bossOnWall || g.gongUp) return false;
  if (g.swoopers > 0 || g.sinceSwooperMs < GG_AFTER_SWOOPER_MS) return false;
  if (g.sinceFeatureMs !== undefined && g.sinceFeatureMs < GG_CLEAR_OF_FEATURE_MS) return false;
  if (g.inPlannedWave !== undefined) return g.inPlannedWave;
  return !inWaveIntro(g.roundMs) && !nearBoss(g.roundMs);
}

/** Ms of live play from arming to the first gong, and from one gong to the next. */
export const firstDelayMs = (rng: Rng): number =>
  between(rng, GG_FIRST_DELAY_MS[0], GG_FIRST_DELAY_MS[1]);
export const nextGapMs = (rng: Rng): number => between(rng, GG_GAP_MS[0], GG_GAP_MS[1]);

/** The gong's size unit R for a playfield `w` by `h`. */
export const gongRadius = (w: number, h: number): number =>
  Math.max(GG_R_MIN, Math.min(GG_R_MAX, Math.min(w, h) * GG_R_SHARE));

/** The hit radius: anywhere on its face, never under the phone-friendly floor. */
export const gongHitRadius = (r: number): number => Math.max(GG_HIT_MIN_R, r * GG_HIT_SCALE);

/** The gold lump for a strike at place `idx`. */
export const gongPay = (idx: number): number => Math.round(GG_PAY * (1 + WIN_PAY_PER_PLACE * idx));

/** How loud the hum is `u` (0 to 1) of the way across: it builds as the gong comes on and eases off as it leaves. */
export function humLevel(u: number): number {
  const v = Math.max(0, Math.min(1, u));
  const up = Math.min(1, v / GG_HUM_FULL_AT);
  const down = v <= GG_HUM_EASE_FROM ? 1 : Math.max(0, (1 - v) / (1 - GG_HUM_EASE_FROM));
  return up * up * (3 - 2 * up) * down;
}

/**
 * A clear, slow, gentle crossing (a sine or a dive: nothing that loops) for a gong of disc radius
 * `r`, its feet above `floorY`; null when the stage has no room. The lane is planned for the whole
 * carved frame.
 */
export function planGong(
  idx: number,
  box: SwoopBox,
  edge: { left: number; right: number },
  zones: readonly Zone[],
  rng: Rng,
  floorY: number,
): SwoopPlan | null {
  const r = gongRadius(box.right - box.left, box.bottom - box.top);
  // A swooper's lane may reach 0.7 radii from the top; the whole carved stand is taller, so keep its top on screen.
  const roomy: SwoopBox = { ...box, top: box.top + r * GG_PLAN_SCALE * 0.4 };
  for (let i = 0; i < LANE_TRIES; i++) {
    const dir: 1 | -1 = rng() < 0.5 ? -1 : 1;
    const kind = rng() < 0.5 ? 'sine' : 'dive';
    const plan = planSwoop(kind, dir, roomy, edge, idx, r * GG_PLAN_SCALE, rng, floorY);
    if (!plan) continue;
    const slow: SwoopPlan = {
      ...plan,
      amp: plan.amp * 0.6,
      cycles: 0.75 + 0.5 * rng(),
      durS: between(rng, GG_DURATION_S[0], GG_DURATION_S[1]),
    };
    if (planClear(slow, zones, edge)) return slow;
  }
  return null;
}

/** The size unit R of a plan (the plan's radius covers the whole stand). */
export const discRadius = (plan: SwoopPlan): number => plan.r / GG_PLAN_SCALE;

/** Where the gong is `u` of the way across. */
export const gongAt = (plan: SwoopPlan, u: number): Pt => swoopAt(plan, u);

/** A target the shockwave may reach. */
export interface Knockable {
  readonly x: number;
  readonly y: number;
  readonly solid: boolean;
  readonly isBoss: boolean;
}

/** One knock: which target, when (ms after the strike) and the push direction (away from the gong). */
export interface Knock {
  readonly index: number;
  readonly delayMs: number;
  readonly dx: number;
  readonly dy: number;
}

/** The shockwave: the solid, non-boss targets nearest the gong first, at most `GG_KNOCK_MAX`, in a ripple moving outward. */
export function knockPlan(targets: readonly Knockable[], origin: Pt): Knock[] {
  const reach = targets
    .map((t, index) => ({ t, index, d: Math.hypot(t.x - origin.x, t.y - origin.y) }))
    .filter((e) => e.t.solid && !e.t.isBoss)
    .sort((a, b) => a.d - b.d)
    .slice(0, GG_KNOCK_MAX);
  return reach.map((e) => {
    const len = e.d || 1;
    return {
      index: e.index,
      delayMs: Math.min(GG_RIPPLE_MAX_MS, (e.d / GG_RIPPLE_SPEED) * 1000),
      dx: e.d ? (e.t.x - origin.x) / len : 0,
      dy: e.d ? (e.t.y - origin.y) / len : -1,
    };
  });
}
