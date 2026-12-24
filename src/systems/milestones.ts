/**
 * The seam for the Carnival's progress (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md R0): the small funnel
 * helpers that already report a milestone to Poki tell this list as well, so the picture of progress
 * (the stickers, later the medals) and the funnel can never drift apart, and no new event name is
 * needed. Dependency-free; with no listener nothing happens. Listeners are added by late-loaded code
 * and removed when it is destroyed.
 */

/** What happened: a chain ran out at `n` links, a chain link popped (`n`), a heart was won back, a launcher was won, a wave or a boss began, a round ended. */
export type Milestone =
  | { readonly kind: 'chain'; readonly n: number }
  | { readonly kind: 'link'; readonly n: number }
  | { readonly kind: 'heart' }
  | { readonly kind: 'prize' }
  | { readonly kind: 'wave'; readonly n: number }
  | { readonly kind: 'boss'; readonly n: number }
  | { readonly kind: 'ended'; readonly won: boolean };

type Listener = (m: Milestone) => void;

const _listeners = new Set<Listener>();

/** Adds a listener; returns its removal. */
export function onMilestone(fn: Listener): () => void {
  _listeners.add(fn);
  return () => {
    _listeners.delete(fn);
  };
}

/** Tells every listener (a listener that throws is never allowed to break the funnel or the game). */
export function milestone(m: Milestone): void {
  for (const fn of _listeners) {
    try {
      fn(m);
    } catch (e) {
      console.warn('[progress] listener failed', e);
    }
  }
}

/** How many listeners are set (tests). */
export function milestoneListeners(): number {
  return _listeners.size;
}
