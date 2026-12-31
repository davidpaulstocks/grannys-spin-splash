/**
 * Boss framework data. A boss is a row: which painted creature, how many weak-point hits it takes,
 * where its weak point is, and three phases that change how it attacks. Adding a boss is one row
 * here plus a `boss_*` row in targets.data.ts for its picture. Nothing a boss does ever ends the run.
 */

import { rescueMs } from '../../phone1/handover';
import type { BehaviourId } from './targets.data';

/** missile patterns: volley aims a run of shots at the blaster; fan a spread downward; rain falls from above; ring spreads from the boss. */
export type AttackId = 'volley' | 'fan' | 'rain' | 'ring';

export interface BossAttack {
  readonly id: AttackId;
  readonly count: number;
  readonly speed: number;
}

export interface BossPhase {
  /** The phase begins when health falls to this share or below (1 for the first). */
  readonly fromShare: number;
  /** Scales the boss's sway speed. */
  readonly moveScale: number;
  /** Rest between attacks, ms. */
  readonly gapMs: number;
  /** The warning before each attack, ms. */
  readonly tellMs: number;
  readonly attacks: readonly BossAttack[];
}

export interface BossDefRow {
  readonly id: string;
  /** The `boss_*` row of targets.data.ts that draws it. */
  readonly defId: string;
  readonly name: string;
  /** Weak-point hits to beat it. */
  readonly hp: number;
  /** The weak point, as shares of the picture's size from its centre, and its radius share. */
  readonly weak: { readonly x: number; readonly y: number; readonly r: number };
  readonly phases: readonly BossPhase[];
  readonly behaviour: BehaviourId;
}

export const BOSS_HP_PER_ROUND = 10;
/** After a boss gets away, the next try has this share fewer hit points per try, never under the floor. */
export const BOSS_MERCY_PER_TRY = 0.25;
export const BOSS_MERCY_FLOOR = 0.5;
/** A hit off the weak point still hurts (half a bullseye, so every splash moves his bar), with big feedback. */
export const BODY_DAMAGE = 0.5;
/** Tell, intro and defeat timings, ms. */
/** The boss's entrance (he cannot be hurt yet; throws at him still splash and pay): 2,400 until playtest 25f, where a player left as the boss came in; at most 2.5 s for ages 4 to 8. */
export const BOSS_INTRO_MS = 1800;
/** His fall after the last hit (2,600 until playtest 25f, where a player left in the 8 s from his fall to the next world). */
export const BOSS_DEFEAT_MS = 2000;
export const RESCUE_MS = rescueMs(2600);
/** A boss that is not beaten in this long gives up and floats away, ms. */
export const BOSS_GIVE_UP_MS = 42000;
/** Missiles: size px, hit radius px, gold for shooting one down, coin cost if it lands (share of counter, floor). */
export const MISSILE_SIZE = 54;
export const MISSILE_HIT_RADIUS = 38;
export const MISSILE_GOLD = 8;
export const MISSILE_COST_SHARE = 0.03;
export const MISSILE_COST_FLOOR = 20;
/** A round's losses (thieves and missiles) never take more than this share of the counter. */
export const ROUND_LOSS_CAP_SHARE = 0.25;
export const MISSILE_CAP = 16;
/** A landed missile silences a musician instead on every Nth hit, for this long, ms. */
export const SILENCE_EVERY = 2;
export const SILENCE_MS = 2200;
/** Missiles land (cost something) when they pass this far down. */
export const MISSILE_LAND_STRIP_PX = 70;
export const BOSS_COIN_SHOWER = 46;
/** Gold for a body hit off the weak point. */
export const BOSS_BODY_GOLD = 4;
export const BOSS_GOLD_PAYOUT = 900;

const PHASES: readonly BossPhase[] = [
  {
    fromShare: 1,
    moveScale: 1,
    gapMs: 2600,
    tellMs: 800,
    attacks: [
      { id: 'volley', count: 3, speed: 330 },
      { id: 'rain', count: 5, speed: 260 },
    ],
  },
  {
    fromShare: 0.66,
    moveScale: 1.4,
    gapMs: 2000,
    tellMs: 650,
    attacks: [
      { id: 'fan', count: 5, speed: 340 },
      { id: 'volley', count: 5, speed: 400 },
      { id: 'rain', count: 8, speed: 300 },
    ],
  },
  {
    fromShare: 0.33,
    moveScale: 1.9,
    gapMs: 1500,
    tellMs: 480,
    attacks: [
      { id: 'ring', count: 10, speed: 280 },
      { id: 'fan', count: 7, speed: 400 },
      { id: 'volley', count: 7, speed: 460 },
    ],
  },
];

export const BOSS_DEFS: readonly BossDefRow[] = [
  {
    id: 'knickers',
    defId: 'boss_bloomers',
    name: 'Big Bloomers',
    hp: 26,
    weak: { x: 0, y: -0.12, r: 0.1 },
    phases: PHASES,
    behaviour: 'hover',
  },
  {
    id: 'dragon',
    defId: 'boss_dragon',
    name: 'Baby Dragon',
    hp: 30,
    weak: { x: 0.05, y: -0.05, r: 0.1 },
    phases: PHASES,
    behaviour: 'hover',
  },
  {
    id: 'chest',
    defId: 'boss_chest',
    name: 'Treasure Chest',
    hp: 34,
    weak: { x: 0, y: 0.02, r: 0.11 },
    phases: PHASES,
    behaviour: 'hover',
  },
  {
    id: 'crab',
    defId: 'boss_crab',
    name: 'Crab King',
    hp: 38,
    weak: { x: 0, y: -0.02, r: 0.11 },
    phases: PHASES,
    behaviour: 'hover',
  },
];

/** The rest of a fight's times, ms. */
export const BOSS_TIMES = {
  firstAttackMs: 1200,
  downShoutMs: 1500,
  /** A retried phase leaves at least this much of the boss's patience. */
  retryPatienceMs: 20000,
  /** A boss who has waited too long leaves: how long his going takes, and how fast he rises, px a second. */
  leaveMs: 1100,
  leavePxS: 900,
} as const;
