/**
 * THE ENCORE as pure rules (unit-tested): the charge from the player's pops, how full each line-up face's
 * ring is, when a full meter fires, which creature each note goes for, where the faces stand on show, and
 * the boss's capped chip.
 */

import { CHARGE, NOTES, SHOW } from './encore.data';

/** The charge after `pops` more of the player's own (0 to 1). */
export function chargeAfter(charge: number, pops: number): number {
  if (!(pops > 0)) return charge;
  return Math.min(1, charge + pops / CHARGE.pops);
}

/** How full face `k` of `n` is (0 to 1): the faces fill one after another. */
export function faceFill(charge: number, k: number, n: number): number {
  if (n <= 0) return 0;
  return Math.max(0, Math.min(1, charge * n - k));
}

/** What the clock needs to decide. */
export interface FireCheck {
  readonly charge: number;
  /** ms since the last Encore (Infinity for none yet). */
  readonly sinceMs: number;
  /** ms the meter has been full and waiting. */
  readonly heldMs: number;
  /** Nothing may fire at all (no line-up, not playing, the cage, the win, the cold open, a pick). */
  readonly blocked: boolean;
  /** A level-up or the boss's wind-up: wait for it, at most `holdMaxMs`. */
  readonly busy: boolean;
}

/** Whether the Encore fires now. */
export function shouldFire(c: FireCheck): boolean {
  if (c.blocked || c.charge < 1 || c.sinceMs < CHARGE.gapMs) return false;
  return !c.busy || c.heldMs >= CHARGE.holdMaxMs;
}

/** How many notes each musician throws in a band of `n`. */
export function notesEach(n: number, light: boolean): number {
  if (light) return NOTES.lightPerMusician;
  return n === 1 ? NOTES.perMusicianSolo : NOTES.perMusician;
}

export interface ShotTarget {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

/** One note: the musician it leaves, the creature it goes for (null: a free sweep), and its sweep angle (radians, up is -PI/2). */
export interface Shot {
  readonly m: number;
  readonly target: number | null;
  readonly angle: number;
}

/**
 * The notes of an Encore: musician `m` (faces at `xs`, left to right) throws `each`; the creatures (at most
 * `maxPops`) are dealt from left to right, so each face's fan goes over its own side of the field. A note
 * with no creature left sweeps up and out in a fan.
 */
export function dealShots(
  targets: readonly ShotTarget[],
  xs: readonly number[],
  each: number,
  maxPops: number = NOTES.maxPops,
): Shot[] {
  const n = xs.length;
  if (n === 0) return [];
  const sorted = [...targets].sort((a, b) => a.x - b.x).slice(0, Math.min(maxPops, n * each));
  const shots: Shot[] = [];
  // Creature j goes to the musician whose share of the field it falls in.
  const per: number[][] = xs.map(() => []);
  sorted.forEach((t, j) => per[Math.min(n - 1, Math.floor((j * n) / sorted.length))]?.push(t.id));
  for (let m = 0; m < n; m++) {
    const mine = per[m] ?? [];
    for (let k = 0; k < each; k++) {
      const spread = each > 1 ? k / (each - 1) - 0.5 : 0;
      const lean = n > 1 ? (m / (n - 1) - 0.5) * 0.9 : 0;
      shots.push({ m, target: mine[k] ?? null, angle: -Math.PI / 2 + lean + spread * 1.3 });
    }
  }
  return shots;
}

/** The boss's health after the Encore's chip (never below the floor, never raised). */
export function bossAfterChip(hp: number, maxHp: number): number {
  const floor = maxHp * NOTES.bossFloor;
  if (hp <= floor) return hp;
  return Math.max(floor, hp - maxHp * NOTES.bossChip);
}

export interface ViewBox {
  readonly portrait: boolean;
  readonly centreX: number;
  readonly bottom: number;
}

/** Where the `n` faces stand on show, left to right: the side ones low, the middle one raised over the launcher. */
export function showSpots(n: number, v: ViewBox): { x: number; y: number; size: number }[] {
  const o = v.portrait ? 'portrait' : 'landscape';
  const size = SHOW.face[o];
  const gap = SHOW.spacing[o];
  const low = v.bottom - size * SHOW.sideLift;
  const high = low - SHOW.middleRaise[o];
  const xs = n === 1 ? [0] : n === 2 ? [-0.5, 0.5] : [-1, 0, 1];
  return xs.map((u) => ({ x: v.centreX + u * gap, y: u === 0 ? high : low, size }));
}

/** Whether a cue of a family may show again (`gap` ms since it last did). */
export function cueDue(lastMs: number | undefined, nowMs: number, gapMs: number): boolean {
  return lastMs === undefined || nowMs - lastMs >= gapMs;
}
