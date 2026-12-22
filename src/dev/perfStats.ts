/**
 * The arithmetic of the carnival's performance read-out (`window.__carnivalPerf()`), kept free of
 * Phaser and the page so it can be unit-tested: a rolling window of frame times, the cost of each
 * system inside a frame, and which frames count as spikes.
 */

/** A frame slower than this is a spike: at 60 frames a second a frame has 16.7 ms, and a slow phone runs this code several times slower than the desk it was measured on. */
export const SPIKE_MS = 8;
/** How many frames the window keeps (20 s at 60 frames a second). */
export const WINDOW_FRAMES = 1200;
/** How many spikes are remembered: when there are more, the mildest is forgotten, so the worst are always kept. */
export const MAX_SPIKES = 40;
/** How many systems a spike names. */
export const SPIKE_TOP = 5;

export interface Quantiles {
  readonly median: number;
  readonly p95: number;
  readonly max: number;
  readonly mean: number;
}

export interface SystemCost {
  readonly name: string;
  /** Milliseconds a frame, averaged over the window (inclusive of what it calls). */
  readonly meanMs: number;
  /** Its worst single frame. */
  readonly maxMs: number;
  readonly calls: number;
}

export interface Spike {
  readonly frame: number;
  readonly label: string;
  readonly updateMs: number;
  readonly renderMs: number;
  readonly top: readonly { name: string; ms: number }[];
}

/** Median, 95th percentile, worst and mean of `values`; zeros for an empty list. */
export function quantiles(values: readonly number[]): Quantiles {
  if (values.length === 0) return { median: 0, p95: 0, max: 0, mean: 0 };
  const sorted = [...values].sort((a, b) => a - b);
  const at = (p: number): number =>
    sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] ?? 0;
  const sum = sorted.reduce((a, b) => a + b, 0);
  return {
    median: round2(at(0.5)),
    p95: round2(at(0.95)),
    max: round2(sorted[sorted.length - 1] ?? 0),
    mean: round2(sum / sorted.length),
  };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** The `top` costliest entries of one frame's per-system times, costliest first, rounded. */
export function topCosts(
  frame: ReadonlyMap<string, number>,
  top = SPIKE_TOP,
): { name: string; ms: number }[] {
  return [...frame.entries()]
    .filter(([, ms]) => ms > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, top)
    .map(([name, ms]) => ({ name, ms: round2(ms) }));
}

/** What a frame scaled to a device `slowdown` times slower would cost, and whether it would drop below 30 frames a second. */
export function scaledFrame(ms: number, slowdown: number): { ms: number; hitch: boolean } {
  const scaled = round2(ms * slowdown);
  return { ms: scaled, hitch: scaled > 33.4 };
}

/** Collects frames: call `begin`, add system times with `add`, then `end` with the frame's update and render time. */
export class PerfWindow {
  private readonly _update: number[] = [];
  private readonly _render: number[] = [];
  private readonly _systems = new Map<string, { sum: number; max: number; calls: number }>();
  private _frame = new Map<string, number>();
  private _frames = 0;
  readonly spikes: Spike[] = [];

  /** Adds `ms` spent in system `name` during the frame being collected. */
  add(name: string, ms: number): void {
    this._frame.set(name, (this._frame.get(name) ?? 0) + ms);
    const s = this._systems.get(name);
    if (s) s.calls++;
    else this._systems.set(name, { sum: 0, max: 0, calls: 1 });
  }

  /** Closes the frame: its update and render time, and a label saying what the game was doing. */
  end(updateMs: number, renderMs: number, label: string): void {
    this._frames++;
    push(this._update, updateMs);
    push(this._render, renderMs);
    for (const [name, ms] of this._frame) {
      const s = this._systems.get(name);
      if (!s) continue;
      s.sum += ms;
      if (ms > s.max) s.max = ms;
    }
    if (updateMs + renderMs > SPIKE_MS) {
      this.spikes.push({
        frame: this._frames,
        label,
        updateMs: round2(updateMs),
        renderMs: round2(renderMs),
        top: topCosts(this._frame),
      });
      if (this.spikes.length > MAX_SPIKES) this.spikes.splice(mildest(this.spikes), 1);
    }
    this._frame = new Map();
  }

  get frames(): number {
    return this._frames;
  }

  update(): Quantiles {
    return quantiles(this._update);
  }

  render(): Quantiles {
    return quantiles(this._render);
  }

  /** Every system seen, costliest (by mean a frame) first. */
  systems(): SystemCost[] {
    const n = Math.max(1, this._frames);
    return [...this._systems.entries()]
      .map(([name, s]) => ({
        name,
        meanMs: Math.round((s.sum / n) * 1000) / 1000,
        maxMs: round2(s.max),
        calls: s.calls,
      }))
      .sort((a, b) => b.meanMs - a.meanMs || b.maxMs - a.maxMs);
  }

  /** Forgets everything, so the next read-out covers only what follows. */
  reset(): void {
    this._update.length = 0;
    this._render.length = 0;
    this._systems.clear();
    this._frame = new Map();
    this._frames = 0;
    this.spikes.length = 0;
  }
}

function push(list: number[], value: number): void {
  list.push(value);
  if (list.length > WINDOW_FRAMES) list.shift();
}

/** The index of the spike with the least total time. */
export function mildest(spikes: readonly Spike[]): number {
  let at = 0;
  for (let i = 1; i < spikes.length; i++) {
    const a = spikes[i];
    const b = spikes[at];
    if (a && b && a.updateMs + a.renderMs < b.updateMs + b.renderMs) at = i;
  }
  return at;
}
