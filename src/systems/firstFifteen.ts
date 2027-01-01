/**
 * The first fifteen seconds, measured (docs/WP1_SYSTEMS_2026-12-30.md, opportunity 31): `hit15/<low|ok>`
 * (the player's own bomb hits by 15 s of live play: 0 to 2 is low, 3 and more ok) and `first/throw/<tap|pull>`
 * (how the session's first throw was made). Each once a page session; four names. Fed by `CarnivalFire` (every
 * hit of the player's own bomb, the first throw) and by `BreakthroughSession.frame` (the clock).
 */

import * as poki from '../poki';
import { FIRST_FIFTEEN } from './armMarks.data';

export type ThrowKind = 'tap' | 'pull';

let hits = 0;
let decided = false;
let thrown = false;

/** `ok` from `FIRST_FIFTEEN.okFrom` own hits, else `low` (pure). */
export function hit15Bucket(ownHits: number): 'low' | 'ok' {
  return ownHits >= FIRST_FIFTEEN.okFrom ? 'ok' : 'low';
}

/** A shot's kind as the first-throw name: a pulled (or perfect) throw is `pull`, a lob or an unknown one `tap` (pure). */
export function throwKindOf(shot: { readonly kind: string; readonly click?: boolean } | null | undefined): ThrowKind {
  return shot && !shot.click && (shot.kind === 'pull' || shot.kind === 'perfect') ? 'pull' : 'tap';
}

/** The player's own bomb hit something; counted until the 15 s mark is decided. */
export function noteOwnHit(): void {
  if (!decided) hits++;
}

/** A throw was made; the session's first one is named. */
export function noteThrow(shot: { readonly kind: string } | null | undefined): void {
  if (thrown) return;
  thrown = true;
  poki.measure('first', 'throw', throwKindOf(shot));
}

/** The session's live clock, ms: at `FIRST_FIFTEEN.atS` the hit count is reported, once. */
export function firstFifteenFrame(liveMs: number): void {
  if (decided || liveMs < FIRST_FIFTEEN.atS * 1000) return;
  decided = true;
  poki.measure('hit15', hit15Bucket(hits), 'start');
}

/** Forgets the session (tests). */
export function resetFirstFifteen(): void {
  hits = 0;
  decided = false;
  thrown = false;
}
