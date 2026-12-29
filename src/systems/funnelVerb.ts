/**
 * The verb's funnel (docs/CARNIVAL_VERB_DESIGN.md 7.2): twelve short fixed names, counted in the
 * Breakthrough budget (`funnelBreakthrough.MAX_EVENT_NAMES`). They answer three questions of the next
 * fit test: do chains happen, how far up the padlocks does a play get, and does it reach a second world.
 */

import * as poki from '../poki';
import { milestone } from './milestones';

/** A chain at least this long reports once a session: `chain/<n>/start`. */
export const CHAIN_MARKS = [5] as const;
/** Launchers won are named one by one up to this many (the last name is "this many or more"): a world of padlocks and one more. */
export const PRIZES_NAMED = 4;
/** Worlds whose first shot is reported (`world/<n>/start`): none now, as `place/<bucket>/start` says the same (the name budget). */
export const WORLD_MARKS: readonly number[] = [];

const _chains = new Set<number>();
const _worlds = new Set<number>();
let _prizes = 0;

/** The chain marks a chain of `links` reaches that have not been reported yet (pure over `seen`). */
export function newChainMarks(links: number, seen: ReadonlySet<number>): number[] {
  return CHAIN_MARKS.filter((m) => links >= m && !seen.has(m));
}

/** The name of the nth launcher won (1-based): its number, capped. */
export function prizeBucket(n: number): string {
  return String(Math.min(PRIZES_NAMED, Math.max(1, Math.floor(n))));
}

/** A chain of `links` pops ran out: each mark it reaches is reported the first time in a session. */
export function chainMade(links: number): void {
  milestone({ kind: 'chain', n: links });
  for (const m of newChainMarks(links, _chains)) {
    _chains.add(m);
    poki.measure('chain', String(m), 'start');
  }
}

/** A launcher was won at a padlock (the session's nth): `prize/<n>/complete`. */
export function prizeWon(): void {
  milestone({ kind: 'prize' });
  _prizes++;
  poki.measure('prize', prizeBucket(_prizes), 'complete');
  console.info(
    `[pft] launcher ${_prizes} gained ${Math.round(performance.now())} ms after the page loaded`,
  );
}

/** The first shot in world number `world` (1-based), once a session each: `world/<n>/start`. */
export function worldStarted(world: number): void {
  if (!WORLD_MARKS.includes(world) || _worlds.has(world)) return;
  _worlds.add(world);
  poki.measure('world', String(world), 'start');
}

/** Forgets the session's marks (tests). */
export function resetVerbFunnel(): void {
  _chains.clear();
  _worlds.clear();
  _prizes = 0;
}
