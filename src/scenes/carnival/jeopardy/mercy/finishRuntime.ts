/** The one live "nearly beaten" look, so the mercy can make the villain reel without holding it. */

let reel: ((ms: number) => void) | null = null;

/** Set (or, with null, cleared) by the look while a carnival scene is up. */
export function setFinishReel(fn: ((ms: number) => void) | null): void {
  reel = fn;
}

/** The villain reels for `ms`: he totters harder and his dizzy stars spin faster. */
export function reelFinish(ms: number): void {
  reel?.(ms);
}
