/** Which worlds' warnings this session has already shown (a world met again gets the shortest one). */

const seen = new Set<string>();

/** Whether `placeId`'s warning has played since the page loaded. */
export function openSeen(placeId: string): boolean {
  return seen.has(placeId);
}

export function markOpenSeen(placeId: string): void {
  seen.add(placeId);
}

/** Forgets every world (tests). */
export function resetOpenSeen(): void {
  seen.clear();
}
