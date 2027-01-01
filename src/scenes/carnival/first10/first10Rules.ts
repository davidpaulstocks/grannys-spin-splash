/** FIRST TEN SECONDS as pure rules (unit-tested by `tests/unit/first10Rules.test.ts`): who gets it, the schedule, the chain boosts. */

import { CALM_FIRST10 } from '../calm/calm.data';
import { calmNow, pick } from '../calm/calmRules';
import { expressNow } from '../gardenlen/express';
import { EXPRESS_OPEN } from '../gardenlen/express.data';
import { FIRST10, FIRST10_ON, FIRST10_PLACE } from './first10.data';

/** Whether a scene of `placeId` opens the first-ten way: the kill switch, the Garden, a first-ever player, once a session. */
export function first10Eligible(
  placeId: string,
  firstLaunch: boolean,
  usedThisSession: boolean,
  on = FIRST10_ON,
): boolean {
  return on && placeId === FIRST10_PLACE && firstLaunch && !usedThisSession;
}

/** What the scene knows each frame. */
export interface First10View {
  /** Ms since the scene began. */
  readonly t: number;
  /** The player's own throws so far. */
  readonly shots: number;
  /** When the last MEGA throw left, ms (-Infinity before). */
  readonly lastMegaShotAt: number;
  /** When the surge ends, ms (0: none). */
  readonly surgeUntil: number;
}

export interface ChainBoost {
  readonly reachMul: number;
  readonly capBonus: number;
}

/** True while a throw now would be one of the MEGA ones. */
export function megaThrow(shots: number, t: number): boolean {
  if (calmNow()) return shots < EXPRESS_OPEN.megaThrows && expressNow(FIRST10_PLACE);
  return shots < FIRST10.mega.throws && t < FIRST10.mega.untilMs;
}

/** The chain's boost now: the MEGA throws' (and their chains' grace after the last), and the surge's, combined. */
export function chainBoost(v: First10View): ChainBoost {
  const m = FIRST10.mega;
  const mega =
    v.t < m.untilMs + m.graceMs && (megaThrow(v.shots, v.t) || v.t - v.lastMegaShotAt <= m.graceMs);
  const surge = v.t < v.surgeUntil;
  return {
    reachMul: Math.max(mega ? m.reachMul : 1, surge ? FIRST10.surge.reachMul : 1),
    capBonus: (mega ? m.capBonus : 0) + (surge ? FIRST10.surge.capBonus : 0),
  };
}

/** Wave 1's quota when the first ten seconds run (the opening lap's first wave only). */
export function wave1Quota(quota: number, inRound: number, round: number, active: boolean): number {
  return !calmNow() && active && inRound === 1 && round === 0
    ? Math.round(quota * FIRST10.wave1QuotaMul)
    : quota;
}

/** When the first level-up may play, ms of the level's clock (0: no wait). */
export function levelAt(active: boolean): number {
  return active ? FIRST10.levelAtMs : 0;
}

/** Whether the villain's warning should begin now: wave 1 cleared (and its wash done) a beat ago, or the latest time has come. */
export function villainDue(
  t: number,
  clearedAt: number | null,
  washing: boolean,
  levelUpAt: number | null = null,
): boolean {
  if (t >= pick(FIRST10.villainLatestMs, CALM_FIRST10.villainLatestMs)) return true;
  if (levelUpAt !== null && t - levelUpAt < FIRST10.levelMomentMs) return false;
  if (levelUpAt === null && t < FIRST10.levelAtMs + FIRST10.levelMomentMs) return false;
  return clearedAt !== null && !washing && t - clearedAt >= FIRST10.villainAfterClearMs;
}

/** The multiplier the `n`th stamped chain shows (n = 1 for the first): x2, x3 ... to the cap. */
export function stampMult(n: number): number {
  return Math.min(FIRST10.stamp.maxMult, Math.max(2, n + 1));
}

/** Whether a chain of `links` ended at `t` earns a stamp. */
export function stampable(links: number, t: number, sinceOwnShotMs: number): boolean {
  const s = FIRST10.stamp;
  return !calmNow() && links >= s.minLinks && t < s.untilMs && sinceOwnShotMs <= s.ownWindowMs;
}

/** The bonus gold of a stamped chain. */
export function stampGold(links: number, mult: number): number {
  return links * FIRST10.stamp.goldPerLink * mult;
}

/** The coins a stamp throws (`light`: a slow device gets half). */
export function stampCoins(mult: number, light: boolean): number {
  const s = FIRST10.stamp;
  const n = Math.min(s.coinsMax, s.coinsBase + s.coinsPerStep * (mult - 2));
  return light ? Math.max(2, Math.round(n / 2)) : n;
}

/** Whether wave 1 should be topped up with a fresh bunch now. */
export function refillDue(
  t: number,
  lastAt: number,
  wave: number,
  phase: string,
  thrown: number,
  quota: number,
  alive: number,
): boolean {
  const r = FIRST10.refill;
  return (
    !calmNow() &&
    wave === 1 &&
    phase === 'run' &&
    t < r.untilMs &&
    (t - lastAt >= r.gapMs || alive === 0) &&
    thrown >= quota &&
    alive < r.belowAlive
  );
}

/** Whether wave 1's end should be washed away now. */
export function wowDue(
  t: number,
  wave: number,
  thrown: number,
  quota: number,
  alive: number,
  done: boolean,
): boolean {
  const w = FIRST10.wow;
  return (
    !calmNow() &&
    !done &&
    wave === 1 &&
    t >= w.afterMs &&
    thrown >= quota &&
    alive > 0 &&
    alive <= w.aliveMax
  );
}

/** Whether the stretch is protected (no rush, no hand-over, no stickers) at `t`, until the villain's warning has played. */
export function quietAt(t: number, villainDone: boolean): boolean {
  return t < FIRST10.quietMs || (!villainDone && t < pick(FIRST10.endMs, CALM_FIRST10.endMs));
}

/** How the stamp looks `ageMs` into its life (null once it is over): scale, alpha, rise (px) and the count-up's share. */
export function stampLook(
  ageMs: number,
): { scale: number; alpha: number; rise: number; count: number } | null {
  const s = FIRST10.stamp;
  const outAt = s.inMs + s.holdMs;
  if (ageMs < 0 || ageMs >= outAt + s.outMs) return null;
  const count = 1 - Math.pow(1 - Math.min(1, ageMs / s.countMs), 2);
  if (ageMs < s.inMs) {
    const k = ageMs / s.inMs;
    // Back-out: past full size, then settling.
    const c = 2.2;
    const e = 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
    return { scale: Math.max(0, e), alpha: 1, rise: 0, count };
  }
  if (ageMs < outAt) return { scale: 1, alpha: 1, rise: 0, count };
  const k = (ageMs - outAt) / s.outMs;
  return { scale: 1 + 0.15 * k, alpha: 1 - k, rise: 60 * k * k, count: 1 };
}
