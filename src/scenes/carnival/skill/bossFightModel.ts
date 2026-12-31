/**
 * A boss fight played on paper (pure, deterministic, unit-tested): the real boss row of a place (its
 * hit points, its three phases' rest and wind-up, the slow first aimed throw of the first worlds), the
 * real guard windows, reload and damage rules, against a player profile: a tap-spammer who taps as
 * fast as a child can, or a decent drawn-back player. It counts the expected damage of every throw
 * (no dice), so the time to beat him is the same every run. It knows nothing of moving or dodging:
 * accuracy and the share of hits on the weak point stand for all of that. It plays the boss's rubber
 * band (`bosses/rubberBand.ts`) unless told not to, and the first worlds' always-open weak point.
 */

import { BODY_DAMAGE, type BossPhase } from '../boss.data';
import { phaseIndex } from '../bossRules';
import { bossRowForPlace, journeyIndexOf } from '../bosses/placeBossRules';
import { bandedDamage, floorDue } from '../bosses/rubberBand';
import { aimAllowed, aimedFor, attackPace, tierFor, worldNumber } from '../jeopardy/jeopardyRules';
import type { LauncherId } from '../launchers/launcher.types';
import {
  guardOpenIn,
  guardReset,
  guardThrown,
  guardWindup,
  openMsFor,
  pressFate,
  reloadMsFor,
} from './reloadRules';
import { LOB, bossGoldScale, bossHitFor, pulledShot, scaledHp, type Shot } from './shotRules';
import { LUNGE } from '../bigattack/bigAttack.data';
import {
  NO_BIG,
  bigDue,
  bigTierFor,
  counterBonus,
  windupMs,
  type BigLog,
} from '../bigattack/bigAttackRules';
import { ARCHETYPES } from '../launchers/launcher.data';
import { burstCount } from '../launchers/launcherRules';
import { HitWindow, hasWindow, paceHpScale } from '../bosspace/bossPaceRules';
import { scareBigAt, scareDamage } from '../scarebig/scareBigRules';

export interface PlayerProfile {
  readonly name: string;
  /** Taps (or begins a drag-back) this often, ms. */
  readonly everyMs: number;
  /** Drags back (true) or only taps (false). */
  readonly pulls: boolean;
  /** The pull it releases with, and the share released on the ready ring (a PERFECT). */
  readonly power: number;
  readonly perfectShare: number;
  /** The share of throws that land on the boss, and of those the share on his weak point (the lock-on aims there). */
  readonly accuracy: number;
  readonly weakShare: number;
}

/** A child tapping all over the boss, six taps a second. */
export const TAP_SPAMMER: PlayerProfile = {
  name: 'tap-spam',
  everyMs: 170,
  pulls: false,
  power: 0,
  perfectShare: 0,
  accuracy: 0.85,
  weakShare: 0.85,
};

/** A decent drawn-back player: one throw a second, most pulled well, a third on the ready ring. */
export const SKILLED: PlayerProfile = {
  name: 'skilled',
  everyMs: 1000,
  pulls: true,
  power: 0.85,
  perfectShare: 0.35,
  accuracy: 0.9,
  weakShare: 0.85,
};

/** A casual drawn-back player: a pull every 1.5 s, middling power, often off the weak point. */
export const CASUAL_PULL: PlayerProfile = {
  name: 'casual-pull',
  everyMs: 1500,
  pulls: true,
  power: 0.6,
  perfectShare: 0.1,
  accuracy: 0.7,
  weakShare: 0.6,
};

/** A casual player who only lobs: one quick throw every 1.2 s, 65% of them on him. */
export const CASUAL_LOB: PlayerProfile = {
  name: 'casual-lob',
  everyMs: 1200,
  pulls: false,
  power: 0,
  perfectShare: 0,
  accuracy: 0.65,
  weakShare: 0.7,
};

/** A young child lobbing: one throw every 1.8 s, half of them on him. */
export const CHILD_LOB: PlayerProfile = {
  name: 'child-lob',
  everyMs: 1800,
  pulls: false,
  power: 0,
  perfectShare: 0,
  accuracy: 0.5,
  weakShare: 0.6,
};

