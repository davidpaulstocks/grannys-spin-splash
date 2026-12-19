/**
 * When the player has not hit the thing they are asked to hit (pure, unit-tested). Poki mobile
 * playtest, 2026-12-19: nobody was ever shown the target a second time, because the chair's hand
 * waited for a player who had stopped touching the screen and its ring went after three purchases,
 * so a thumb that kept steering never saw either (six of ten never broke the third padlock). Now
 * ANY waiting objective (the target chair, a quiet instrument a padlock needs, a pop-up) gets a ring
 * and a hand tapping ON it once it has stood unhit for `NAG.afterMs`, whatever the player's input.
 */

/** The nag's numbers. */
export const NAG = {
  /** The hand and ring come once an objective has been waiting this long, ms. */
  afterMs: 5_000,
  /** An aim that sits on it without hitting still gets the hand after this long, ms. */
  settledAfterMs: 9_000,
  /** A quiet instrument a waiting padlock needs gets its hand this soon, ms: the last thing left to do must never look like nothing. */
  padlockAfterMs: 2_500,
} as const;

/** How long the current objective has been the objective. */
export interface NagClock {
  readonly key: string | null;
  readonly ms: number;
}

/** Advances the clock by `dtMs`: the same key keeps counting, a new key (or none) starts over. */
export function tickNag(clock: NagClock, key: string | null, dtMs: number): NagClock {
  if (key === null) return { key: null, ms: 0 };
  return key === clock.key ? { key, ms: clock.ms + Math.max(0, dtMs) } : { key, ms: 0 };
}

/** What the rule reads each frame. */
export interface NagInput {
  readonly clock: NagClock;
  /** The player's aim has sat on the objective long enough for the usual hand to go away. */
  readonly settled: boolean;
  /** A scripted hand (the first-run demo, the thumb tutorial's glove, the mouse coach) is on or due: only one hand at a time. */
  readonly otherHand: boolean;
  /** The player has moved a pointer over the game (the first-run teaching owns a player who has not). */
  readonly steering: boolean;
  /** The objective is a quiet instrument a waiting padlock needs: the hand comes sooner. */
  readonly padlockQuiet?: boolean;
}

/** True when the ring and the tapping hand show on the objective. */
export function nagShows(i: NagInput): boolean {
  if (i.clock.key === null || i.otherHand || !i.steering) return false;
  if (i.padlockQuiet === true && !i.settled) return i.clock.ms >= NAG.padlockAfterMs;
  return i.clock.ms >= (i.settled ? NAG.settledAfterMs : NAG.afterMs);
}

/** The key that names "the same objective": its kind and id, and how many musicians are seated (a purchase starts a new wait). */
export function nagKey(kind: string | null, id: string | null, seated: number): string | null {
  return kind === null || id === null ? null : `${kind}|${id}|${seated}`;
}

/** The dotted line from the aim toward the target: its spacing and the most dots it shows. */
export const TRAIL = { spacingPx: 30, maxDots: 6, dotRadius: 7 } as const;

/**
 * Dots running from the aim `from` toward the objective `to`, evenly spaced, never past the objective
 * and at most `TRAIL.maxDots` of them (a short line that says "that way", not a road).
 */
export function trailDots(
  from: { x: number; y: number },
  to: { x: number; y: number },
): readonly { x: number; y: number }[] {
  const d = Math.hypot(to.x - from.x, to.y - from.y);
  if (d < TRAIL.spacingPx) return [];
  const count = Math.min(TRAIL.maxDots, Math.floor(d / TRAIL.spacingPx));
  const out: { x: number; y: number }[] = [];
  for (let i = 1; i <= count; i++) {
    const k = (i * TRAIL.spacingPx) / d;
    out.push({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k });
  }
  return out;
}
