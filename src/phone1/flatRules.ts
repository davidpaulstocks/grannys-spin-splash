/** The game loop's crawl watch (pure, unit-tested): after a grace, windows of a fixed length; `windows` in a row under `crawlFps` say "drop the canvas". */

import { FLAT_WATCH } from './phone1.data';

export class FlatCrawl {
  private _age = 0;
  private _ms = 0;
  private _frames = 0;
  private _crawls = 0;
  private _fps = 0;

  /** One frame of `dtMs`; `held` is true while nothing real is drawn (the loading screen, a hidden tab): those frames are not counted. True when the canvas should drop. */
  frame(dtMs: number, held: boolean): boolean {
    if (held || !(dtMs > 0) || dtMs > 1000) return false;
    this._age += dtMs;
    if (this._age <= FLAT_WATCH.graceMs) return false;
    this._ms += dtMs;
    this._frames++;
    if (this._ms < FLAT_WATCH.windowMs) return false;
    this._fps = (this._frames * 1000) / this._ms;
    this._ms = this._frames = 0;
    this._crawls = this._fps < FLAT_WATCH.crawlFps ? this._crawls + 1 : 0;
    return this._crawls >= FLAT_WATCH.windows;
  }

  /** The last whole window's frame rate. */
  get fps(): number {
    return this._fps;
  }
}
