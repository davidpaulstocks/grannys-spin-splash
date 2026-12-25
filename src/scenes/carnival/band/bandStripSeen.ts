/**
 * Who the band strip last saw freed, this session (a new world is a new scene, so the strip is built
 * again each place): a musician freed since is the one whose cage bursts off as the next place opens.
 * The first strip a session builds sees nobody as new.
 */

let seen: ReadonlySet<number> | null = null;

/** The freed journey indices the last strip was built with (null before the first). */
export function seenFreed(): ReadonlySet<number> | null {
  return seen;
}

/** Remembers the freed indices a strip was built with. */
export function rememberFreed(freed: ReadonlySet<number>): void {
  seen = new Set(freed);
}

/** For tests: forgets. */
export function resetSeenForTest(): void {
  seen = null;
}
