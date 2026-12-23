/**
 * The bar fills as the coins land (owner, 2026-12-23: "you keep hitting things and those scores aren't
 * going up"): each gain of gold is held back until the first coin it threw reaches the bar (or a short
 * while, if none does), then the bar takes it with a tick. What the bar shows is always the bank less
 * the gains still in the air, so it never shows gold that is not in the bank. Pure; unit-tested.
 */

/** A gain still in the air is shown after this long even if no coin lands (ms). */
export const TICK_RELEASE_MS = 1100;

export class BarTicker {
  private readonly _air: { gold: number; at: number }[] = [];
  private _last = Number.NaN;

  /** Each frame: the bank now, at `now` ms. Returns the gold the bar shows, and the gold released this frame by time. */
  step(gold: number, now: number): { shown: number; released: number } {
    let released = 0;
    if (Number.isNaN(this._last)) this._last = gold;
    if (gold > this._last) this._air.push({ gold: gold - this._last, at: now });
    // Spent or taken: the bar shows the bank at once.
    else if (gold < this._last) this._air.length = 0;
    this._last = gold;
    while (this._air.length > 0 && now - (this._air[0]?.at ?? now) >= TICK_RELEASE_MS)
      released += this._air.shift()?.gold ?? 0;
    return { shown: gold - this.inAir(), released };
  }

  /** A coin reached the bar: the oldest gain in the air lands. Returns the gold it releases (0 when none waits). */
  arrive(): number {
    return this._air.shift()?.gold ?? 0;
  }

  /** The gold still in the air. */
  inAir(): number {
    let n = 0;
    for (const a of this._air) n += a.gold;
    return n;
  }
}
