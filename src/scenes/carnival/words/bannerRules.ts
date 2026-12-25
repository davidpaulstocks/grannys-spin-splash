/**
 * The one big banner word (no Phaser, unit-tested): only one at a time; a more important one takes the
 * stage at once, an equal one after the current has been read for a moment, a lesser one waits a little
 * or is dropped. Chain words are the least important and never wait.
 */

export const BANNER = {
  /** A banner is read for at least this long before an equal one replaces it, ms. */
  minShowMs: 380,
  /** Banners waiting their turn. */
  queueMax: 2,
  /** A waiting banner older than this is stale and dropped, ms. */
  staleMs: 1200,
} as const;

export interface BannerAsk {
  readonly text: string;
  readonly colour: string;
  readonly ms: number;
  readonly rank: number;
}

/** How much a banner matters: the boss's and the round's news and the Great Gong first, a lucky shot next, chain words last. */
export function bannerRank(text: string): number {
  if (/^(BOSS|PHASE|It got away|FREE|GONG)/.test(text)) return 3;
  if (/^(PERFECT|BIGGER SPLASH|FOUND|WAVE|LEVEL)/.test(text)) return 2;
  return 1;
}

interface Waiting extends BannerAsk {
  waitedMs: number;
}

/** The banner's queue. `offer` asks for the stage; `tick` advances time and says what is up. */
export class BannerQueue {
  current: BannerAsk | null = null;
  /** Ms the current banner has been up. */
  shownMs = 0;
  private readonly _wait: Waiting[] = [];

  /** Asks for the stage; returns true when `ask` takes it now. An empty text clears a chain word. */
  offer(ask: BannerAsk): boolean {
    if (ask.text === '') {
      if (this.current && this.current.rank <= 1) this.current = null;
      return false;
    }
    const cur = this.current;
    if (cur && cur.text === ask.text) {
      this.current = { ...cur, ms: Math.max(cur.ms - this.shownMs, ask.ms) + this.shownMs };
      return false;
    }
    const takes =
      !cur || ask.rank > cur.rank || (ask.rank === cur.rank && this.shownMs >= BANNER.minShowMs);
    if (takes) {
      this.current = ask;
      this.shownMs = 0;
      return true;
    }
    if (ask.rank >= 2 && !this._wait.some((w) => w.text === ask.text)) {
      this._wait.push({ ...ask, waitedMs: 0 });
      this._wait.sort((a, b) => b.rank - a.rank);
      this._wait.length = Math.min(this._wait.length, BANNER.queueMax);
    }
    return false;
  }

  /** Advances `dtMs`; returns the banner that just took the stage from the queue, if any. */
  tick(dtMs: number): BannerAsk | null {
    for (const w of this._wait) w.waitedMs += dtMs;
    for (let i = this._wait.length - 1; i >= 0; i--)
      if ((this._wait[i] as Waiting).waitedMs > BANNER.staleMs) this._wait.splice(i, 1);
    if (!this.current) return this._next();
    this.shownMs += dtMs;
    if (this.shownMs < this.current.ms) return null;
    this.current = null;
    return this._next();
  }

  private _next(): BannerAsk | null {
    const w = this._wait.shift();
    if (!w) return null;
    this.current = { text: w.text, colour: w.colour, ms: w.ms, rank: w.rank };
    this.shownMs = 0;
    return this.current;
  }

  /** Waiting banners (for tests). */
  get waiting(): number {
    return this._wait.length;
  }
}
