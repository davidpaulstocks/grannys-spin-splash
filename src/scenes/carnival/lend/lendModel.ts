/**
 * The Garden's boss fought with the lent launcher, on paper and with dice (pure, seeded, unit-tested):
 * the P4 gate ("boss 1 beaten inside the 12 s by the casual profile in 9 of 10 seeded runs"). Like the
 * scripted player of the PFT gate (`src/dev/pftGateRules.ts`) it presses every `everyMs`, takes its hands
 * off for `pauseMs` every `pauseEveryMs` (at a random point of that cycle when the boss lands), and each
 * press lands on him with chance `accuracy`, on his weak point with chance `weakShare`. Each landed throw
 * goes through the real boss rules: a quick lob's damage (`bossHitFor`, world 1's weak point always
 * open), the rubber band (`bandedDamage`) and the lend's own boost (`lentDamage`). It counts one bomb
 * a throw (OMEGA SOAKER throws a fan of five, so the game is if anything quicker).
 */

import { BODY_DAMAGE } from '../boss.data';
import { bossRowForPlace, journeyIndexOf } from '../bosses/placeBossRules';
import { bandedDamage, floorDue } from '../bosses/rubberBand';
import { worldNumber } from '../jeopardy/jeopardyRules';
import { reloadMsFor, pressFate } from '../skill/reloadRules';
import { LOB, bossHitFor, scaledHp } from '../skill/shotRules';
import { BOSS_INTRO_MS } from '../boss.data';
import { LEND } from './lend.data';
import { lendFloorDue, lentDamage } from './lendRules';

export interface LendPlayer {
  readonly everyMs: number;
  readonly accuracy: number;
  readonly weakShare: number;
  readonly pauseMs: number;
  readonly pauseEveryMs: number;
}

/** The plan's casual player as the PFT gate plays it (`CASUAL`) with the paper model's weak-point share (`CASUAL_LOB`). */
export const LEND_CASUAL: LendPlayer = {
  everyMs: 1200,
  accuracy: 0.65,
  weakShare: 0.7,
  pauseMs: 2500,
  pauseEveryMs: 20000,
};

/** The child-lob player: a throw every 1.8 s, half on him. */
export const LEND_CHILD: LendPlayer = {
  everyMs: 1800,
  accuracy: 0.5,
  weakShare: 0.6,
  pauseMs: 2500,
  pauseEveryMs: 20000,
};

export interface LendFight {
  /** From his appearance to his fall, ms (null: not beaten while the launcher was held). */
  readonly beatenAtMs: number | null;
  /** From the loan's start to his fall, ms (null as above). */
  readonly sinceLendMs: number | null;
  readonly throws: number;
  readonly landed: number;
}

/** Seeded random numbers (mulberry32), the same generator the PFT gate uses. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STEP_MS = 10;
/** A bomb takes about this long to reach him, ms. */
const FLIGHT_MS = 250;

/** The boss of `placeId` (the Garden's by default) fought by `p` with the lent launcher, dice from `seed`. */
export function lendFight(p: LendPlayer, seed: number, placeId = 'garden', lend = true): LendFight {
  const rand = rng(seed);
  const row = bossRowForPlace(placeId);
  const world = worldNumber(placeId);
  const maxHp = scaledHp(row.hp, journeyIndexOf(placeId));
  const reload = reloadMsFor('triple');
  const cycle = p.pauseEveryMs + p.pauseMs;
  const pauseAt = rand() * cycle;
  let nextPress = rand() * p.everyMs;
  let readyAt = 0;
  let hp = maxHp;
  let lastBand = -Infinity;
  let lastLend = -Infinity;
  const lendFrom = LEND.landAfterMs;
  const lendTo = lendFrom + LEND.ms;
  const flying: number[] = [];
  const out = { throws: 0, landed: 0 };
  for (let t = 0; t < lendTo; t += STEP_MS) {
    const inPause = (t + pauseAt) % cycle >= p.pauseEveryMs;
    if (t >= nextPress) {
      nextPress = t + p.everyMs;
      if (!inPause && pressFate(t, readyAt) === 'throw') {
        readyAt = t + reload;
        out.throws++;
        if (rand() < p.accuracy) flying.push(t);
      }
    }
    while (flying.length > 0 && (flying[0] as number) + FLIGHT_MS <= t) {
      flying.shift();
      const fightMs = t - BOSS_INTRO_MS;
      if (fightMs < 0) continue; // still landing: he cannot be hurt yet
      out.landed++;
      const weak = rand() < p.weakShare;
      const r = bossHitFor(weak, weak ? 1 : BODY_DAMAGE, true, LOB);
      const bandOk = floorDue(fightMs, lastBand);
      if (bandOk) lastBand = fightMs;
      let dmg = bandedDamage(r.damage, fightMs, maxHp, world, bandOk);
      if (lend && t >= lendFrom) {
        const ok = lendFloorDue(fightMs, lastLend);
        if (ok) lastLend = fightMs;
        dmg = lentDamage(dmg, maxHp, ok);
      }
      hp -= dmg;
      if (hp <= 0) return { beatenAtMs: t, sinceLendMs: t - lendFrom, ...out };
    }
  }
  return { beatenAtMs: null, sinceLendMs: null, ...out };
}
