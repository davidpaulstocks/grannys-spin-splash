/**
 * The unlock moment's pure rules (unit-tested; docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md sections 3 to
 * 5 and 10): how warm the launcher glows, when a full bar opens, how each tier's moment is timed, the
 * hero swell, the power shot's spec and the chime's notes. Where things are placed is `unlockPlace.ts`.
 */

import type { LauncherSpec } from '../launchers/launcher.types';
import { CATCH, CHIME, OPEN, POWER, READY, SPEND, WARM } from './unlock.data';

/** How a prize was opened: by the player's shot, from the pouch on an empty wall, or from the pouch after the wait. */
export type OpenedBy = 'shot' | 'empty' | 'wait';

/** Launchers on the ladder a player owns after their first unlock: the starter and that one. */
const FIRST_UNLOCK_OWNED = 2;

/** The glow's alpha for a bar `share` full (0 below `WARM.fromShare`). */
export function warmth(share: number): number {
  if (!(share >= WARM.fromShare)) return 0;
  const k = Math.min(1, (share - WARM.fromShare) / (1 - WARM.fromShare));
  return WARM.base + WARM.rise * k * (2 - k);
}

/** What the READY rule reads each frame. */
export interface ReadyAsk {
  readonly full: boolean;
  /** Something has the stage (or, upright, the boss's bar has the bar's place). */
  readonly busy: boolean;
  /** Since the last purchase, ms (none yet: Infinity). */
  readonly sinceBuyMs: number;
  /** Since READY began (the bar full and the stage free), ms; negative when it has not. */
  readonly sinceReadyMs: number;
  /** How long after READY began the latest landing came, ms (null: none since READY began). */
  readonly landedAfterReadyMs: number | null;
  /** How long after the last gold burst that landing came, ms (no burst: Infinity). */
  readonly landedAfterBurstMs: number;
  /** Nothing solid is on the wall. */
  readonly emptyWall: boolean;
  /** The 30 s between purchases (`BUY.minGapMs`). */
  readonly minGapMs: number;
}

/**
 * Whether READY ends now, and how (null: not yet). Never while something has the stage or within
 * `minGapMs` of the last purchase; else the first shot to land `READY.minMs` after READY began (and
 * `READY.afterBurstMs` after a gold burst), or from the pouch on an empty wall after `READY.emptyMs`,
 * or after `READY.waitMaxMs` whatever happens.
 */
export function readyOpens(a: ReadyAsk): OpenedBy | null {
  if (!a.full || a.busy || a.sinceBuyMs < a.minGapMs || a.sinceReadyMs < 0) return null;
  const landed = a.landedAfterReadyMs;
  if (landed !== null && landed >= READY.minMs && a.landedAfterBurstMs >= READY.afterBurstMs)
    return 'shot';
  if (a.emptyWall && a.sinceReadyMs >= READY.emptyMs) return 'empty';
  if (a.sinceReadyMs >= READY.waitMaxMs) return 'wait';
  return null;
}

/** How one tier's moment is shaped (section 3's table). `big`: a tier's first launcher, or the first unlock ever. */
export interface UnlockFeel {
  readonly holdMs: number;
  /** When the dive starts (REVEAL plus the hold) and when it reaches her hands, ms after the opening. */
  readonly flyAtMs: number;
  readonly catchMs: number;
  readonly swellPeak: number;
  readonly edgePeak: number;
  readonly chimeNotes: number;
  readonly shimmer: boolean;
  readonly thirdRing: boolean;
  readonly boom: boolean;
  readonly cymbal: boolean;
  readonly powerShots: number;
}

/**
 * The long version (section 5.4): a tier's first launcher (`isOpener`), or the player's first unlock
 * ever (`owned`, the ladder's launchers owned once it is bought, is then the starter and this one).
 */
export function isBigMoment(opener: boolean, owned: number): boolean {
  return opener || owned <= FIRST_UNLOCK_OWNED;
}

/** How long it is held up, ms. */
export function holdMs(rank: number, big = false): number {
  const r = Math.min(OPEN.holdRankCap, Math.max(0, Math.floor(rank)));
  return OPEN.holdBaseMs + OPEN.holdPerRankMs * r + (big ? OPEN.bigExtraMs : 0);
}

/** The swell's peak for a rank. */
export function swellPeak(rank: number): number {
  return Math.min(CATCH.swellMax, CATCH.swellBase + CATCH.swellPerRank * Math.max(0, rank));
}

/** The chime's length in notes for a rank. */
export function chimeCount(rank: number): number {
  const n = CHIME.baseNotes + Math.floor(Math.max(0, rank) / CHIME.ranksPerNote);
  return Math.min(CHIME.maxNotes, n);
}