export interface FightResult {
  /** Time from the start of the fight (after his landing) until he is beaten, ms (`capMs` if never). */
  readonly ms: number;
  readonly throws: number;
  readonly attacks: number;
  /** Bombs aimed at Granny in that time (what can cost hearts). */
  readonly aimedBombs: number;
  /** Gold from hits on him (not his payout for being beaten). */
  readonly gold: number;
  /** His big attacks (lunges and fast shots): how many came, how many were countered, how many landed (a heart each). */
  readonly big: number;
  readonly countered: number;
  readonly bigLanded: number;
  readonly hp: number;
}

const STEP_MS = 10;
const FIRST_ATTACK_MS = 1200;
/** A bomb takes about this long to reach him, ms. */
const FLIGHT_MS = 250;
const WEAK_GOLD = 30;
const BODY_GOLD = 4;

/** A launcher as a fight feels it: its bombs that meet him, its reload, and what each hit is multiplied by (`launchers/held/`). */
export interface FightLauncher {
  readonly bolts: number;
  readonly reloadMs: number;
  readonly scale: number;
}

/** Expected damage and gold of one throw that lands with the guard `open`. */
function throwValue(
  p: PlayerProfile,
  open: boolean,
  launcher: LauncherId,
  held: FightLauncher | null,
): { dmg: number; gold: number } {
  const bolts = (shot: Shot): number =>
    held ? held.bolts * held.scale : burstCount(ARCHETYPES[launcher], shot.power);
  const mix: [Shot, number][] = p.pulls
    ? [
        [pulledShot(1), p.perfectShare],
        [pulledShot(Math.min(0.96, p.power)), 1 - p.perfectShare],
      ]
    : [[LOB, 1]];
  let dmg = 0;
  let gold = 0;
  for (const [shot, share] of mix) {
    const w = bossHitFor(true, 1, open, shot);
    const b = bossHitFor(false, BODY_DAMAGE, open, shot);
    const n = share * bolts(shot);
    dmg += n * (p.weakShare * w.damage + (1 - p.weakShare) * b.damage);
    const wg = w.weak ? WEAK_GOLD * bossGoldScale(shot) : BODY_GOLD;
    gold += n * (p.weakShare * wg + (1 - p.weakShare) * BODY_GOLD);
  }
  return { dmg: dmg * p.accuracy, gold: gold * p.accuracy };
}

