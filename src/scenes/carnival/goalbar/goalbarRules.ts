/** The goal bar's rules (pure, unit-tested): the real padlock progress as a bar, a counter, milestones and when words may show. */

import { LOCK_ROUND_SCALE, LOCK_THRESHOLDS } from '../arc.data';
import type { TargetKind } from '../targets.data';
import { GOALBAR as G, GOALBAR_PARAM } from './goalbar.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Whether the bar is on: the switch, and `?goalbar=0` in a test build. */
export function goalbarOn(on: boolean, search: string, links: boolean): boolean {
  return on && !(links && new URLSearchParams(search).get(GOALBAR_PARAM) === '0');
}

/** Where the cage's story stands, as the bar shows it. */
export interface Segment {
  /** Padlocks broken (0 to 3). */
  readonly broken: number;
  /** Splashes made toward the next padlock, and how many it takes. */
  readonly hits: number;
  readonly goal: number;
  /** 0 to 1 of the whole bar: broken padlocks plus the share of the next. */
  readonly fill: number;
}

/**
 * The bar from the story's lock progress (the same number that lights the padlocks, so difficulty is
 * unchanged), the round (0-based) and the padlocks already broken. The last padlock is lit only by the
 * boss, so the bar holds just short of full until then.
 */
export function segmentOf(progress: number, round: number, broken: number): Segment {
  const b = Math.min(G.locks, Math.max(0, broken));
  const scale = 1 + LOCK_ROUND_SCALE * round;
  const idx = Math.min(G.locks - 1, b);
  const lo = idx === 0 ? 0 : (LOCK_THRESHOLDS[idx - 1] ?? 0) * scale;
  const hi = (LOCK_THRESHOLDS[idx] ?? lo + 1) * scale;
  const goal = Math.max(1, Math.round(hi - lo));
  const share = b >= G.locks ? 1 : clamp01((progress - lo) / Math.max(1e-6, hi - lo));
  const hits = Math.min(goal, Math.floor(share * goal));
  const raw = (b + share) / G.locks;
  return { broken: b, hits, goal, fill: b >= G.locks ? 1 : Math.min(raw, 1 - G.shortOfFull) };
}

/** Where each padlock sits along the bar (0 to 1): the thirds, the last at the end. */
export function milestones(): number[] {
  return Array.from({ length: G.locks }, (_, i) => (i + 1) / G.locks);
}

/** The shown fill moves toward the real one at `G.catchUp` a second; it drops at once. */
export function shownFill(shown: number, real: number, dtMs: number): number {
  return real <= shown ? clamp01(real) : Math.min(clamp01(real), shown + (G.catchUp * dtMs) / 1000);
}

/** A piece for a creature that took several hits (or stole, or blocked) is the big one. */
export function isBigPiece(kind: TargetKind): boolean {
  return kind === 'giant' || kind === 'blocker' || kind === 'thief';
}

/** Whether a splashed creature sends a piece: not the caged singer's own kind. */
export function sendsPiece(kind: TargetKind): boolean {
  return kind !== 'singer';
}

/** Whether the bar shows: the cage is in its corner (not held in a close-up, not in the finale), no villain, play on. */
export function barVisible(a: {
  caged: boolean;
  held: boolean;
  finale: boolean;
  boss: boolean;
  playing: boolean;
}): boolean {
  return a.caged && !a.held && !a.finale && !a.boss && a.playing;
}

/** The words of FREE <NAME>! may show only for a player's very first show, in the first place, once a session. */
export function freeBannerAllowed(a: {
  firstEver: boolean;
  placeIndex: number;
  alreadyShown: boolean;
}): boolean {
  return a.firstEver && a.placeIndex === 0 && !a.alreadyShown;
}

/** The first-ever picture lesson at `ms`: how far the demo fill has run (0 to 1), the cage open, and how big/centred the bar is held (0 to 1). */
export function introFrame(ms: number): {
  demo: number;
  open: boolean;
  held: number;
  done: boolean;
} {
  const t = ms / G.intro.ms;
  const demo = clamp01((t - 0.15) / 0.6);
  const held = t < 0.85 ? 1 : clamp01(1 - (t - 0.85) / 0.15);
  return { demo, open: t >= 0.78, held: t >= 1 ? 0 : held, done: t >= 1 };
}

/** A hue for a place's pieces (the singer's colour), the same every time: from its id. */
export function placeTint(placeId: string): number {
  let h = 0;
  for (let i = 0; i < placeId.length; i++) h = (h * 31 + placeId.charCodeAt(i)) % 360;
  // HSL (h, 0.85, 0.6) to RGB.
  const s = 0.85;
  const l = 0.6;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number): number => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return (f(0) << 16) | (f(8) << 8) | f(4);
}
