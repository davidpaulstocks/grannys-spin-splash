/**
 * Turning the phone mid-show (a recording showed the Concert start again from a grey pencil sketch
 * with the first-run coach): the scene restarts to lay itself out again, and this carries across
 * what a restart would lose. Seats, padlocks and the bank are saved as they change (and the bank
 * is flushed at shutdown); what is carried here is the band's speeds, so the colour stays, the
 * clock of the pay mercy, and the fact that this visit is a continuation (no first-run coach, no
 * promise flash). Pure and Phaser-free so it is unit-tested.
 */

import { peekSizeRestart } from '../../../utils/concertResize';

/** What the band was doing when the screen changed shape. */
export interface ResumeSnapshot {
  readonly placeId: string;
  /** Each seat's speed (the spinner's own units), seat 0 first. */
  readonly speeds: readonly number[];
  /** Milliseconds since the last purchase, for the mercy clock. */
  readonly mercyMs: number;
}

/** The part of a spinner that is read and restored. */
export interface ResumeSpinner {
  readonly playingSpeed: number;
  readonly holdMs: number;
  warmTo(speed: number, holdMs: number): void;
}

let pending: ResumeSnapshot | null = null;
let current: ResumeSnapshot | null = null;
let mercyMs = 0;

/** The mercy clock's reading, noted every frame so a turn can carry it. */
export function noteMercyClock(ms: number): void {
  mercyMs = ms;
}

/** A snapshot of `spinners` for `placeId`. */
export function snapshotOf(placeId: string, spinners: readonly ResumeSpinner[]): ResumeSnapshot {
  return { placeId, speeds: spinners.map((s) => s.playingSpeed), mercyMs };
}

/** Called at shutdown: when the scene is going because the screen changed shape, keeps the band's state for the next visit. */
export function snapshotOnTurn(placeId: string, spinners: readonly ResumeSpinner[]): void {
  pending = peekSizeRestart() ? snapshotOf(placeId, spinners) : null;
}

/** Called when a visit begins: the snapshot that belongs to `placeId` becomes this visit's (and is spent), else none. */
export function beginVisit(placeId: string): void {
  current = pending !== null && pending.placeId === placeId ? pending : null;
  pending = null;
  mercyMs = current?.mercyMs ?? 0;
}

/** True when this visit continues one that the turn of the phone interrupted. */
export function resumed(): boolean {
  return current !== null;
}

/** The mercy clock this visit starts from, ms. */
export function resumedMercyMs(): number {
  return current?.mercyMs ?? 0;
}

/** A launch that has never played and is not a continuation: the first-run coach and the promise flash are for it alone. */
export function freshLaunch(save: { readonly hasPlayed: boolean }): boolean {
  return !save.hasPlayed && current === null;
}

/** Sets the band spinning again at the speeds it had (seats that are no longer there are ignored). */
export function restoreBand(spinners: readonly ResumeSpinner[]): void {
  const speeds = current?.speeds;
  if (!speeds) return;
  spinners.forEach((s, i) => {
    const speed = speeds[i] ?? 0;
    if (speed > 0) s.warmTo(speed, s.holdMs);
  });
}

/** Dev and tests: forgets everything carried. */
export function clearResume(): void {
  pending = null;
  current = null;
  mercyMs = 0;
}
