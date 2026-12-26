/**
 * Keeps a phone's own gestures out of the game (overnight lane A, touch audit): a long press must
 * not open a context menu or a text-selection loupe, and on iOS a pinch (`gesture*` events) must
 * not zoom the page, whatever the viewport tag says. The canvas already refuses scrolling and
 * selection by its CSS; these cover the rest of the page (letterbox bars, the loading screen).
 * Installed once; a repeat call does nothing.
 */

/** The events whose default action (a menu, a loupe, a zoom, a drag ghost) is always unwanted in play. */
export const BLOCKED_DEFAULTS: readonly string[] = [
  'contextmenu',
  'gesturestart',
  'gesturechange',
  'gestureend',
  'dragstart',
  'selectstart',
  // A drag on the page must never scroll it, bounce it or slide a browser bar (owner's iPhone, 2026-12-26).
  'touchmove',
];

/** What a page offers for listening: `document` in a browser, a stub in a test. */
export interface GuardTarget {
  addEventListener(
    type: string,
    listener: (event: Event) => void,
    options?: AddEventListenerOptions,
  ): void;
}

let installed = false;

/** Stops the default action of every event in `BLOCKED_DEFAULTS` on `target`; returns how many it watches. */
export function installTouchGuards(target: GuardTarget): number {
  if (installed) return 0;
  installed = true;
  for (const type of BLOCKED_DEFAULTS) {
    target.addEventListener(type, (event) => event.preventDefault(), { passive: false });
  }
  return BLOCKED_DEFAULTS.length;
}

/** For tests: forgets that the guards were installed. */
export function resetTouchGuardsForTest(): void {
  installed = false;
}