/** Everything a rank's moment needs. */
export function feelOf(rank: number, big = false): UnlockFeel {
  const r = Math.max(0, Math.floor(rank));
  const hold = holdMs(r, big);
  const flyAtMs = SPEND.revealMs + hold;
  return {
    holdMs: hold,
    flyAtMs,
    catchMs: flyAtMs + OPEN.flyMs,
    swellPeak: swellPeak(r),
    edgePeak: Math.min(OPEN.edgeMax, OPEN.edgeBase + OPEN.edgePerRank * r),
    chimeNotes: chimeCount(r),
    shimmer: r >= CHIME.shimmerFrom,
    thirdRing: r >= CATCH.thirdRingFrom,
    boom: r >= CHIME.boomFrom,
    cymbal: r >= CHIME.cymbalFrom,
    powerShots: big ? POWER.bigShots : POWER.shots,
  };
}

/**
 * The hero swell `ms` after the catch: at its peak at once (the slam), held near it for
 * `CATCH.swellHoldMs`, then a damped bounce `e^(-t/tau) cos(2 pi t / period)`, tapered so it ends at
 * exactly 1 at `CATCH.swellMs` and stays there. With reduced motion: `CATCH.reducedPeak` falling
 * straight to 1, no bounce.
 */
export function swellAt(ms: number, rank: number, reduced = false): number {
  if (!(ms >= 0) || ms >= CATCH.swellMs) return 1;
  if (reduced) {
    const u = ms / CATCH.swellMs;
    return 1 + (CATCH.reducedPeak - 1) * (1 - u) * (1 - u);
  }
  const lift = swellPeak(rank) - 1;
  if (ms < CATCH.swellHoldMs) return 1 + lift * (1 - CATCH.swellSag * (ms / CATCH.swellHoldMs));
  const t = ms - CATCH.swellHoldMs;
  const span = CATCH.swellMs - CATCH.swellHoldMs;
  const taper = 1 - (t / span) * (t / span);
  const wave = Math.exp(-t / CATCH.swellTauMs) * Math.cos((2 * Math.PI * t) / CATCH.swellPeriodMs);
  return 1 + lift * (1 - CATCH.swellSag) * wave * taper;
}

/** The power shot: the same launcher and payload, a bigger bomb, a wider splash, a thump. */
export function powerSpec(own: LauncherSpec): LauncherSpec {
  return {
    ...own,
    size: own.size * POWER.sizeMul,
    splash: Math.min(POWER.splashMax, Math.max(POWER.splashMin, own.splash * POWER.splashMul)),
    shake: Math.max(own.shake, POWER.shakeMin),
  };
}

/** How long after the release the launcher is put back: a burst launcher waits for its bombs, ms. */
export function powerWindowMs(own: LauncherSpec): number {
  return own.burst > 1 ? own.burst * own.burstGapMs + POWER.burstTailMs : POWER.windowMs;
}

const OCTAVE = 12;
const FIFTH = 7;

/** The chord's root, in the octave nearest `CHIME.startNear` (MIDI). With no chord: G major's. */
export function chimeRoot(chord: readonly number[]): number {
  const notes = chord.length > 0 ? chord : CHIME.fallbackChord;
  const pc = (((notes[0] ?? 0) % OCTAVE) + OCTAVE) % OCTAVE;
  const base = CHIME.startNear - OCTAVE / 2;
  const m = base + ((((pc - base) % OCTAVE) + OCTAVE) % OCTAVE);
  return m;
}

/**
 * The chime's notes (MIDI), rising: the chord's root near C5, then up through the chord's own tones
 * (root, third, fifth, octave, then on up), `chimeCount(rank)` of them. With no chord: G major.
 */
export function chimeNotes(chord: readonly number[], rank: number): number[] {
  const notes = chord.length > 0 ? chord : CHIME.fallbackChord;
  const root = chimeRoot(notes);
  const rootPc = root % OCTAVE;
  const steps = [
    ...new Set(notes.map((n) => (((n % OCTAVE) - rootPc + OCTAVE) % OCTAVE) as number)),
  ].sort((a, b) => a - b);
  const out: number[] = [];
  const n = chimeCount(rank);
  for (let oct = 0; out.length < n; oct++)
    for (const s of steps) {
      if (out.length >= n) break;
      out.push(root + oct * OCTAVE + s);
    }
  return out;
}

/** The "ta-DA" at the catch, and the cue at 90%: the chord's fifth, then its root an octave up (MIDI). */
export function tadaNotes(chord: readonly number[]): [number, number] {
  const root = chimeRoot(chord);
  return [root + FIFTH, root + OCTAVE];
}

/** MIDI note to Hz. */
export function midiHz(m: number): number {
  return 440 * Math.pow(2, (m - 69) / OCTAVE);
}
