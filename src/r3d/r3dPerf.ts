/** What the overlay costs, and the switch that takes it away on a device that cannot carry it (the rule is pure, unit-tested). */

import { painted } from './paint/paintUniforms';
import { LAYER } from './r3d.data';
import { TIER } from './quality/quality.data';
import { tiersOn } from './quality/tierNow';

/** Averages the frame rate over the last few seconds; `slow` once a whole window averaged under the floor. */
export class SlowWatch {
  private _age = 0;
  private _ms = 0;
  private _frames = 0;
  private _fps = 0;

  constructor(private readonly _floor: number = LAYER.minFps) {}

  /** One frame of `dtMs`; true when the window just closed too slow. */
  frame(dtMs: number): boolean {
    if (!(dtMs > 0) || dtMs > LAYER.gapMs) return false;
    this._age += dtMs;
    if (this._age <= LAYER.graceMs) return false;
    this._ms += dtMs;
    this._frames++;
    if (this._ms < LAYER.watchMs) return false;
    this._fps = (this._frames * 1000) / this._ms;
    this._ms = this._frames = 0;
    return this._fps < this._floor;
  }

  /** The window just closed was so slow that nothing lighter will save it. */
  get crawling(): boolean {
    return this._fps < LAYER.crawlFps;
  }

  /** The last whole window's frame rate (0 before the first). */
  get fps(): number {
    return this._fps;
  }
}

export interface R3dReport {
  on: boolean;
  why: string;
  /** Drawing at full sharpness. */
  sharp: boolean;
  /** Painted, not flat. */
  painted: boolean;
  frames: number;
  renders: number;
  calls: number;
  triangles: number;
  maxCalls: number;
  maxTriangles: number;
  /** The overlay's whole cost a frame (posing and drawing), ms. */
  medianMs: number;
  p95Ms: number;
  maxMs: number;
  fps: number;
}

const KEEP = 1200;

/** Collects the overlay's cost a frame and what it draws. */
export class R3dPerf {
  watch = new SlowWatch();
  private _ms: number[] = [];
  private _renders = 0;
  private _calls = 0;
  private _tris = 0;
  private _maxCalls = 0;
  private _maxTris = 0;
  private _crawls = 0;
  on = false;
  why = 'not started';
  sharp = false;

  frame(ms: number): void {
    this._ms.push(ms);
    if (this._ms.length > KEEP) this._ms.shift();
  }

  drew(calls: number, triangles: number): void {
    this._renders++;
    this._calls = calls;
    this._tris = triangles;
    this._maxCalls = Math.max(this._maxCalls, calls);
    this._maxTris = Math.max(this._maxTris, triangles);
  }

  /** A slow window closed with nothing lighter left to try: true when the overlay should go. Only a crawl, `offWindows` windows in a row, does it (at once with the kill switch off). */
  giveUp(): boolean {
    if (!tiersOn()) return true;
    this._crawls = this.watch.crawling ? this._crawls + 1 : 0;
    return this._crawls >= TIER.offWindows;
  }

  /** The read-out since the last reset. */
  report(o: { reset?: boolean } = {}): R3dReport {
    const sorted = [...this._ms].sort((a, b) => a - b);
    const at = (q: number): number =>
      Math.round((sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0) * 100) /
      100;
    const out: R3dReport = {
      on: this.on,
      why: this.why,
      sharp: this.sharp,
      painted: painted(),
      frames: sorted.length,
      renders: this._renders,
      calls: this._calls,
      triangles: this._tris,
      maxCalls: this._maxCalls,
      maxTriangles: this._maxTris,
      medianMs: at(0.5),
      p95Ms: at(0.95),
      maxMs: at(1),
      fps: Math.round(this.watch.fps * 10) / 10,
    };
    if (o.reset) {
      this._ms = [];
      this._renders = this._maxCalls = this._maxTris = 0;
    }
    return out;
  }
}
