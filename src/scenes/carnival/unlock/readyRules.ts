/**
 * When a full bar opens (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md 4.2; unit-tested with the rest of the
 * moment's rules, which re-export it): read at start-up by the shop's READY gate, so it is kept apart
 * from `unlockRules.ts`, whose other rules arrive with the moment in the late chunk (`late/`).
 */

import { READY } from './shared.data';

/** How a prize was opened: by the player's shot, from the pouch on an empty wall, from the pouch after the wait, or by a tap on the buy button. */
export type OpenedBy = 'shot' | 'empty' | 'wait' | 'tap';

/** What the READY rule reads each frame. */
export interface ReadyAsk {
  readonly full: boolean;
  /** Something has the stage (or, upright, the boss's bar has the bar's place). */
  readonly busy: boolean;
  /** Since the last purchase, ms (none yet: Infinity). */
  readonly sinceBuyMs: number;
  /** Since READY began (the bar full and the stage free), ms; negative when it has not. */
  readonly sinceReadyMs: number;
  /** How long after READY began the latest landing came, ms (null: none since READY began). */
  readonly landedAfterReadyMs: number | null;
  /** How long after the last gold burst that landing came, ms (no burst: Infinity). */
  readonly landedAfterBurstMs: number;
  /** Nothing solid is on the wall. */
  readonly emptyWall: boolean;
  /** The 30 s between purchases (`BUY.minGapMs`). */
  readonly minGapMs: number;
}

/**
 * Whether READY ends now, and how (null: not yet). Never while something has the stage or within
 * `minGapMs` of the last purchase; else the first shot to land `READY.minMs` after READY began (and
 * `READY.afterBurstMs` after a gold burst), or from the pouch on an empty wall after `READY.emptyMs`,
 * or after `READY.waitMaxMs` whatever happens.
 */
export function readyOpens(a: ReadyAsk): OpenedBy | null {
  if (!a.full || a.busy || a.sinceBuyMs < a.minGapMs || a.sinceReadyMs < 0) return null;
  const landed = a.landedAfterReadyMs;
  if (landed !== null && landed >= READY.minMs && a.landedAfterBurstMs >= READY.afterBurstMs)
    return 'shot';
  if (a.emptyWall && a.sinceReadyMs >= READY.emptyMs) return 'empty';
  if (a.sinceReadyMs >= READY.waitMaxMs) return 'wait';
  return null;
}
