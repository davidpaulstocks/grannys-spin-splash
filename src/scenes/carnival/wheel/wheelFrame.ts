/**
 * The wheel's motion as pure rules (unit-tested): the phases of the beat (idle, spin, land, fly), the
 * wheel's angle, the pegs it passes, and the map flight's camera. The wheel turns clockwise; segment `i`
 * stands at `i * 2pi / n` from the top, so the pointer (at the top) meets segments in descending index
 * as the angle grows, and the spin always ends with the winner under the pointer.
 */

import { IDLE_SPEED, SPIN_TURNS, WHEEL_TIME, type WheelTimes } from './wheel.data';

const TAU = Math.PI * 2;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** The wheel's beat: a start-to-finish length, ms. */
export const beatMs = (t: WheelTimes = WHEEL_TIME): number =>
  t.idleMs + t.spinMs + t.landMs + t.flightMs;
export const WHEEL_BEAT_MS = beatMs();

export type WheelPhase = 'idle' | 'spin' | 'land' | 'fly';

/** Where in the beat time `wt` (ms from its start) falls, and how far through that phase (0 to 1). */
export function phaseAt(
  wt: number,
  times: WheelTimes = WHEEL_TIME,
): { phase: WheelPhase; k: number } {
  const { idleMs, spinMs, landMs, flightMs } = times;
  if (wt < idleMs) return { phase: 'idle', k: clamp01(wt / idleMs) };
  if (wt < idleMs + spinMs) return { phase: 'spin', k: (wt - idleMs) / spinMs };
  if (wt < idleMs + spinMs + landMs) return { phase: 'land', k: (wt - idleMs - spinMs) / landMs };
  if (flightMs <= 0) return { phase: 'land', k: 1 };
  return { phase: 'fly', k: clamp01((wt - idleMs - spinMs - landMs) / flightMs) };
}

/** The wheel's angle at the end of the idle (it turns slowly from nothing). */
export const idleEndAngle = (times: WheelTimes = WHEEL_TIME): number =>
  (IDLE_SPEED * times.idleMs) / 1000;

/** The angle that puts segment `winner` of `n` under the pointer, past `from` by at least `SPIN_TURNS` whole turns. */
export function landingAngle(n: number, winner: number, from: number): number {
  const seg = TAU / Math.max(1, n);
  const base = -winner * seg;
  const need = from + SPIN_TURNS * TAU;
  return base + Math.ceil((need - base) / TAU) * TAU;
}

const easeOutQuart = (k: number): number => 1 - Math.pow(1 - k, 4);

/** The wheel's angle at beat time `wt`. */
export function angleAt(
  wt: number,
  n: number,
  winner: number,
  times: WheelTimes = WHEEL_TIME,
): number {
  const { idleMs, spinMs } = times;
  if (wt <= idleMs) return (IDLE_SPEED * wt) / 1000;
  const from = idleEndAngle(times);
  const to = landingAngle(n, winner, from);
  return from + (to - from) * easeOutQuart(clamp01((wt - idleMs) / spinMs));
}

/** How many segment edges (pegs) the pointer has passed at `angle`: a tick sounds each time it grows. */
export function pegsPassed(angle: number, n: number): number {
  const seg = TAU / Math.max(1, n);
  return Math.floor((angle + seg / 2) / seg);
}

/** The pointer's flick as a peg goes by (0 to 1, a sawtooth from the last peg), for the pointer to tilt on. */
export function pointerFlick(angle: number, n: number): number {
  const seg = TAU / Math.max(1, n);
  const into = (((angle + seg / 2) % seg) + seg) % seg;
  return 1 - into / seg;
}

/** What a press does at beat time `wt`: the time it jumps to (idle: the spin starts; spin: it lands), or null (nothing left to hurry: the moment skips). */
export function pressTarget(wt: number, times: WheelTimes = WHEEL_TIME): number | null {
  const { idleMs, spinMs } = times;
  if (wt < idleMs) return idleMs;
  if (wt < idleMs + spinMs) return idleMs + spinMs;
  return null;
}

/** The winning segment's swell as it lands (a pop up and settle, 0 to about 1.15). */
export function landSwell(k: number): number {
  const c = clamp01(k);
  return c < 0.6 ? (c / 0.6) * 1.15 : 1.15 - 0.15 * ((c - 0.6) / 0.4);
}

/** A tile on the board: column and row (the journey's order, row by row). */
export interface Tile {
  readonly col: number;
  readonly row: number;
}

/** The board's width in tiles. */
export const BOARD_COLS = 5;

/** The tile of the world at journey index `i`. */
export const tileOf = (i: number): Tile => ({
  col: i % BOARD_COLS,
  row: Math.floor(i / BOARD_COLS),
});

/** The map flight at `k` (0 to 1): the camera (centre in tiles, zoom as tiles across the view), the bus's place and heading along the arc, how much of the dotted trail is laid and the destination's pop. A far hop pulls the camera back to the whole route and then zooms into the destination; a near hop stays close. */
export interface Flight {
  readonly camX: number;
  readonly camY: number;
  /** Tiles across the view (bigger is further out). */
  readonly span: number;
  readonly busX: number;
  readonly busY: number;
  readonly heading: number;
  readonly trail: number;
  readonly pop: number;
}

/** Where the flight's arc bows to: a quarter of the way's length off the straight line, upward. */
function arcPoint(a: Tile, b: Tile, t: number): { x: number; y: number } {
  const mx = (a.col + b.col) / 2;
  const my = (a.row + b.row) / 2 - Math.hypot(b.col - a.col, b.row - a.row) * 0.22;
  const u = 1 - t;
  return {
    x: u * u * a.col + 2 * u * t * mx + t * t * b.col,
    y: u * u * a.row + 2 * u * t * my + t * t * b.row,
  };
}

export function flightAt(k: number, from: Tile, to: Tile): Flight {
  const c = clamp01(k);
  const dist = Math.hypot(to.col - from.col, to.row - from.row);
  // The bus flies in the middle of the beat; the camera is out before it and in on the destination after.
  const fly = clamp01((c - 0.12) / 0.62);
  const t = fly * fly * (3 - 2 * fly);
  const here = arcPoint(from, to, t);
  const ahead = arcPoint(from, to, Math.min(1, t + 0.02));
  const outSpan = Math.max(3, dist + 2.4);
  const inSpan = 2.4;
  const zoomIn = clamp01((c - 0.62) / 0.38);
  const zi = zoomIn * zoomIn * (3 - 2 * zoomIn);
  const span = outSpan + (inSpan - outSpan) * zi;
  const mid = { x: (from.col + to.col) / 2, y: (from.row + to.row) / 2 };
  return {
    camX: mid.x + (to.col - mid.x) * zi,
    camY: mid.y + (to.row - mid.y) * zi,
    span,
    busX: here.x,
    busY: here.y,
    heading: Math.atan2(ahead.y - here.y, ahead.x - here.x) + Math.PI / 2,
    trail: t,
    pop: clamp01((c - 0.74) / 0.26),
  };
}
