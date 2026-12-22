/** Soak-to-find, pure: the wash grid, whether a patch is painted, which place shimmers next, who hides where. */

import {
  CRITTERS_PER_PLACE,
  DRY_PER_S,
  FALLBACK_CRITTERS,
  FOUND_SHARE,
  GRID_COLS,
  GRID_ROWS,
  HIDDEN_UNLOCK_MS,
  HIDING_PLACES,
  STAMP_STRENGTH,
  WET_AT,
} from './hidden.data';

export interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** A coarse memory of where water has landed. */
export class WashGrid {
  private readonly _cells: Float32Array;
  private readonly _cw: number;
  private readonly _ch: number;

  constructor(
    private readonly _box: Box,
    readonly cols = GRID_COLS,
    readonly rows = GRID_ROWS,
  ) {
    this._cells = new Float32Array(cols * rows);
    this._cw = (_box.right - _box.left) / cols;
    this._ch = (_box.bottom - _box.top) / rows;
  }

  /** Wetness (0 to 1) of the cell under a point; 0 outside. */
  wetnessAt(x: number, y: number): number {
    const c = Math.floor((x - this._box.left) / this._cw);
    const r = Math.floor((y - this._box.top) / this._ch);
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return 0;
    return this._cells[r * this.cols + c] ?? 0;
  }

  private _each(x: number, y: number, radius: number, fn: (i: number) => void): void {
    const c0 = Math.max(0, Math.floor((x - radius - this._box.left) / this._cw));
    const c1 = Math.min(this.cols - 1, Math.floor((x + radius - this._box.left) / this._cw));
    const r0 = Math.max(0, Math.floor((y - radius - this._box.top) / this._ch));
    const r1 = Math.min(this.rows - 1, Math.floor((y + radius - this._box.top) / this._ch));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const cx = this._box.left + (c + 0.5) * this._cw;
        const cy = this._box.top + (r + 0.5) * this._ch;
        if (Math.hypot(cx - x, cy - y) <= radius) fn(r * this.cols + c);
      }
    }
  }

  /** Water lands at (x, y): the cells within `radius` get wetter. */
  stamp(x: number, y: number, radius: number, strength = STAMP_STRENGTH): void {
    this._each(x, y, radius, (i) => {
      this._cells[i] = Math.min(1, (this._cells[i] ?? 0) + strength);
    });
  }

  /** The share (0 to 1) of the cells within `radius` of (x, y) that are painted. */
  paintedShare(x: number, y: number, radius: number): number {
    let total = 0;
    let wet = 0;
    this._each(x, y, radius, (i) => {
      total++;
      if ((this._cells[i] ?? 0) >= WET_AT) wet++;
    });
    return total === 0 ? 0 : wet / total;
  }

  /** Every cell dries a little. */
  dry(dt: number): void {
    const d = DRY_PER_S * dt;
    for (let i = 0; i < this._cells.length; i++) {
      const v = this._cells[i] ?? 0;
      if (v > 0) this._cells[i] = Math.max(0, v - d);
    }
  }
}

/** True once enough of a patch is painted. */
export function isFound(share: number): boolean {
  return share >= FOUND_SHARE;
}

/** Critters may be found, and shimmer, only after this much play. */
export function findable(runMs: number): boolean {
  return runMs >= HIDDEN_UNLOCK_MS;
}

/** Which unfound spot shimmers next: the one after `last` that is not found; -1 when all are found. */
export function nextShimmer(found: readonly boolean[], last: number): number {
  const n = found.length;
  for (let k = 1; k <= n; k++) {
    const i = (((last + k) % n) + n) % n;
    if (!found[i]) return i;
  }
  return -1;
}

/** Whether a shimmer is due: after the unlock, then every `every` ms since the last. */
export function shimmerDue(runMs: number, lastAtMs: number, every: number): boolean {
  if (!findable(runMs)) return false;
  return runMs - lastAtMs >= every;
}

function hash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Five distinct hiding places for a place id, as fractions (x, y) of the playfield. */
export function spotsFor(placeId: string): [number, number][] {
  const pool = HIDING_PLACES.map((p, i) => ({ p, i }));
  const out: [number, number][] = [];
  let h = hash(placeId);
  while (out.length < CRITTERS_PER_PLACE && pool.length > 0) {
    const k = h % pool.length;
    const [pick] = pool.splice(k, 1);
    if (pick) out.push([pick.p[0], pick.p[1]]);
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  }
  return out;
}

/** Five critter ids from a place's cast (only painted ones), padded from the fallback list. */
export function crittersFor(cast: readonly string[], ready: readonly string[]): string[] {
  const out: string[] = [];
  for (const id of [...cast, ...FALLBACK_CRITTERS]) {
    if (ready.includes(id) && !out.includes(id)) out.push(id);
    if (out.length === CRITTERS_PER_PLACE) break;
  }
  return out;
}
