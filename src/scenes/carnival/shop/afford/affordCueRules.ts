/**
 * When "the next launcher can be bought" is celebrated, as pure rules (unit-tested in
 * `tests/unit/affordCueRules.test.ts`). The owner, 2026-12-24: "if you rejoin the game with lots of gold
 * from previous session, then you just keep seeing new gun flash up". So:
 *
 * 1. A launcher is *earned* only when the gold crosses its price during play. One that was already
 *    affordable when the session began, or straight after the purchase before it, is *carried*.
 * 2. A carried launcher gets one calm offer (the buy card with no sound, pop or nudge), never an
 *    automatic purchase; after a purchase the next offer waits for the purchase gap (`BUY.minGapMs`).
 * 3. At most one big cue (the card's pop and chime) a launcher, and one per `AFFORD_CUE.bigEveryMs`
 *    of play; never while the stage is taken (cold open, the calm, the villain, the unlock, the win).
 * 4. The memo lives for the session (`affordSession.ts`), so a world change or a retry re-fires nothing.
 */

/** The cue's numbers. */
export const AFFORD_CUE = {
  /** At most one big affordability cue in this much play, ms. */
  bigEveryMs: 60000,
  /** A calm offer not tapped hides after the card's own wait and comes back, as calm, after this, ms. */
  calmAgainMs: 60000,
} as const;

/** What the session remembers about the next launcher. */
export interface AffordMemo {
  /** The launcher watched (null: none yet, or every one owned). */
  readonly id: string | null;
  /** Its price was in the purse at the last look. */
  readonly affordable: boolean;
  /** The gold crossed its price during play (not carried in). */
  readonly earned: boolean;
  /** It has been offered (its card shown) at least once. */
  readonly offered: boolean;
  /** The memo has had its first look this session. */
  readonly started: boolean;
}

export const FRESH_MEMO: AffordMemo = {
  id: null,
  affordable: false,
  earned: false,
  offered: false,
  started: false,
};

/**
 * One look at the next launcher `id` and whether its price is in the purse. The first look of a
 * session, and the first look at a new launcher (a purchase), carry affordability in; only a change
 * from not affordable to affordable afterwards earns it. Falling below the price forgets it.
 */
export function observeAfford(m: AffordMemo, id: string | null, affordable: boolean): AffordMemo {
  if (!m.started || id !== m.id)
    return { id, affordable, earned: false, offered: false, started: true };
  if (!affordable) return { ...m, affordable: false, earned: false };
  if (!m.affordable) return { ...m, affordable: true, earned: true };
  return m;
}

/** The memo once the card has been shown for its launcher. */
export function markOffered(m: AffordMemo): AffordMemo {
  return m.offered ? m : { ...m, offered: true };
}

/** What a cue may be now. */
export type AffordCue = 'none' | 'calm' | 'big';

export interface CueAsk {
  readonly memo: AffordMemo;
  /** Ms of play since the last purchase and since the last big cue (none yet: Infinity). */
  readonly sinceBuyMs: number;
  readonly sinceBigCueMs: number;
  /** The gap between purchases (`BUY.minGapMs`). */
  readonly minGapMs: number;
  /** Something has the stage (cold open, calm, villain, unlock moment, win card, knock-out). */
  readonly stageTaken: boolean;
}

/**
 * The offer that may show now: none until the launcher is affordable, the stage is free and the
 * purchase gap is over; big only for an earned launcher not yet offered and no big cue in the last
 * `bigEveryMs`; otherwise calm.
 */
export function affordCue(a: CueAsk): AffordCue {
  if (!a.memo.affordable || a.stageTaken || a.sinceBuyMs < a.minGapMs) return 'none';
  if (a.memo.earned && !a.memo.offered && a.sinceBigCueMs >= AFFORD_CUE.bigEveryMs) return 'big';
  return 'calm';
}

export interface AutoAsk {
  readonly memo: AffordMemo;
  readonly sinceBuyMs: number;
  readonly sinceBigCueMs: number;
  readonly minGapMs: number;
  /** The buy card is wired (it is the way to buy a carried launcher). */
  readonly card: boolean;
}

/**
 * Whether a full bar may open by itself (an automatic purchase and its celebration): only for an
 * earned launcher. With no buy card (a test arm) a carried one may too, at most once a `bigEveryMs`,
 * so play still moves up the ladder without a stream of reveals.
 */
export function mayOpenByItself(a: AutoAsk): boolean {
  if (!a.memo.affordable || a.sinceBuyMs < a.minGapMs) return false;
  if (a.memo.earned) return true;
  return !a.card && a.sinceBigCueMs >= AFFORD_CUE.bigEveryMs;
}
