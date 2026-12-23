/**
 * The spend's pure rules (unit-tested in `tests/unit/spend.test.ts`): which gold pieces pour for a
 * price, when each leaves the purse and lands in the present, what the present's tag reads as they
 * land, the present's drop and swell, and the launcher's spring out of it at REVEAL.
 */

import { SPEND } from '../unlock.data';

export type PieceKind = 'coin' | 'bar' | 'bag';

const MILLION = 1_000_000;
const BILLION = 1_000_000_000;

/** The pieces that pour for `price`, bars and bags spread evenly among the coins; fewer on a low-power device. */
export function showerKinds(price: number, lowPower = false): PieceKind[] {
  const P = SPEND.pieces;
  const mix = price >= BILLION ? P.billion : price >= MILLION ? P.million : P.small;
  const total = mix.coins + mix.bars + mix.bags;
  const n = lowPower ? Math.min(P.lowPower, total) : total;
  const scale = n / total;
  const kinds: PieceKind[] = Array.from({ length: n }, () => 'coin');
  const place = (kind: PieceKind, count: number): void => {
    for (let j = 0; j < count; j++) {
      let at = Math.min(n - 1, Math.round(((j + 0.5) * n) / count - 0.5));
      while (kinds[at] !== 'coin' && at < n - 1) at++;
      while (kinds[at] !== 'coin' && at > 0) at--;
      kinds[at] = kind;
    }
  };
  place('bag', Math.round(mix.bags * scale));
  place('bar', Math.round(mix.bars * scale));
  return kinds;
}

/** When each of `n` pieces leaves the purse and lands, ms from t0: the landings spread evenly to `showerToMs`. */
export function showerTimes(n: number): { leave: number[]; land: number[] } {
  const first = SPEND.showerFromMs + SPEND.flyMs;
  const last = SPEND.showerToMs;
  const land = Array.from({ length: n }, (_, i) =>
    Math.round(n > 1 ? first + ((last - first) * i) / (n - 1) : last),
  );
  return { leave: land.map((t) => t - SPEND.flyMs), land };
}

/** What the present's tag reads once `landed` of `n` pieces are in: the price counting down to 0. */
export function tagLeft(price: number, landed: number, n: number): number {
  if (n <= 0) return 0;
  return Math.max(0, Math.round(price * (1 - Math.min(n, landed) / n)));
}

/** The present's drop `ms` after t0: how far above its place and its squash as it lands. */
export function dropAt(ms: number): { dy: number; sx: number; sy: number } {
  const k = Math.min(1, Math.max(0, ms / SPEND.dropMs));
  const fall = 0.65;
  if (k < fall) {
    const u = k / fall;
    return { dy: -SPEND.dropPx * (1 - u * u), sx: 1, sy: 1 };
  }
  const b = (k - fall) / (1 - fall);
  const squash = 0.14 * Math.sin(b * Math.PI) * (1 - b * 0.4);
  return { dy: 0, sx: 1 + squash, sy: 1 - squash };
}

/** The present's swell once `landed` pieces are in (each adds `swellPerPiece`, at most a fifth). */
export function presentSwell(landed: number): number {
  return 1 + Math.min(0.2, Math.max(0, landed) * SPEND.swellPerPiece);
}

/** The launcher's spring out of the present `ms` after REVEAL: 0.6 to 1.12 and back to 1. */
export function springAt(ms: number): number {
  if (!(ms >= 0)) return SPEND.springFrom;
  if (ms >= SPEND.springMs) return 1;
  const k = ms / SPEND.springMs;
  const peakAt = 0.55;
  if (k < peakAt) {
    const u = k / peakAt;
    return SPEND.springFrom + (SPEND.springPeak - SPEND.springFrom) * (1 - (1 - u) * (1 - u));
  }
  const u = (k - peakAt) / (1 - peakAt);
  return SPEND.springPeak + (1 - SPEND.springPeak) * u * (2 - u);
}

/** A point `u` (0 to 1) along a shallow arc from `a` to `b`, lifted `arc` px at its middle. */
export function arcPoint(
  a: { readonly x: number; readonly y: number },
  b: { readonly x: number; readonly y: number },
  u: number,
  arc: number,
): { x: number; y: number } {
  const c = Math.min(1, Math.max(0, u));
  return { x: a.x + (b.x - a.x) * c, y: a.y + (b.y - a.y) * c - arc * Math.sin(c * Math.PI) };
}
