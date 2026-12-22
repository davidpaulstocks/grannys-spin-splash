/** What a carnival run is: the counters the pieces share. */

export interface CarnivalState {
  gold: number;
  /** Gold won this round, for the results beat. */
  roundGold: number;
  runMs: number;
  round: number;
  kills: number;
  perfects: number;
  best: number;
  /** Milliseconds the world stands still (a hit-stop), and the slow-mo that follows a perfect. */
  freezeMs: number;
  slowMs: number;
  lastFreezeAt: number;
  mode: 'play' | 'results';
  live: boolean;
  /** A musician is quiet for a moment after a boss's missile (by instrument slot). */
  silenceLeftMs: number;
  missilesTaken: number;
  /** Singers drenched to their showpiece, and ms since the round began (the story's clock). */
  drenches: number;
  roundMs: number;
  /** The hint hand has pointed at a lit padlock (it does so once). */
  cageTaught: boolean;
  /** The cold open holds the stage (no first-shot gift, no wave). */
  coldOpenHolds: boolean;
  /** The power tier a lent blaster forces (0 when nothing is lent). */
  lendTier: number;
  /** What every payout is multiplied by (1; the flood makes it 3). */
  payMul: number;
}

export function newCarnivalState(): CarnivalState {
  return {
    gold: 0,
    roundGold: 0,
    runMs: 0,
    round: 0,
    kills: 0,
    perfects: 0,
    best: 0,
    freezeMs: 0,
    slowMs: 0,
    lastFreezeAt: -Infinity,
    mode: 'play',
    live: false,
    silenceLeftMs: 0,
    missilesTaken: 0,
    drenches: 0,
    roundMs: 0,
    cageTaught: false,
    coldOpenHolds: false,
    lendTier: 0,
    payMul: 1,
  };
}

/** A fresh round in the same run: the round counter climbs and the round's own counters start again. */
export function startNextRound(s: CarnivalState): void {
  s.round++;
  s.roundGold = 0;
  s.roundMs = 0;
  s.drenches = 0;
}
