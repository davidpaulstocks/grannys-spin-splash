/** The gust's pure rules (lane 11): when it is due, how far the sweep has gone, where the crop starts. */

import { GUST_SKIP_MS, GUST_SWEEP_MS, OPENING_POSTER_MS } from '../restore.data';

/** An input that cut the sweep short: when (ms since the gust began) and how far it had got. */
export interface GustSkip {
  readonly atMs: number;
  readonly from: number;
}

/** The gust plays only on a first-ever launch, in the first place, when the opening is set to `'gust'`. */
export function openingDue(
  opening: 'gust' | 'faded',
  firstEver: boolean,
  placeIndex: number,
): boolean {
  return opening === 'gust' && firstEver && placeIndex === 0;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

/** How far the sweep has gone, 0 to 1, `elapsedMs` after the gust began (the poster holds first). */
export function sweepProgress(
  elapsedMs: number,
  skip: GustSkip | null,
  posterMs = OPENING_POSTER_MS,
  sweepMs = GUST_SWEEP_MS,
  skipMs = GUST_SKIP_MS,
): number {
  const plain = clamp01((elapsedMs - posterMs) / sweepMs);
  if (!skip) return plain;
  return clamp01(skip.from + (1 - skip.from) * clamp01((elapsedMs - skip.atMs) / skipMs));
}

/** The skip an input at `atMs` makes: the sweep finishes from wherever it had got. */
export function skipAt(atMs: number, skip: GustSkip | null): GustSkip {
  if (skip) return skip;
  return { atMs, from: sweepProgress(atMs, null) };
}

/** The sweep's leading edge, px: from `margin` before `left` to `margin` past `left + width`. */
export function sweepX(progress: number, left: number, width: number, margin: number): number {
  return left - margin + clamp01(progress) * (width + margin * 2);
}

/** The crop of the coloured copy, in the picture's own px: it keeps what is right of `edgeX`. */
export function cropFromEdge(
  edgeX: number,
  imageLeft: number,
  scale: number,
  textureWidth: number,
  textureHeight: number,
): { x: number; width: number; height: number } {
  const x = Math.min(textureWidth, Math.max(0, (edgeX - imageLeft) / scale));
  return { x, width: textureWidth - x, height: textureHeight };
}

/** True once the sweep has finished. */
export function gustOver(progress: number): boolean {
  return progress >= 1;
}
