/**
 * The health row's one rule (owner, 2026-12-24: "4 kind of lives icons above them, and as you hit them,
 * they don't seem to deplete"): the drops are the creature's lives. They start full and empty from the
 * right as splashes land, a partial splash (a quick lob) draining a drop from its top, and the last
 * drop empties exactly as the creature goes. Hits left, the drops drawn and the damage all come from the
 * same two numbers (splashes taken and splashes in all), so they can never disagree. Pure, unit-tested.
 */

/** Damage this close to a whole is a whole (six thirds of a splash must finish a creature, not leave a crumb). */
export const DAMAGE_EPS = 1e-6;

/** Hit points left after a splash of `dmg` (a crumb under `DAMAGE_EPS` is nothing). */
export function afterHit(hp: number, dmg: number): number {
  const left = hp - dmg;
  return left <= DAMAGE_EPS ? Math.min(0, left) : left;
}

/** Splashes counted toward a `cap` after one more worth `w` (snapped onto the cap when within a crumb of it). */
export function addSplash(hits: number, w: number, cap: number): number {
  const next = hits + w;
  return next >= cap - DAMAGE_EPS ? cap : next;
}

/** How full drop `i` of `n` still is (1 full, 0 emptied) after `taken` of `total` splashes; the rightmost empties first. */
export function dropLevel(i: number, taken: number, total: number, n: number): number {
  const left = Math.max(0, total - Math.max(0, taken));
  const level = (left * n) / Math.max(1, total) - i;
  if (level <= DAMAGE_EPS) return 0;
  return level >= 1 - DAMAGE_EPS ? 1 : level;
}

/** The drops of `n` that were not empty after `before` splashes and are empty after `after` (each pops out). */
export function emptiedBetween(before: number, after: number, total: number, n: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++)
    if (dropLevel(i, before, total, n) > 0 && dropLevel(i, after, total, n) === 0) out.push(i);
  return out;
}

/** The drop a splash from `before` to `after` drained (the rightmost that changed), or -1. */
export function drainedDrop(before: number, after: number, total: number, n: number): number {
  for (let i = n - 1; i >= 0; i--)
    if (dropLevel(i, after, total, n) < dropLevel(i, before, total, n)) return i;
  return -1;
}

/** The most splashes a creature (or swooper) may ever need, all quick lobs: a lob never doubles the cap. */
export const LOB_SPLASH_MAX = 6;

/**
 * What a quick lob counts on a creature with `body` hit points behind `shield` (each shield splash takes
 * one whole): `share` of a splash, raised so that lobs alone finish it in `LOB_SPLASH_MAX` splashes.
 */
export function lobShare(share: number, body: number, shield = 0): number {
  const room = Math.max(1, LOB_SPLASH_MAX - Math.max(0, shield));
  return Math.min(1, Math.max(share, body / room));
}

/** Splashes of `dmg` each (shield splashes taking one whole each) needed to finish `body` behind `shield`. */
export function splashesToFinish(body: number, shield: number, dmg: number): number {
  let hp = body;
  let n = Math.max(0, shield);
  while (hp > 0 && n < 1000) {
    hp = afterHit(hp, dmg);
    n++;
  }
  return n;
}
