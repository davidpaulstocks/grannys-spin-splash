/**
 * The toasts' rotation, pure (unit-tested in `tests/unit/stickerToasts.test.ts`): pictures first. A
 * typographic sticker (art `word`) is chosen only when `WORD_EVERY - 1` picture stickers have shown
 * since the last one and the moment has one, so words are about one sticker in five and never back to
 * back. Otherwise each moment walks its own picture designs in turn (the classic one first), and no
 * design is shown twice in a row, whichever moment asked. It only chooses the look: when a sticker may
 * show is still the queue's (`stickerRules.ts`).
 */

import { TOASTS, WORD_EVERY, type Toast } from './toastPool.data';
import type { StickerKind } from './stickers.data';

/** Shown if a pool were ever empty (it never is: tested). */
const NONE: Toast = { id: 'stone', art: 'stone', word: null };
const nth = (a: readonly Toast[], i: number): Toast => a[i % a.length] ?? NONE;

export const isWordToast = (t: Toast): boolean => t.art === 'word';

export class ToastPicker {
  private readonly _pic: Partial<Record<StickerKind, number>> = {};
  private readonly _word: Partial<Record<StickerKind, number>> = {};
  private _last: string | null = null;
  /** Picture stickers since the last word one (starts as if one were due soon, but never first). */
  private _sinceWord = 1;

  /** The design `kind` wears now. */
  pick(kind: StickerKind): Toast {
    const pool = TOASTS[kind];
    const words = pool.filter(isWordToast);
    const pics = pool.filter((t) => !isWordToast(t));
    if (words.length > 0 && this._sinceWord >= WORD_EVERY - 1) {
      const i = this._word[kind] ?? 0;
      let t = nth(words, i);
      if (t.id === this._last && words.length > 1) t = nth(words, i + 1);
      this._word[kind] = (words.indexOf(t) + 1) % words.length;
      return this._took(t);
    }
    let i = this._pic[kind] ?? 0;
    let t = nth(pics, i);
    if (t.id === this._last && pics.length > 1) t = nth(pics, ++i);
    this._pic[kind] = (i + 1) % pics.length;
    return this._took(t);
  }

  private _took(t: Toast): Toast {
    this._sinceWord = isWordToast(t) ? 0 : this._sinceWord + 1;
    this._last = t.id;
    return t;
  }

  /** Remembers `t` as just shown (a design forced by the debug hook). */
  shown(t: Toast): void {
    this._took(t);
  }

  get last(): string | null {
    return this._last;
  }
}

/** The toast with `id`, from any pool (the debug hook). */
export function toastById(id: string): { kind: StickerKind; toast: Toast } | null {
  for (const [kind, pool] of Object.entries(TOASTS) as [StickerKind, readonly Toast[]][]) {
    const toast = pool.find((t) => t.id === id);
    if (toast) return { kind, toast };
  }
  return null;
}

/** Every toast id, pool by pool (the debug hook, the contact sheet). */
export function toastIds(): string[] {
  return Object.values(TOASTS).flatMap((pool) => pool.map((t) => t.id));
}
