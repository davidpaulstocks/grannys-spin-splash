/**
 * The colour layer's memory (pure): a grid of `cellPx` squares over the picture, each either still
 * pencil or colour for good. Water marks cells (a cell is in colour once a stamp reaches its
 * centre); the grid answers `coverage()`, is saved as a short run-length string and rebuilds the
 * layer after a restart. Nothing here draws.
 */

export interface GridPoint {
  readonly x: number;
  readonly y: number;
}

export class WashGrid {
  readonly cols: number;
  readonly rows: number;
  private readonly _cells: Uint8Array;
  private _covered = 0;

  /** A grid over a picture `width` x `height` whose top-left is (`left`, `top`), in `cellPx` squares. */
  constructor(
    readonly left: number,
    readonly top: number,
    readonly width: number,
    readonly height: number,
    readonly cellPx: number,
  ) {
    this.cols = Math.max(1, Math.ceil(width / cellPx));
    this.rows = Math.max(1, Math.ceil(height / cellPx));
    this._cells = new Uint8Array(this.cols * this.rows);
  }

  /** Cells in the grid. */
  get size(): number {
    return this.cols * this.rows;
  }

  /** Marks every cell whose centre lies within `radius` of (x, y); returns how many were newly marked. */
  markCircle(x: number, y: number, radius: number): number {
    if (radius <= 0) return 0;
    const c0 = Math.max(0, Math.floor((x - radius - this.left) / this.cellPx));
    const c1 = Math.min(this.cols - 1, Math.floor((x + radius - this.left) / this.cellPx));
    const r0 = Math.max(0, Math.floor((y - radius - this.top) / this.cellPx));
    const r1 = Math.min(this.rows - 1, Math.floor((y + radius - this.top) / this.cellPx));
    const limit = radius * radius;
    let added = 0;
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const centre = this.centreOf(c, r);
        const dx = centre.x - x;
        const dy = centre.y - y;
        if (dx * dx + dy * dy <= limit) added += this._mark(c, r);
      }
    }
    return added;
  }

  /** Marks every cell whose centre is in the rectangle; returns how many were newly marked. */
  markRect(x0: number, y0: number, x1: number, y1: number): number {
    const c0 = Math.max(0, Math.floor((x0 - this.left) / this.cellPx));
    const c1 = Math.min(this.cols - 1, Math.floor((x1 - this.left) / this.cellPx));
    const r0 = Math.max(0, Math.floor((y0 - this.top) / this.cellPx));
    const r1 = Math.min(this.rows - 1, Math.floor((y1 - this.top) / this.cellPx));
    let added = 0;
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const centre = this.centreOf(c, r);
        if (centre.x >= x0 && centre.x <= x1 && centre.y >= y0 && centre.y <= y1) {
          added += this._mark(c, r);
        }
      }
    }
    return added;
  }

  /** The centre of cell (col, row), in the picture's own coordinates (a last partial cell's centre stays on the picture). */
  centreOf(col: number, row: number): GridPoint {
    return {
      x: Math.min(this.left + (col + 0.5) * this.cellPx, this.left + this.width),
      y: Math.min(this.top + (row + 0.5) * this.cellPx, this.top + this.height),
    };
  }

  /** True when the cell under (x, y) is in colour. */
  isColour(x: number, y: number): boolean {
    const c = Math.floor((x - this.left) / this.cellPx);
    const r = Math.floor((y - this.top) / this.cellPx);
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return false;
    return this._cells[r * this.cols + c] === 1;
  }

  /** Share of cells in colour, 0 to 1. */
  coverage(): number {
    return this._covered / this.size;
  }

  /** The centres of every cell in colour (what rebuilds the layer). */
  coveredCentres(): GridPoint[] {
    const out: GridPoint[] = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this._cells[r * this.cols + c] === 1) out.push(this.centreOf(c, r));
      }
    }
    return out;
  }

  /** Forgets everything: all pencil again. */
  clear(): void {
    this._cells.fill(0);
    this._covered = 0;
  }

  /** `cols,rows,runs`: the grid as alternating run lengths of pencil and colour, starting with pencil. */
  serialise(): string {
    if (this._covered === 0) return '';
    const runs: number[] = [];
    let value = 0;
    let length = 0;
    for (const cell of this._cells) {
      if (cell === value) {
        length++;
      } else {
        runs.push(length);
        value = cell;
        length = 1;
      }
    }
    runs.push(length);
    return `${this.cols},${this.rows},${runs.join('.')}`;
  }

  /**
   * Loads what `serialise` made. A grid of another shape (the phone was turned) is resampled to
   * this one by position. Returns false, changing nothing, for text it cannot read.
   */
  load(data: string): boolean {
    const parts = data.split(',');
    if (parts.length !== 3) return false;
    const cols = Number(parts[0]);
    const rows = Number(parts[1]);
    const runs = (parts[2] ?? '').split('.').map(Number);
    if (!(cols > 0) || !(rows > 0) || runs.some((n) => !Number.isFinite(n) || n < 0)) return false;
    const total = runs.reduce((sum, n) => sum + n, 0);
    if (total !== cols * rows) return false;
    const source = new Uint8Array(cols * rows);
    let at = 0;
    let value = 0;
    for (const run of runs) {
      source.fill(value, at, at + run);
      at += run;
      value = 1 - value;
    }
    this.clear();
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const sc = Math.min(cols - 1, Math.floor(((c + 0.5) / this.cols) * cols));
        const sr = Math.min(rows - 1, Math.floor(((r + 0.5) / this.rows) * rows));
        if (source[sr * cols + sc] === 1) this._mark(c, r);
      }
    }
    return true;
  }

  private _mark(col: number, row: number): number {
    const i = row * this.cols + col;
    if (this._cells[i] === 1) return 0;
    this._cells[i] = 1;
    this._covered++;
    return 1;
  }
}
