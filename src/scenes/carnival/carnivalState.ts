/** What a carnival run is: the counters the pieces share. */

import { WAVES_PER_ROUND } from './carnival.data';

export interface CarnivalState {
  gold: number;
  /** Gold won this round, for the results beat. */
  roundGold: number;
  /** Gold lost this round to thieves and missiles (so the results never claim more than the counter got). */
  roundLost: number;
  /** Times in a row the boss has got away here (each makes the next try a little gentler). */
  bossTries: number;
  runMs: number;
  round: number;
  kills: number;
  perfects: number;
  best: number;
  /** Milliseconds the world stands still (a hit-stop), and the slow-mo that follows a perfect. */
  freezeMs: number;
  slowMs: number;
  /** The world's speed while a pick holds it slow (0: the usual slow-mo). */
  slowScale: number;
  lastFreezeAt: number;
  mode: 'play' | 'results';
  live: boolean;
  /** Shots the player fired themselves this round (never the idle lure's): a padlock pays gold only after one. */
  ownShots: number;
  /** A musician is quiet for a moment after a boss's missile (by instrument slot). */
  silenceLeftMs: number;
  missilesTaken: number;
  /** Singers drenched to their showpiece, and ms since the round began (the story's clock). */
  drenches: number;
  roundMs: number;
  /** Waves cleared this lap (0 to 5): the padlocks light at a wave's clear (`waves/waveRules.ts`). */
  wavesCleared: number;
  /** The hint hand has pointed at a lit padlock (it does so once). */
  cageTaught: boolean;
  /** The cold open holds the stage (no first-shot gift, no wave). */
  coldOpenHolds: boolean;
  /** The power tier a lent blaster forces (0 when nothing is lent). */
  lendTier: number;
  /** What every payout is multiplied by (1; the flood makes it 3). */
  payMul: number;
  /** The wave of the lap now being played (1 to 5; 0 before the first). */
  waveInRound: number;
  /** The round clock, ms, when a set piece, big moment or boss was last out (the Gong keeps clear of them). */
  featureBusyAt: number;
  /** How big a hit looks: 1 with the starter, more with a rarer launcher (the shop sets it). */
  punch: number;
  /** The coin multiple of the launcher in hand: every payment is multiplied by it (the shop sets it; `shop/launcherEconomy.ts`). */
  coinMul: number;
  /** The world's purse (`shop/worldPurse.ts`), in prices: the bank it began with (below 0: not read yet) and play's raw pay; and the part coins carried. */
  purseFrom: number;
  purseRaw: number;
  purseCarry: number;
}

const FRESH_PURSE = { purseFrom: -1, purseRaw: 0, purseCarry: 0 } as const;

export function newCarnivalState(): CarnivalState {
  return {
    gold: 0,
    roundGold: 0,
    roundLost: 0,
    bossTries: 0,
    runMs: 0,
    round: 0,
    kills: 0,
    perfects: 0,
    best: 0,
    freezeMs: 0,
    slowMs: 0,
    slowScale: 0,
    lastFreezeAt: -Infinity,
    mode: 'play',
    live: false,
    ownShots: 0,
    silenceLeftMs: 0,
    missilesTaken: 0,
    drenches: 0,
    roundMs: 0,
    wavesCleared: 0,
    cageTaught: false,
    coldOpenHolds: false,
    lendTier: 0,
    payMul: 1,
    waveInRound: 0,
    featureBusyAt: -1e9,
    punch: 1,
    coinMul: 1,
    ...FRESH_PURSE,
  };
}

/**
 * A fresh round in the same run: the round's own counters start again. The round counter climbs only
 * after a won round: a lost boss is tried again at the same strength, never a harder one.
 */
export function startNextRound(s: CarnivalState, retry = false): void {
  if (!retry) s.round++;
  s.roundGold = 0;
  s.roundLost = 0;
  // A retry keeps the story's clock: the cage stays where it is, with the padlocks it has left.
  if (!retry) Object.assign(s, { roundMs: 0 }, FRESH_PURSE);
  s.featureBusyAt = -1e9;
  s.drenches = 0;
  s.ownShots = 0;
  // A lost boss replays the last wave: the earlier waves still count, so the padlocks come back quickly.
  s.wavesCleared = retry ? WAVES_PER_ROUND - 1 : 0;
}
