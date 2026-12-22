/**
 * How big a floating word will be, remembered: the word stage has to know a word's size before it
 * decides whether the word may stand at all, and finding out by drawing it costs a canvas redraw
 * for words that are then skipped or summed into another. Pure.
 */

export interface WordSize {
  readonly w: number;
  readonly h: number;
}

/** No more shapes than this are remembered (the carnival's vocabulary is a few dozen words). */
export const SIZE_MEMORY = 200;

/**
 * The key a word's size is remembered under: numbers share a size by their shape ("+12" and "+47"
 * are both "+00"; Fredoka's digits differ by a pixel or two, which the planner's spacing absorbs).
 */
export function sizeKey(words: string): string {
  return words.replace(/[0-9]/g, '0');
}

export class WordSizes {
  private readonly _sizes = new Map<string, WordSize>();

  /** The size of `words` at scale 1, if one of its shape has been drawn before. */
  get(words: string): WordSize | null {
    return this._sizes.get(sizeKey(words)) ?? null;
  }

  /** Remembers the size `words` was drawn at (scale 1). */
  set(words: string, size: WordSize): void {
    if (this._sizes.size >= SIZE_MEMORY) this._sizes.clear();
    this._sizes.set(sizeKey(words), size);
  }
}
