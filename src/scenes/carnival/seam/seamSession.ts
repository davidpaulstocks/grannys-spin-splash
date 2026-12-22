/** Whether the thief has already stolen this session: he never steals twice (lives as long as the page). */

let used = false;

export function seamUsed(): boolean {
  return used;
}

export function markSeamUsed(): void {
  used = true;
}

/** Tests only. */
export function resetSeamSession(): void {
  used = false;
}
