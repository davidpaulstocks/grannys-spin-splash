/** The tier rules (pure, unit-tested): where a device starts, what a frame rate asks for, and the watch that steps a session down. */

import { HOPELESS_FPS } from '../../phone1/phone1.data';
import { phone1On } from '../../phone1/phone1';
import { START, TIER, type Tier } from './quality.data';

const ORDER: readonly Tier[] = ['flat', 'reduced', 'mid', 'full'];

/** What the browser says: `handheld` is the game's own light-device test; iOS and computers are strong. */
export interface Facts {
  readonly handheld: boolean;
  readonly ios: boolean;
  /** GB, or 0 where the browser does not say. */
  readonly memory: number;
  readonly cores: number;
}

/** The tier to start at: full on a computer or an iPhone; an Android by what it admits to. */
export function startTier(f: Facts): Tier {
  if (!f.handheld || f.ios) return 'full';
  if (f.memory >= START.fullMemoryGb && f.cores >= START.fullCores) return 'full';
  if (f.memory === 0 || (f.memory >= START.midMemoryGb && f.cores >= START.midCores)) return 'mid';
  return 'reduced';
}

/** What `fps`, measured over a window, says this device can carry (never flat: that is the watch's call). */
export function tierFor(fps: number): Tier {
  if (!(fps > 0)) return 'full'; // nothing measured: nothing decided
  if (fps >= TIER.fullFps) return 'full';
  return fps >= TIER.midFps ? 'mid' : 'reduced';
}

/** The lower of the two: a session only ever steps down. */
export const lowerOf = (a: Tier, b: Tier): Tier =>
  ORDER[Math.min(ORDER.indexOf(a), ORDER.indexOf(b))] ?? 'full';

/** `want`, but no more than `steps` tiers below `from` (a session steps down smoothly) and never above it. */
export function within(from: Tier, want: Tier, steps: number): Tier {
  const lowest = Math.max(0, ORDER.indexOf(from) - steps);
  return ORDER[Math.min(ORDER.indexOf(from), Math.max(lowest, ORDER.indexOf(want)))] ?? from;
}

/** A kept word as a tier; anything else is no word at all. */
export const asTier = (v: string | null | undefined): Tier | null =>
  ORDER.find((t) => t === v) ?? null;

/** What the watch says after a window. */
export type Verdict = 'stay' | 'down' | 'off';

/**
 * Steps a session down by the frame rate it keeps: after a grace, each window of `windowMs` is read; a window that asks for
 * a lower tier gives `down` (to `target`), and only the lowest tier under `offFps` for `offWindows` windows in a row gives `off`.
 */
export class TierWatch {
  private _age = 0;
  private _ms = 0;
  private _frames = 0;
  private _crawls = 0;
  private _fps = 0;
  /** The tier the last window asked for. */
  target: Tier = 'full';

  /** One frame of `dtMs` while the game draws at `tier`; the verdict when a window closes, else `stay`. */
  frame(dtMs: number, tier: Tier): Verdict {
    if (!(dtMs > 0) || dtMs > 1000) return 'stay';
    this._age += dtMs;
    if (this._age <= TIER.graceMs) return 'stay';
    this._ms += dtMs;
    this._frames++;
    if (this._ms < TIER.windowMs) return 'stay';
    this._fps = (this._frames * 1000) / this._ms;
    this._ms = this._frames = 0;
    this.target = within(tier, tierFor(this._fps), this._fps < TIER.skipFps ? 2 : 1);
    if (tier === 'reduced' && this._fps < TIER.offFps) {
      // A hopeless crawl (phone1) is one window, not two: nothing lighter can save it.
      return ++this._crawls >= (this._fps < HOPELESS_FPS && phone1On() ? 1 : TIER.offWindows) ? 'off' : 'stay';
    }
    this._crawls = 0;
    return this.target !== tier ? 'down' : 'stay';
  }

  /** A step was taken: the new picture gets its own grace. */
  stepped(): void {
    this._age = 0;
    this._ms = this._frames = 0;
    this._crawls = 0;
  }

  /** Where the watch is (test builds read it). */
  state(): { age: number; ms: number; frames: number } {
    return { age: Math.round(this._age), ms: Math.round(this._ms), frames: this._frames };
  }

  /** The last whole window's frame rate (0 before the first). */
  get fps(): number {
    return this._fps;
  }
}
