/**
 * The live view: how much of the game's logical space the screen shows (no Phaser, so it is
 * unit-tested). Every screen is designed in a 1280x720 box that is always centred on the screen.
 * On a screen wider than 16:9 (a phone held sideways) the view is wider than that box, up to
 * `MAX_VIEW_WIDTH`, so the game fills the screen: the design box keeps its coordinates (0 to
 * 1280), and the view runs from `view.left` (below 0) to `view.right` (above 1280). Things
 * pinned to an edge use those; centred things need nothing. Upright, the view is the same box
 * turned on its side about the same centre (`viewSizeFor`), and `view.top` / `view.bottom` are
 * the edges to pin to.
 */

/** The design box every landscape screen is laid out in. The same numbers as GAME_WIDTH x GAME_HEIGHT in config.ts. */
export const DESIGN_WIDTH = 1280;
export const DESIGN_HEIGHT = 720;
/** The long side grows to this at most: about 19.5:9, a modern phone. A longer screen gets bars. */
export const MAX_VIEW_WIDTH = 1560;
/** The widest an upright view grows: a tablet held upright in its browser (about 4:5). A squarer window than that is letterboxed. */
export const MAX_PORTRAIT_WIDTH = 1040;
/**
 * A square that covers the view at its largest in either orientation, centred where the view is
 * centred: for full-screen fills, so they never need re-laying.
 */
export const COVER_LEFT = -(MAX_VIEW_WIDTH - DESIGN_WIDTH) / 2;
export const COVER_WIDTH = MAX_VIEW_WIDTH;
export const COVER_TOP = -(MAX_VIEW_WIDTH - DESIGN_HEIGHT) / 2;
export const COVER_HEIGHT = MAX_VIEW_WIDTH;

/** How much of the logical space is shown, and which way up the screen is. */
export interface ViewSize {
  readonly width: number;
  readonly height: number;
  readonly portrait: boolean;
}

/** Rounded to an even number, so halves are whole. */
function even(value: number): number {
  return Math.round(value / 2) * 2;
}

/**
 * The logical width to show on a window of this size, in landscape: the design height is kept and
 * the width follows the window's shape, never narrower than the design box (a squarer window is
 * letterboxed, as before) and never wider than `MAX_VIEW_WIDTH`.
 */
export function landscapeViewWidth(windowWidth: number, windowHeight: number): number {
  if (windowWidth <= 0 || windowHeight <= 0) return DESIGN_WIDTH;
  const wide = even((DESIGN_HEIGHT * windowWidth) / windowHeight);
  return Math.min(MAX_VIEW_WIDTH, Math.max(DESIGN_WIDTH, wide));
}

/**
 * The view for a window of this size. Sideways: 720 tall, 1280 to 1560 wide. Upright (only when
 * `allowPortrait`): 720 wide and 1280 to 1560 tall on a phone, or 1280 tall and up to 1040 wide on a tablet. Both are
 * centred on the same point, (640, 360), so anything centred on the screen needs no change
 * between them: in portrait the view runs from x 280 to 1000 and from y -280 (or less) to 1000
 * (or more).
 */
export function viewSizeFor(
  windowWidth: number,
  windowHeight: number,
  allowPortrait: boolean,
): ViewSize {
  if (allowPortrait && windowWidth > 0 && windowHeight > windowWidth) {
    const tall = even((DESIGN_HEIGHT * windowHeight) / windowWidth);
    if (tall >= DESIGN_WIDTH) {
      return { width: DESIGN_HEIGHT, height: Math.min(MAX_VIEW_WIDTH, tall), portrait: true };
    }
    // Squarer than a phone (a tablet held upright): the height stays and the view widens to fill it.
    const wide = even((DESIGN_WIDTH * windowWidth) / windowHeight);
    return {
      width: Math.min(MAX_PORTRAIT_WIDTH, Math.max(DESIGN_HEIGHT, wide)),
      height: DESIGN_WIDTH,
      portrait: true,
    };
  }
  return {
    width: landscapeViewWidth(windowWidth, windowHeight),
    height: DESIGN_HEIGHT,
    portrait: false,
  };
}

let size: ViewSize = { width: DESIGN_WIDTH, height: DESIGN_HEIGHT, portrait: false };
const listeners = new Set<() => void>();

/** What the screen shows now, in logical px. On a 16:9 screen: left 0, right 1280, top 0, bottom 720. */
export const view = {
  get width(): number {
    return size.width;
  },
  get height(): number {
    return size.height;
  },
  /** True when the screen is upright and the game is laid out for it. */
  get portrait(): boolean {
    return size.portrait;
  },
  get left(): number {
    return (DESIGN_WIDTH - size.width) / 2;
  },
  get right(): number {
    return (DESIGN_WIDTH + size.width) / 2;
  },
  get top(): number {
    return (DESIGN_HEIGHT - size.height) / 2;
  },
  get bottom(): number {
    return (DESIGN_HEIGHT + size.height) / 2;
  },
  /** The middle of the screen, which is also the middle of the design box, whichever way up. */
  centreX: DESIGN_WIDTH / 2,
  centreY: DESIGN_HEIGHT / 2,
};

/** Sets the view (main.ts, at boot and on a resize). Returns true, after telling the listeners, if it changed. */
export function setViewSize(next: ViewSize): boolean {
  if (next.width === size.width && next.height === size.height && next.portrait === size.portrait) {
    return false;
  }
  size = next;
  for (const listener of [...listeners]) listener();
  return true;
}

/** Sets a landscape view of this width: what the view was before portrait existed, kept for callers and tests that only widen. */
export function setViewWidth(next: number): boolean {
  return setViewSize({ width: next, height: DESIGN_HEIGHT, portrait: false });
}

/** Calls `listener` whenever the view changes. Returns the function that stops it. */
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

/** The y of something designed `y` px from the top of the 720-high box: unchanged sideways, pinned to the screen's top when upright. */
export function fromTop(y: number): number {
  return view.top + y;
}

/** The y of something designed at `y` in the 720-high box and pinned to the bottom: unchanged sideways, pinned to the screen's bottom when upright. */
export function fromBottom(y: number): number {
  return view.bottom - (DESIGN_HEIGHT - y);
}
