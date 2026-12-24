/**
 * How many effect pieces one frame may start (pure, unit-tested). A bomb through a column, a Chain
 * Splash and a flung body's knocks can land several hits in one frame, and each asked for its own
 * spray, rings and coins: the pools are capped, but every piece started is set up and found in a
 * linear search in the frame that is already the busiest. Past the budget a frame's later hits take
 * fewer droplets and coins and share the rings already swelling; nothing is paid differently (gold is
 * counted apart from the coins shown). `CarnivalFx` resets it every frame.
 */

export type FxKind = 'drops' | 'rings' | 'coins';

/** Pieces a frame may start, by kind; a slow phone's droplets are halved before they get here. */
export const FX_FRAME_BUDGET: Readonly<Record<FxKind, number>> = {
  drops: 36,
  rings: 4,
  coins: 14,
};

/** In a boss fight a frame may start fewer (the screen is already busy and the aim must stay easy to see). */
export const FX_BOSS_BUDGET: Readonly<Record<FxKind, number>> = {
  drops: 20,
  rings: 2,
  coins: 8,
};

export class FrameBudget {
  private readonly _used: Record<FxKind, number> = { drops: 0, rings: 0, coins: 0 };

  constructor(private _limit: Readonly<Record<FxKind, number>> = FX_FRAME_BUDGET) {}

  /** A new frame: the whole budget again (the boss fight's smaller one when `limit` is given). */
  reset(limit?: Readonly<Record<FxKind, number>>): void {
    if (limit) this._limit = limit;
    this._used.drops = 0;
    this._used.rings = 0;
    this._used.coins = 0;
  }

  /** Asks for `want` pieces of `kind`; returns how many may start (0 when the frame's budget is spent). */
  take(kind: FxKind, want: number): number {
    const left = Math.max(0, this._limit[kind] - this._used[kind]);
    const got = Math.max(0, Math.min(left, Math.floor(want)));
    this._used[kind] += got;
    return got;
  }
}
