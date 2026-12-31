/** Watches the stage's frame rate and steps the picture down one tier at a time (docs/LOWEND_TIERS_2026-12-30.md); with the kill switch off, the old one-step-at-a-time watch. */

import { setDebugHook } from '../../utils/debugHook';
import { keepTier, planOf, tierNow, tiersOn } from '../quality/tierNow';
import { TIER, type Tier } from '../quality/quality.data';
import { TierWatch } from '../quality/tierRules';
import type { R3dPerf } from '../r3dPerf';
import { SlowWatch } from '../r3dPerf';
import { LAYER } from '../r3d.data';
import { deferTier, lookLockOn } from '../../looklock/lookLock';

/** A villain on the wall keeps his model up to this long before the swap to stickers (ms). */
const DEFER_MS = 2500;

/** What the host does for each step. */
export interface TierHooks {
  /** The creatures go back to stickers; false when they already are. */
  unstand(why: string): boolean;
  /** Fewer pixels and fewer flats; false when already so. */
  soften(): boolean;
  /** Called after any step: pixels are counted again, the stage is built again. */
  changed(): void;
  /** A villain's model is up (do not swap him in front of the player). */
  villain(): boolean;
  /** The 3D leaves for the session (the last resort). */
  leave(why: string): void;
}

export class TierGovernor {
  private readonly _w = new TierWatch();
  private _defer = 0;

  constructor(
    private readonly _h: TierHooks,
    private readonly _perf: R3dPerf,
  ) {
    setDebugHook('__tierWatch', () => ({ tier: tierNow(), fps: this._w.fps, target: this._w.target, ...this._w.state() }));
  }

  /** The watch started over (a new stage). */
  reset(): void {
    this._w.stepped();
    this._perf.watch = new SlowWatch(LAYER.minFps);
  }

  /** One frame: `raw` is the real frame time, `dt` the clamped one. */
  frame(raw: number, dt: number): void {
    const slow = this._perf.watch.frame(raw);
    if (!tiersOn()) return this._legacy(slow, dt);
    const tier = tierNow();
    const v = this._w.frame(raw, tier);
    if (v === 'stay') return;
    if (v === 'off' && lookLockOn()) return this.reset(); // never leaves mid-world: the slow gears lighten it
    if (v === 'off') {
      // The last bodies go before the stage does (one canvas keeps a few even at the lowest tier).
      if (!planOf(tier).bodies || !this._h.unstand('slow')) return this._h.leave('slow');
      return this.reset();
    }
    const to = this._w.target;
    // With the look lock the picture's step is kept for the next world, under the curtain; the gears lighten this one meanwhile.
    if (deferTier(to)) return this._w.stepped();
    // Real time, and not at all at a crawl: a hopeless frame rate cannot wait for a villain to leave.
    if (!planOf(to).bodies && this._w.fps >= TIER.skipFps && this._h.villain() && (this._defer += raw) < DEFER_MS) return;
    this._defer = 0;
    this._to(to, tier);
  }

  private _to(to: Tier, from: Tier): void {
    if (!planOf(to).bodies) this._h.unstand('slow');
    if (from === 'full') this._h.soften();
    keepTier(to);
    this._h.changed();
    this._w.stepped();
    this._perf.watch = new SlowWatch(LAYER.minFps);
  }

  /** The old watch: under the floor, creatures to stickers, then fewer pixels, and the 3D off at a crawl. */
  private _legacy(slow: boolean, dt: number): void {
    if (!slow || lookLockOn()) return;
    if (this._h.villain() && (this._defer += dt) < DEFER_MS) return;
    this._defer = 0;
    if (this._perf.watch.crawling) return this._h.leave('slow');
    const stood = this._h.unstand('slow');
    if (stood) return this.reset();
    if (!this._h.soften()) return this._h.leave('slow');
    this._h.changed();
    this.reset();
  }
}
