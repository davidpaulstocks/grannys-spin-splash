/**
 * The chosen card has already flown into Granny's hands when the purchase is made, so the launcher's own
 * show (`LauncherPrize`) must not fly it in a second time: the pick marks the launcher here, and the prize
 * takes the mark as it begins and lands it at once with its landing burst, as it does for late art.
 */

const MARK_LIFE_MS = 4000;

let mark: { id: string; at: { x: number; y: number }; t: number } | null = null;

/** The pick has flown launcher `id` to `at` (her hands) just now. */
export function markPickLanding(
  id: string,
  at: { x: number; y: number },
  nowMs = Date.now(),
): void {
  mark = { id, at: { x: at.x, y: at.y }, t: nowMs };
}

/** Where the pick landed launcher `id`, taken once; undefined when it was not a pick (or the mark is stale). */
export function takePickLanding(
  id: string,
  nowMs = Date.now(),
): { x: number; y: number } | undefined {
  const m = mark;
  if (!m || m.id !== id) return undefined;
  mark = null;
  return nowMs - m.t <= MARK_LIFE_MS ? m.at : undefined;
}
