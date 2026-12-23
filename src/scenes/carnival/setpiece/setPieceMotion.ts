/**
 * How the set-piece creatures move (pure, unit-tested). Each move is choreography, not chance: where a
 * piece is depends only on how long it has been out and the lane it was dealt, so the aim's lead can
 * run it forward exactly and a child can learn it. A piece waits unseen (`m.show` 0, so it cannot be
 * hit) while its warning plays, and whenever it is turning round off screen.
 */

import type { Bounds, Motion, Rng } from '../behaviours';
import { fitY, floorOf, height, passOf, width, restX } from './moveKit';
import { hop, hopsAcross, loom, sidestep, swing, zoom, zoomCross, zoomLane } from './movesA';
import { boomerang, dart, drop, figure8, parade } from './movesB';
import {
  BOOMERANG as BO,
  DART,
  DROP,
  FIGURE8 as F8,
  HOP,
  PARADE,
  SIDESTEP as SS,
  SWING,
  ZOOM,
} from './setPieceMotion.data';
import type { SetPieceMove } from './setPieceMoves';

export { loomNearness, loomScale, swingGeom } from './movesA';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Moves that face the way they travel; the rest keep one way round (a swing does not turn about). */
const FACES_TRAVEL: readonly SetPieceMove[] = [
  'zoom',
  'hop',
  'dart',
  'boomerang',
  'figure8',
  'parade',
];

/** Deals a fresh piece its lane and puts it where it waits. `m` comes from `spawnMotion` with its side, seed and age set. */
export function spawnSetPiece(
  b: SetPieceMove,
  m: Motion,
  size: number,
  bounds: Bounds,
  rng: Rng,
): void {
  const w = width(bounds);
  const h = height(bounds);
  m.life = Infinity;
  m.show = 0;
  m.vy = 0;
  m.vx = m.dir * 100;
  m.x = restX(m.dir > 0 ? -1 : 1, bounds, size);
  m.cx = bounds.left + w / 2;
  m.cy = fitY(bounds.top + h * (0.38 + 0.1 * rng()), bounds, size, h * 0.2);
  m.y = m.cy;
  if (b === 'swing') m.cx += (rng() - 0.5) * w * 0.1;
  if (b === 'loom') m.cx = bounds.left + w * (0.4 + 0.2 * rng());
  if (b === 'drop') {
    m.cx = bounds.left + w * (0.3 + 0.4 * rng());
    m.amp = DROP.bounces;
  }
  if (b === 'parade')
    m.cy = fitY(bounds.top + h * (0.3 + 0.12 * rng()), bounds, size, h * PARADE.wave);
  stepSetPiece(b, m, 0, bounds, size);
}

/** Moves `m` on by `dt` seconds (its age has already been advanced). */
export function stepSetPiece(
  b: SetPieceMove,
  m: Motion,
  dt: number,
  bounds: Bounds,
  size: number,
): void {
  const was = m.x;
  if (b === 'zoom') zoom(m, bounds, size);
  else if (b === 'loom') loom(m, bounds);
  else if (b === 'swing') swing(m, bounds, size);
  else if (b === 'hop') hop(m, bounds, size);
  else if (b === 'sidestep') sidestep(m, bounds, size);
  else if (b === 'drop') drop(m, dt, bounds, size);
  else if (b === 'dart') dart(m, bounds, size);
  else if (b === 'boomerang') boomerang(m, bounds, size);
  else if (b === 'figure8') figure8(m, bounds, size);
  else parade(m, dt, bounds, size);
  if (dt > 0 && FACES_TRAVEL.includes(b) && Math.abs(m.x - was) > 0.01) m.vx = (m.x - was) / dt;
}

/** Where a piece's warning points: the edge it is about to come from and the height, or above its landing spot. */
export interface Cue {
  readonly x: number;
  readonly y: number;
  readonly from: 'left' | 'right' | 'top';
}

/** The warning showing now for `m`, or null once it is out in the open. */
export function cueOf(b: SetPieceMove, m: Motion, bounds: Bounds, size: number): Cue | null {
  const side = (fromLeft: boolean, y: number): Cue => ({
    x: fromLeft ? bounds.left : bounds.right,
    y,
    from: fromLeft ? 'left' : 'right',
  });
  if (b === 'zoom') {
    const t = m.age - ZOOM.warn;
    const p = passOf(m, t, zoomCross(size), ZOOM.turn, bounds, size);
    if (t < 0) return side(m.dir > 0, zoomLane(m, 0, bounds, size));
    if (p.u <= 1 || p.k + 1 >= ZOOM.passes) return null;
    return side(p.z < p.a, zoomLane(m, p.k + 1, bounds, size));
  }
  if (b === 'swing') return m.age < SWING.warn ? { x: m.cx, y: bounds.top, from: 'top' } : null;
  if (b === 'drop') return m.age < DROP.warn ? { x: m.cx, y: bounds.top, from: 'top' } : null;
  const warn = {
    hop: HOP.warn,
    sidestep: SS.warn,
    dart: DART.warn,
    boomerang: BO.warn,
    figure8: F8.warn,
  };
  const w = warn[b as keyof typeof warn];
  if (w === undefined || m.age >= w) return null;
  const y = b === 'hop' || b === 'sidestep' ? floorOf(bounds, size) : m.y;
  return side(m.dir > 0, y);
}

/** A count that goes up each time a piece's feet (or its whole weight) come down: the show thumps on it. */
export function beatOf(b: SetPieceMove, m: Motion, bounds: Bounds, size: number): number {
  if (b === 'hop') {
    const n = hopsAcross(bounds);
    const p = passOf(m, m.age - HOP.warn, n * HOP.hopS, HOP.turn, bounds, size);
    return m.age < HOP.warn ? 0 : p.k * n + Math.min(n, Math.floor(clamp01(p.u) * n));
  }
  if (b === 'sidestep')
    return Math.floor(Math.max(0, m.age - SS.warn + SS.cycle - SS.step) / SS.cycle);
  if (b === 'drop') return m.age < DROP.warn ? 0 : DROP.bounces - Math.max(-1, Math.floor(m.amp));
  return 0;
}
