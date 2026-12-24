/**
 * The villain's hoard as pure rules (unit-tested in `tests/unit/hoard.test.ts`): how much each of its
 * three parts pays, which links have snapped at a share of his health, how the gold at his fall is
 * split into pieces that sum exactly, where they hang, and which part of the spill is playing.
 */

import { bossBarLayout } from '../../bossBarRules';
import { HOARD_CHEST, HOARD_PARTS, SPILL } from './hoard.data';

/** The gold one snapped link lets fall from a hoard of `total`. */
export function linkGold(total: number): number {
  return Math.max(0, Math.floor(total * HOARD_PARTS.linkShare));
}

/** The three parts of a hoard of `total`: two links and the spill. They always sum to `total` exactly. */
export function hoardParts(total: number): [number, number, number] {
  const t = Math.max(0, Math.floor(total));
  const a = linkGold(t);
  return [a, a, t - 2 * a];
}

/** How many links have snapped at health `share` (1 full, 0 beaten): never fewer than `before` (a snapped link stays snapped). */
export function linksSnapped(share: number, before = 0): number {
  let n = 0;
  for (const at of HOARD_PARTS.linksAt) if (share <= at + 1e-9) n++;
  return Math.max(before, n);
}

/** What the spill still owes at the fall: the villain's whole gold `total` less what the links have paid (never below 0). */
export function spillOwed(total: number, paid: number): number {
  return Math.max(0, Math.floor(total) - Math.max(0, Math.floor(paid)));
}

/** What a spilled piece is drawn as. */
export type SpillKind = 'coin' | 'bar' | 'bag';

/** The kind of the `i`th piece: the first two are bags, the next three bars, the rest coins. */
export function spillKind(i: number): SpillKind {
  return i < 2 ? 'bag' : i < 5 ? 'bar' : 'coin';
}

const WEIGHT: Readonly<Record<SpillKind, number>> = { bag: 4, bar: 2, coin: 1 };

/**
 * `gold` split into at most `n` whole pieces that sum to it exactly, weighted by their kind (a bag four
 * coins, a bar two), the biggest first; never a piece of nothing.
 */
export function spillPieces(gold: number, n: number): { gold: number; kind: SpillKind }[] {
  const g = Math.max(0, Math.floor(gold));
  const count = Math.max(0, Math.min(Math.floor(n), g));
  if (count === 0) return [];
  const kinds = Array.from({ length: count }, (_, i) => spillKind(i));
  const sum = kinds.reduce((a, k) => a + WEIGHT[k], 0);
  // Every piece gets at least 1; the rest is shared by weight, the remainder to the biggest first.
  const spare = g - count;
  const raw = kinds.map((k) => (spare * WEIGHT[k]) / sum);
  const out = raw.map((r, i) => ({ gold: 1 + Math.floor(r), kind: kinds[i] ?? 'coin' }));
  let left = g - out.reduce((a, p) => a + p.gold, 0);
  for (let i = 0; left > 0; i = (i + 1) % count, left--) {
    const p = out[i];
    if (p) p.gold++;
  }
  return out;
}

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** Where `n` pieces hang, in an arch of `radius` over `at` (the chest), from up-left round to up-right. */
export function archSpots(n: number, at: Pt, radius: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 0.5 : i / (n - 1);
    // Two rings so twelve pieces never sit on each other: odd ones a little further out.
    const r = radius * (i % 2 === 0 ? 1 : 0.72);
    const a = Math.PI * (1.1 + 0.8 * k);
    out.push({ x: at.x + Math.cos(a) * r * 1.25, y: at.y + Math.sin(a) * r });
  }
  return out;
}

/** The index of the hanging piece within `reach` of (x, y), nearest first (-1: none). */
export function pieceAt(
  x: number,
  y: number,
  spots: readonly (Pt | null)[],
  reach: number,
): number {
  let best = -1;
  let bestD = reach;
  spots.forEach((p, i) => {
    if (!p) return;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d <= bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}

export type SpillPhase = 'wait' | 'drop' | 'open' | 'hang' | 'collect' | 'done';

/** Which part of the spill plays `t` ms after the villain is beaten. */
export function spillPhase(t: number): SpillPhase {
  if (t < SPILL.dropAtMs) return 'wait';
  if (t < SPILL.landAtMs) return 'drop';
  if (t < SPILL.outAtMs) return 'open';
  if (t < SPILL.collectAtMs) return 'hang';
  return t < SPILL.collectAtMs + SPILL.fadeMs ? 'collect' : 'done';
}

/** The lid's state (0 shut to 4 overflowing) `t` ms after the villain is beaten: it swaps over `lidMs` once the chest has landed. */
export function lidState(t: number, lowPower = false): number {
  const k = (t - SPILL.landAtMs) / SPILL.lidMs;
  if (k <= 0) return 0;
  if (lowPower) return k < 0.5 ? 0 : 4;
  return Math.min(4, Math.floor(k * 4) + 1);
}

/** Where the small chest stands for a view (the bar's left end, inset), and the two links on the bar (the first at two thirds, the second at one third). */
export function hoardSpots(v: {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly portrait: boolean;
}): { chest: Pt; links: [Pt, Pt]; barLeft: number; barW: number; barY: number } {
  const b = bossBarLayout(v.left, v.right, v.top, v.portrait);
  const barLeft = b.cx - b.width / 2;
  const [first, second] = HOARD_PARTS.linksAt;
  return {
    chest: { x: barLeft - HOARD_CHEST.insetPx, y: b.barY },
    links: [
      { x: barLeft + b.width * first, y: b.barY },
      { x: barLeft + b.width * second, y: b.barY },
    ],
    barLeft,
    barW: b.width,
    barY: b.barY,
  };
}

/** Whether a glint is showing `t` ms into the world (one soft sparkle every `glintEveryMs`). */
export function glintShare(t: number): number {
  const c = t % HOARD_CHEST.glintEveryMs;
  return c < HOARD_CHEST.glintMs ? Math.sin((c / HOARD_CHEST.glintMs) * Math.PI) : 0;
}

/** What the small chest's showing reads. */
export interface HoardShowAsk {
  /** It has gone into this round's spill. */
  readonly spent: boolean;
  /** The villain's gold (nothing when every launcher is owned). */
  readonly total: number;
  readonly coldOpen: boolean;
  readonly play: boolean;
  /** The villain is fighting, so his health bar is on screen. */
  readonly fight: boolean;
}

/**
 * Whether the small chest shows: only hanging from the villain's health bar, in his fight. Before
 * that it floated alone near the top of the wall and read as a second purse (the owner, 2026-12-24:
 * "Why this additional treasure chest top left?").
 */
export function hoardShown(a: HoardShowAsk): boolean {
  return !a.spent && a.total > 0 && !a.coldOpen && a.play && a.fight;
}
