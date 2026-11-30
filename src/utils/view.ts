/**
 * The live view: how much of the game's logical space the screen shows (no Phaser, so it is
 * unit-tested). Every screen is designed in a 1280x720 box that is always centred on the screen.
 * On a screen wider than 16:9 (a phone held sideways) the view is wider than that box, up to
 * `MAX_VIEW_WIDTH`, so the game fills the screen: the design box keeps its coordinates (0 to
 * 1280), and the view runs from `view.left` (below 0) to `view.right` (above 1280). Things
 * pinned to an edge use those; centred things need nothing.
 */

/** The design box every screen is laid out in. The same numbers as GAME_WIDTH x GAME_HEIGHT in config.ts. */
export const DESIGN_WIDTH = 1280;
export const DESIGN_HEIGHT = 720;
/** The widest the view grows: about 19.5:9, a modern phone held sideways. Wider screens get side bars. */
export const MAX_VIEW_WIDTH = 1560;
/** Left edge and width of a rectangle that covers the view at its widest: for full-screen fills, so they never need re-laying. */
export const COVER_LEFT = -(MAX_VIEW_WIDTH - DESIGN_WIDTH) / 2;
export const COVER_WIDTH = MAX_VIEW_WIDTH;

/**
 * The logical width to show on a window of this size, in landscape: the design height is kept and
 * the width follows the window's shape, never narrower than the design box (a squarer window is
 * letterboxed, as before) and never wider than `MAX_VIEW_WIDTH`. An even number, so halves are whole.
 */
export function landscapeViewWidth(windowWidth: number, windowHeight: number): number {
  if (windowWidth <= 0 || windowHeight <= 0) return DESIGN_WIDTH;
  const wide = Math.round((DESIGN_HEIGHT * windowWidth) / windowHeight / 2) * 2;
  return Math.min(MAX_VIEW_WIDTH, Math.max(DESIGN_WIDTH, wide));
}

let width = DESIGN_WIDTH;
const listeners = new Set<() => void>();

/** What the screen shows now, in logical px. `left` is 0 and `right` 1280 on a 16:9 screen. */
export const view = {
  get width(): number {
    return width;
  },
  get left(): number {
    return (DESIGN_WIDTH - width) / 2;
  },
  get right(): number {
    return DESIGN_WIDTH + (width - DESIGN_WIDTH) / 2;
  },
  /** The middle of the screen, which is also the middle of the design box. */
  centreX: DESIGN_WIDTH / 2,
};

/** Sets the view's width (main.ts, at boot and on a resize). Returns true, after telling the listeners, if it changed. */
export function setViewWidth(next: number): boolean {
  if (next === width) return false;
  width = next;
  for (const listener of [...listeners]) listener();
  return true;
}

/** Calls `listener` whenever the view's width changes. Returns the function that stops it. */
export function onViewChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The part of a scene this module needs: to stop listening when the scene shuts down. */
interface SceneLike {
  readonly events: { once(event: string, fn: () => void): unknown };
}

/**
 * Runs `place` now and again whenever the view changes, until `scene` shuts down: for anything
 * pinned to a screen edge (`place` sets its x from `view.left` or `view.right`).
 */
export function keepPlaced(scene: SceneLike, place: () => void): void {
  place();
  const stop = onViewChange(place);
  scene.events.once('shutdown', stop);
}