/** The boss of `placeId` fought by `p` with launcher engine `launcher`. */
export function fightBoss(
  placeId: string,
  p: PlayerProfile,
  launcher: LauncherId = 'bomb',
  capMs = 300000,
  band = true,
  pace = true,
  scareBig = true,
  held: FightLauncher | null = null,
): FightResult {
  const row = bossRowForPlace(placeId);
  const index = journeyIndexOf(placeId);
  const world = worldNumber(placeId);
  const tier = tierFor(world, false);
  const maxHp = scaledHp(row.hp, index);
  const reload = held?.reloadMs ?? reloadMsFor(launcher);
  const openMs = openMsFor(index);
  let hp = maxHp;
  let guard = guardReset(FIRST_ATTACK_MS);
  let attackAt = FIRST_ATTACK_MS;
  let tellLeft = 0;
  let tellPhase = 0;
  let aimNow = false;
  let aimedYet = false;
  let readyAt = 0;
  let nextPress = 0;
  let buffered = -1;
  const landings: number[] = [];
  const out = { throws: 0, attacks: 0, aimedBombs: 0, gold: 0, big: 0, countered: 0, bigLanded: 0 };
  const bigTier = bigTierFor(world);
  let log: BigLog = NO_BIG;
  /** A big attack winding up: when its wind-up ends, and when it is all over. */
  let bigWindEnd = -1;
  let bigEnd = -1;
  let lastFloor = -Infinity;
  // The first bosses' pace (`bosspace/`): a hit counts 1 / hpScale, and the hit window when hits are few.
  const hpK = pace ? paceHpScale(world) : 1;
  const win = new HitWindow(pace && hasWindow(world));
  const big = scareBig && scareBigAt(placeId);
  let hitAcc = 0;
  for (let t = 0; t < capMs; t += STEP_MS) {
    const pi = phaseIndex(hp, maxHp, row.phases);
    const phase = row.phases[pi] as BossPhase;
    if (bigWindEnd >= 0) {
      // Not stopped in time: it lands (a heart), and his weak point opens after it.
      if (t >= bigWindEnd) {
        out.bigLanded++;
        guard = guardThrown(guard, bigEnd, openMs);
        bigWindEnd = -1;
      }
    } else if (tellLeft > 0) {
      tellLeft -= STEP_MS;
      if (tellLeft <= 0) {
        guard = guardThrown(guard, t, openMs);
        out.attacks++;
        if (aimNow) out.aimedBombs += aimedFor(tier, tellPhase);
      }
    } else if (t >= attackAt && t >= bigEnd && bigDue(bigTier, log, t)) {
      const kind = bigDue(bigTier, log, t) ?? 'lunge';
      const wind = windupMs(bigTier, kind);
      bigWindEnd = t + wind;
      bigEnd = t + wind + (kind === 'lunge' ? LUNGE.diveMs + LUNGE.backMs : 300);
      log = { count: log.count + 1, lastEndMs: bigEnd };
      out.big++;
      attackAt = bigEnd + phase.gapMs;
      guard = guardWindup(guard, t);
    } else if (t >= attackAt && t >= bigEnd) {
      aimNow = aimedFor(tier, pi) > 0 && aimAllowed(t + phase.tellMs);
      const pace = attackPace(world, phase.tellMs, aimNow && !aimedYet);
      if (aimNow) aimedYet = true;
      tellLeft = pace.tellMs;
      tellPhase = pi;
      attackAt = t + phase.gapMs + pace.tellMs;
      guard = guardWindup(guard, t);
    }
    // The player presses; a press the reload ignores is lost, one in its last moment is kept.
    if (t >= nextPress) {
      nextPress = t + p.everyMs;
      const fate = pressFate(t, readyAt);
      if (fate === 'throw') landings.push(t);
      else if (fate === 'buffer') buffered = readyAt;
      if (fate === 'throw') readyAt = t + reload;
    }
    if (buffered >= 0 && t >= buffered) {
      landings.push(t);
      readyAt = t + reload;
      buffered = -1;
    }
    while (landings.length > 0 && (landings[0] as number) + FLIGHT_MS <= t) {
      landings.shift();
      out.throws++;
      const open = guardOpenIn(guard, t, world);
      const v = throwValue(p, open, launcher, held);
      // The band floors each landed throw (not a lob his guard tinks) and grows with the fight's age.
      const floorOk = band && (open || p.pulls) && floorDue(t, lastFloor);
      if (floorOk) lastFloor = t;
      const hit = v.dmg / Math.max(1e-6, p.accuracy);
      const dealt = band ? p.accuracy * bandedDamage(hit, t, maxHp, world, floorOk) : v.dmg;
      const took = (dealt / hpK) * win.damageMul(t);
      hp -= big ? p.accuracy * scareDamage(took / p.accuracy, maxHp) : took;
      hitAcc += p.accuracy;
      if (hitAcc >= 1) {
        hitAcc -= 1;
        win.hit(t);
      }
      // A drawn-back throw landing while he winds up a big attack stops it: a counter, big damage, his weak point open.
      if (bigWindEnd >= 0 && p.pulls) {
        hp -= big ? scareDamage(counterBonus(v.dmg), maxHp) : counterBonus(v.dmg);
        out.countered++;
        guard = guardThrown(guard, t, openMs);
        bigWindEnd = -1;
        bigEnd = t;
        log = { ...log, lastEndMs: t };
        attackAt = t + phase.gapMs;
      }
      out.gold += v.gold;
    }
    win.step(t, true);
    if (hp <= 0) return { ms: t, ...out, gold: Math.round(out.gold), hp: maxHp };
  }
  return { ms: capMs, ...out, gold: Math.round(out.gold), hp: maxHp };
}
