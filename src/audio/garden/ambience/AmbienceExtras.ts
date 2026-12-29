/**
 * The bed's extra life: more kinds of birds (robin, wren, dove, finch; a kind never repeats twice running,
 * and fewer birds while the player is busy), gusts through leaves and a gnat drifting across. They play
 * through the bed's own fader, so its fade-in, duck and the band's thinning cover them. Schedules ahead.
 */

import { BIRDS, INSECT, LEAVES } from './ambience.data';
import {
  birdGapS,
  birdPhrase,
  layerOn,
  waitBetween,
  type BirdKind,
  type Rand,
} from './ambienceRules';
import { playBird, playInsect, playLeaves } from './voices';

export class AmbienceExtras {
  private _cursor = 0;
  private _lastBird: BirdKind | null = null;
  private _nextLeaf = 0;
  private _nextInsect = 0;
  private readonly _hits: number[] = [];

  constructor(
    private readonly _ctx: BaseAudioContext,
    private readonly _dest: AudioNode,
    private readonly _search: string,
    private readonly _rand: Rand = Math.random,
  ) {}

  /** A splash landed (the birds thin out while it is busy). */
  splash(nowS: number): void {
    this._hits.push(nowS);
    if (this._hits.length > 40) this._hits.shift();
  }

  /** Splashes in the last few seconds. */
  recent(nowS: number): number {
    return this._hits.filter((t) => t > nowS - BIRDS.activityWindowS).length;
  }

  /** Schedules the birds, leaves and gnats that fall before audio time `to`. */
  scheduleUntil(to: number): void {
    const now = this._ctx.currentTime;
    let t = Math.max(this._cursor, now);
    if (this._nextLeaf === 0) this._nextLeaf = now + waitBetween(LEAVES.gapS, this._rand) * 0.4;
    if (this._nextInsect === 0) this._nextInsect = now + waitBetween(INSECT.gapS, this._rand) * 0.6;
    if (layerOn('birds', this._search)) {
      while (t < to) {
        t += birdGapS(this._rand, this.recent(t));
        if (t >= to) break;
        const p = birdPhrase(this._rand, this._lastBird);
        this._lastBird = p.kind;
        playBird(this._ctx, this._dest, t, p, BIRDS.gain);
      }
    } else t = to;
    this._cursor = t;
    if (layerOn('leaves', this._search))
      while (this._nextLeaf < to) {
        const len = waitBetween(LEAVES.lenS, this._rand);
        const hz = waitBetween(LEAVES.hz, this._rand);
        const pan = this._rand() * 1.4 - 0.7;
        playLeaves(this._ctx, this._dest, Math.max(now, this._nextLeaf), len, pan, hz, 1);
        this._nextLeaf += waitBetween(LEAVES.gapS, this._rand);
      }
    if (layerOn('insects', this._search))
      while (this._nextInsect < to) {
        const hz = waitBetween(INSECT.hz, this._rand);
        playInsect(this._ctx, this._dest, Math.max(now, this._nextInsect), hz, 1);
        this._nextInsect += waitBetween(INSECT.gapS, this._rand);
      }
  }
}
