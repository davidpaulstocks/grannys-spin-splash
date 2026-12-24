/**
 * The lent launcher's session state, held in memory only (never saved: the lent launcher is not owned):
 * whether the boss loan has happened this session, whether a loan is running now (the boss's damage reads
 * it, `BossDamage.banded`), and the hook a later visit comes through (P7's seam chest: `requestLendVisit`).
 */

import { lendFloorDue, lentDamage } from './lendRules';

interface Session {
  /** The boss loan has been made this session. */
  lent: boolean;
  /** A loan is running now. */
  active: boolean;
  /** Fight time of the last hit that took the lend's floor. */
  lastFloorMs: number;
  /** The goal bar's silhouette is earned (shown in every later world of the session). */
  silhouette: boolean;
  /** A visit asked for by something else (the seam chest), waiting for a scene to play it. */
  visitAsked: string | null;
}

const fresh = (): Session => ({
  lent: false,
  active: false,
  lastFloorMs: -Infinity,
  silhouette: false,
  visitAsked: null,
});

let s: Session = fresh();

/** True once the boss loan has been made this session. */
export function lentThisSession(): boolean {
  return s.lent;
}

/** True while a loan is running. */
export function lendActive(): boolean {
  return s.active;
}

/** True once the silhouette has flown to the bar (it waits there for the rest of the session). */
export function silhouetteEarned(): boolean {
  return s.silhouette;
}

/** A loan begins (`fromBoss`: the once-a-session boss loan). */
export function lendBegan(fromBoss: boolean): void {
  if (fromBoss) s.lent = true;
  s.active = true;
  s.lastFloorMs = -Infinity;
}

/** The loan is over (`toBar`: its silhouette has gone to the bar). */
export function lendEnded(toBar: boolean): void {
  s.active = false;
  if (toBar) s.silhouette = true;
}

/**
 * What a boss hit of `dmg` (through the rubber band) does `ageMs` into the fight against `maxHp`: as it
 * is with no loan running, more with one (`lendRules.lentDamage`). `tink`: his guard bounced it (no floor).
 */
export function lentBossDamage(dmg: number, ageMs: number, maxHp: number, tink = false): number {
  if (!s.active) return dmg;
  const floorOk = !tink && lendFloorDue(ageMs, s.lastFloorMs);
  if (floorOk && dmg > 0) s.lastFloorMs = ageMs;
  return lentDamage(dmg, maxHp, floorOk);
}

/**
 * The second visit's hook (plan section 0.1: "the lent launcher is inside [the seam chest] for a second
 * 12 s visit", package P7): asks the running scene's lend to put the launcher in her hands again. `source`
 * names who asked. Nothing is reported to Poki for a visit (only `lend/1` exists).
 */
export function requestLendVisit(source: string): void {
  s.visitAsked = source;
}

/** The scene's lend takes a waiting visit request (null when none). */
export function takeLendVisit(): string | null {
  const v = s.visitAsked;
  s.visitAsked = null;
  return v;
}

/** Tests: a fresh session. */
export function resetLendSession(): void {
  s = fresh();
}
