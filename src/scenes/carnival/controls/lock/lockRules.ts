/** Pure rules of the lock-on: which targets wear brackets, when a lock is kept or handed over, how the brackets snap in (no Phaser, unit-tested). */

import type { AimEntry } from '../aimRules';
import { gapTo, prizeAt } from '../aimRules';
import { snapLanding, type Pt } from '../slingRules';

/** Every number of the lock-on (px and ms). */
export const LOCK = {
  /** At most this many brackets at once (a triple launcher locks three). */
  maxSlots: 3,
  /** Brackets start this many times wider than their final size, and snap in over `acquireMs`. */
  startScale: 2.1,
  acquireMs: 150,
  /** The "clack": the brackets close a little too far, then settle. */
  dipScale: 0.92,
  settleMs: 100,
  fadeInMs: 60,
  /** A lock whose target is no longer aimed at is held this long before it lets go (no flicker). */
  holdMs: 120,
  /** A new target must be aimed at this long before an old lock hands over to it. */
  switchDelayMs: 60,
  /** The brackets slide across to a new target over this long. */
  slideMs: 160,
  /** A fired lock flashes and fades over this long. */
  flashMs: 220,
  /** The smallest half-extent of a bracket box, px, and its padding over the body. */
  minHalf: 34,
  bodyPad: 1.12,
  /** A lead of at least this many px shows a chevron ahead of the body. */
  leadChevronPx: 44,
  /** Inner ring: turns this fast (rad/s) and pulses this fast (Hz). */
  spinRadS: 1.6,
  pulseHz: 2,
  /** Quietest gap between two lock ticks, ms. */
  tickGapMs: 140,
} as const;

/** What the brackets need to know of one locked creature. */
export interface LockTarget {
  readonly id: number;
  /** Where the bomb is aimed (the body's centre, led for its motion; the weak point on a boss). */
  readonly x: number;
  readonly y: number;
  /** Where the player sees it now (the brackets track this). */
  readonly seenX: number;
  readonly seenY: number;
  /** Half the bracket box, px. */
  readonly half: number;
  readonly boss: boolean;
}

/** The lock-on's view of an aim entry. */
export function lockTargetOf(e: AimEntry): LockTarget {
  const body = e.t.body ?? e.t.r * 1.3;
  const seen = e.seen ?? e.t;
  return {
    id: e.id,
    x: e.t.x,
    y: e.t.y,
    seenX: seen.x,
    seenY: seen.y,
    half: Math.max(LOCK.minHalf, body * LOCK.bodyPad),
    boss: !!e.t.boss,
  };
}

/**
 * The creatures to wear brackets: the one the main landing is on (first) and, for a fan of bombs,
 * the ones the other bombs land on or beside; no fixtures, no repeats, at most `LOCK.maxSlots`.
 */
export function lockSet(
  main: AimEntry | null,
  others: readonly Pt[],
  entries: readonly AimEntry[],
): LockTarget[] {
  const found: AimEntry[] = [];
  const add = (e: AimEntry | null): void => {
    if (e && (!e.t.fixed || e.t.prize) && !found.some((f) => f.id === e.id)) found.push(e);
  };
  add(main);
  for (const p of others) add(snapLanding(p, entries));
  // A prize (the heart) always keeps its bracket: prizes first, then the cap cuts creatures.
  const ordered = [...found.filter((e) => e.t.prize), ...found.filter((e) => !e.t.prize)];
  return ordered.slice(0, LOCK.maxSlots).map(lockTargetOf);
}

/** The creature a flick or a crosshair at `p` is on or touching (a few px of slack), if any. */
export function lockForPoint(p: Pt, entries: readonly AimEntry[]): LockTarget[] {
  const prize = prizeAt(p.x, p.y, entries);
  if (prize) return [lockTargetOf(prize)];
  let best: AimEntry | null = null;
  let bestGap = 6;
  for (const e of entries) {
    if (e.t.fixed) continue;
    const gap = gapTo(e, p.x, p.y);
    if (gap <= bestGap) {
      bestGap = gap;
      best = e;
    }
  }
  return best ? [lockTargetOf(best)] : [];
}

/** One bracket set's bookkeeping. */
export interface SlotState {
  /** The locked creature, or null when the slot is free. */
  id: number | null;
  /** Ms since the target stopped being aimed at (0 while it is). */
  lostMs: number;
  /** A new target waiting to take this slot over, and for how long it has been aimed at. */
  pendingId: number | null;
  pendingMs: number;
  /** Fired and flashing out: the slot takes no part in locking. */
  frozen: boolean;
}

