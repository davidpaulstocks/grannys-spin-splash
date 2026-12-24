/** Who is locked on right now, and who hears about a new lock: a tiny shared board (the lock-on writes it, a target's grumpy ring and the scene read it). */

const locked = new Set<number>();

/** Whether creature `id` wears lock-on brackets this frame. */
export function isLocked(id: number): boolean {
  return locked.has(id);
}

export function setLocked(ids: Iterable<number>): void {
  locked.clear();
  for (const id of ids) locked.add(id);
}

export const lockHooks: { onLock: ((id: number) => void) | null } = { onLock: null };

/** Whether anything wears lock-on brackets this frame. */
export function anyLocked(): boolean {
  return locked.size > 0;
}
