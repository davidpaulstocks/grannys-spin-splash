/**
 * Notes that have been scheduled and are waiting to be reported to the wall
 * once their audio time arrives, so the spinners can move with the music.
 */

import type { PendingNote } from './orchestraTypes';

export class NoteQueue {
  private _pending: PendingNote[] = [];

  push(note: PendingNote | null): void {
    if (note) this._pending.push(note);
  }

  clear(): void {
    this._pending = [];
  }

  /** One written note fans out to every spinner seated at that part (walls larger than the score double up). */
  fanOut(seat: number, time: number, velocity: number, seats: number, spinners: number): void {
    for (let spinner = seat; spinner < spinners; spinner += seats) {
      this._pending.push({ spinner, time, velocity, spray: false });
    }
  }

  /** The notes whose time has come, removed from the queue. */
  poll(now: number): readonly PendingNote[] {
    if (this._pending.length === 0) return [];
    const due = this._pending.filter((note) => note.time <= now);
    if (due.length > 0) this._pending = this._pending.filter((note) => note.time > now);
    return due;
  }
}