export type LockEvent =
  | { readonly kind: 'acquire'; readonly slot: number; readonly id: number }
  | { readonly kind: 'switch'; readonly slot: number; readonly id: number; readonly from: number }
  | { readonly kind: 'release'; readonly slot: number; readonly id: number };

/** A fresh, free slot. */
export function freeSlot(): SlotState {
  return { id: null, lostMs: 0, pendingId: null, pendingMs: 0, frozen: false };
}

/**
 * Steps the slots by `dtMs` toward the creatures `wanted` (in priority order). A creature already
 * held stays; one lost is held `holdMs` before it lets go; a newcomer takes a free slot at once,
 * or, when a lost lock is being held, takes that one over (a hand-over) once aimed at for
 * `switchDelayMs`. Changes `slots` in place and returns what happened.
 */
export function reconcile(
  slots: SlotState[],
  wanted: readonly number[],
  dtMs: number,
): LockEvent[] {
  const events: LockEvent[] = [];
  const live = slots.filter((s) => !s.frozen);
  for (const s of live) {
    if (s.id === null) continue;
    if (wanted.includes(s.id)) {
      s.lostMs = 0;
      s.pendingId = null;
      s.pendingMs = 0;
    } else s.lostMs += dtMs;
  }
  for (const id of wanted) {
    if (live.some((s) => s.id === id)) continue;
    const lost = live.find((s) => s.id !== null && s.lostMs > 0);
    if (lost) {
      if (lost.pendingId !== id) {
        lost.pendingId = id;
        lost.pendingMs = 0;
      }
      lost.pendingMs += dtMs;
      if (lost.pendingMs >= LOCK.switchDelayMs) {
        events.push({ kind: 'switch', slot: slots.indexOf(lost), id, from: lost.id as number });
        lost.id = id;
        lost.lostMs = 0;
        lost.pendingId = null;
        lost.pendingMs = 0;
      }
      continue;
    }
    const free = live.find((s) => s.id === null);
    if (free) {
      free.id = id;
      free.lostMs = 0;
      events.push({ kind: 'acquire', slot: slots.indexOf(free), id });
    }
  }
  for (const s of live) {
    if (s.id !== null && s.lostMs >= LOCK.holdMs) {
      events.push({ kind: 'release', slot: slots.indexOf(s), id: s.id });
      s.id = null;
      s.lostMs = 0;
      s.pendingId = null;
      s.pendingMs = 0;
    }
  }
  return events;
}

/** How wide the bracket box is against its final size, `ageMs` after the lock: wide, snapping in with a little over-close, then settled. */
export function bracketScale(ageMs: number): number {
  const a = Math.max(0, ageMs);
  if (a < LOCK.acquireMs) {
    const k = 1 - Math.pow(1 - a / LOCK.acquireMs, 3);
    return LOCK.startScale + (LOCK.dipScale - LOCK.startScale) * k;
  }
  if (a < LOCK.acquireMs + LOCK.settleMs) {
    const k = (a - LOCK.acquireMs) / LOCK.settleMs;
    return LOCK.dipScale + (1 - LOCK.dipScale) * (1 - (1 - k) * (1 - k));
  }
  return 1;
}

/** How visible the brackets are `ageMs` after the lock (they fade in fast). */
export function bracketAlpha(ageMs: number): number {
  return Math.min(1, Math.max(0, ageMs) / LOCK.fadeInMs);
}

/** How far a slide has run, 0 to 1 (ease out). */
export function slideShare(slideMs: number): number {
  const t = Math.min(1, Math.max(0, slideMs) / LOCK.slideMs);
  return 1 - (1 - t) * (1 - t);
}

/** Whether the aim leads the creature far enough to show a chevron, and the unit direction of the lead. */
export function leadChevron(t: LockTarget): { dx: number; dy: number } | null {
  const dx = t.x - t.seenX;
  const dy = t.y - t.seenY;
  const d = Math.hypot(dx, dy);
  return d >= LOCK.leadChevronPx ? { dx: dx / d, dy: dy / d } : null;
}

/** A dotted path ended on the locked creature's centre (the bomb icon's place); unchanged with no lock. */
export function lockedPath(
  points: readonly Pt[],
  end: Pt,
  locks: readonly LockTarget[],
): { points: readonly Pt[]; end: Pt } {
  const main = locks[0];
  const from = points[0];
  if (!main || !from) return { points, end };
  const centre = { x: main.x, y: main.y };
  return { points: [from, centre], end: centre };
}
