/** The pure runner of a timing script: given the clock, which rows have just come due. */

import type { DramaRow } from './drama.data';

export interface Runner {
  readonly rows: readonly DramaRow[];
  clock: number;
  next: number;
}

/** A runner at time 0 over rows sorted by t. */
export function createRunner(rows: readonly DramaRow[]): Runner {
  return { rows: [...rows].sort((a, b) => a.t - b.t), clock: 0, next: 0 };
}

/** Moves the clock on by `dtMs` and returns the rows that came due (in order). */
export function advance(r: Runner, dtMs: number): DramaRow[] {
  r.clock += dtMs;
  const due: DramaRow[] = [];
  while (r.next < r.rows.length) {
    const row = r.rows[r.next];
    if (!row || row.t > r.clock) break;
    due.push(row);
    r.next++;
  }
  return due;
}

/** True once every row has run. */
export function isDone(r: Runner): boolean {
  return r.next >= r.rows.length;
}

/** The time of the last row. */
export function scriptLength(rows: readonly DramaRow[]): number {
  return rows.reduce((m, r) => Math.max(m, r.t), 0);
}
