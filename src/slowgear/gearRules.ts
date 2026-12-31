/** The slow gears' rules (pure, unit-tested): the frame-rate watch, the gear table lookups, the boss's shorter fight and the warm-up's wait. */

import { GEARS, GEAR_WATCH, MAX_GEAR, MIN_BOSS_HP, WARM_HOLD_MS, type GearSettings } from './gear.data';

/** What the watch says after a window: nothing, ask for a lower gear at a safe moment, or a crawl (step at once). */
export type GearVerdict = 'stay' | 'down' | 'crawl';

/** `level` held to the gears there are (a wrong remembered word is gear 0). */
export function clampGear(level: number): number {
  return Number.isFinite(level) ? Math.max(0, Math.min(MAX_GEAR, Math.round(level))) : 0;
}

/** The settings of a gear. */
export function gearAt(level: number): GearSettings {
  return GEARS[clampGear(level)] ?? (GEARS[0] as GearSettings);
}

/** The sustained-low frame-rate watch. */
export class GearWatch {
  constructor(
    private readonly _crawlWindows: number = GEAR_WATCH.crawlWindows,
    /** A frame longer than this is not counted (a tab that was away), ms. */
    private readonly _longestMs = 1000,
  ) {}

  private _age = 0;
  private _ms = 0;
  private _frames = 0;
  private _slow = 0;
  private _crawl = 0;
  private _fps = 0;

  /** One frame of `dtMs`; `held` frames (a loading screen, a hidden tab) are not counted. */
  frame(dtMs: number, held: boolean): GearVerdict {
    if (held || !(dtMs > 0) || dtMs > this._longestMs) return 'stay';
    this._age += dtMs;
    if (this._age <= GEAR_WATCH.graceMs) return 'stay';
    this._ms += dtMs;
    this._frames++;
    if (this._ms < GEAR_WATCH.windowMs) return 'stay';
    this._fps = (this._frames * 1000) / this._ms;
    this._ms = this._frames = 0;
    this._slow = this._fps < GEAR_WATCH.slowFps ? this._slow + 1 : 0;
    this._crawl = this._fps < GEAR_WATCH.crawlFps ? this._crawl + 1 : 0;
    if (this._crawl >= this._crawlWindows) return 'crawl';
    return this._slow >= GEAR_WATCH.windows ? 'down' : 'stay';
  }

  /** The last whole window's frame rate (0 before the first). */
  get fps(): number {
    return this._fps;
  }
}

/** A boss's hit points in gear `level`: a shorter fight on a slow device, never under the floor (and never raised). */
export function gearBossHp(hp: number, level: number): number {
  const scaled = Math.round(hp * gearAt(level).bossHp);
  return Math.min(hp, Math.max(MIN_BOSS_HP, scaled));
}

/** How many frames a plate repaint waits, in gear `level`. */
export const plateFrames = (frames: number, level: number): number =>
  Math.max(1, Math.round(frames * gearAt(level).plateMul));

/** How long the non-essential warm-up waits for the first throw: a weak device (or any gear above 0) waits, the rest do not. */
export const warmHoldMs = (weak: boolean, level: number): number =>
  weak || level > 0 ? WARM_HOLD_MS : 0;
