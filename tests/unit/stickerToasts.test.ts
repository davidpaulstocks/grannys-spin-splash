import { existsSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  PAINTED,
  TICK_STICKER_KEY,
  isPainted,
  paintedKey,
  paintedPath,
  type PaintedArt,
} from '../../src/scenes/carnival/progress/stickers/paintedStickers.data';
import { keepInside, wordLetters } from '../../src/scenes/carnival/progress/stickers/stickerRules';
import {
  STICKERS,
  type StickerKind,
} from '../../src/scenes/carnival/progress/stickers/stickers.data';
import {
  ToastPicker,
  isWordToast,
  toastById,
  toastIds,
} from '../../src/scenes/carnival/progress/stickers/toastPool';
import {
  TOASTS,
  TOAST_MAX_LETTERS,
  WORD_EVERY,
} from '../../src/scenes/carnival/progress/stickers/toastPool.data';

const KINDS = Object.keys(TOASTS) as StickerKind[];

describe('the celebratory toasts', () => {
  it('cover every sticker moment, with at least two pictures each and unique ids', () => {
    expect(new Set(KINDS)).toEqual(new Set(Object.keys(STICKERS)));
    for (const k of KINDS) {
      expect(TOASTS[k].filter((t) => !isWordToast(t)).length).toBeGreaterThanOrEqual(2);
    }
    const ids = toastIds();
    expect(new Set(ids).size).toBe(ids.length);
    expect(toastById('tick')?.kind).toBe('stone');
    expect(toastById('nope')).toBeNull();
  });

  it('keep the classic design first, words short, and give every typographic sticker a word', () => {
    for (const k of KINDS) {
      const first = TOASTS[k][0]?.art ?? 'word';
      expect(isPainted(first) ? PAINTED[first].fallback : first).toBe(STICKERS[k].art);
      for (const t of TOASTS[k]) {
        if (t.word) expect(wordLetters(t.word)).toBeLessThanOrEqual(TOAST_MAX_LETTERS);
        if (isWordToast(t)) expect(t.word).not.toBeNull();
        // Painted pictures speak for themselves: no word on them.
        if (isPainted(t.art)) expect(t.word).toBeNull();
      }
    }
  });

  it('never show the same design twice in a row, and words at most one in five, never back to back', () => {
    const p = new ToastPicker();
    let seed = 7;
    const rnd = (): number => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const seen: string[] = [];
    let words = 0;
    let lastWord = -WORD_EVERY;
    for (let i = 0; i < 2000; i++) {
      const t = p.pick(KINDS[Math.floor(rnd() * KINDS.length)] ?? 'stone');
      if (seen.length > 0) expect(t.id).not.toBe(seen[seen.length - 1]);
      if (isWordToast(t)) {
        words++;
        expect(i - lastWord).toBeGreaterThanOrEqual(WORD_EVERY);
        lastWord = i;
      }
      seen.push(t.id);
    }
    expect(words / 2000).toBeLessThanOrEqual(1 / WORD_EVERY);
    expect(words / 2000).toBeGreaterThan(0.1);
  });

  it('walk a moment through its pictures, the classic one first', () => {
    const p = new ToastPicker();
    expect(p.pick('chain').id).toBe('chain-cool');
    expect(p.pick('chain').id).toBe('bolt');
    expect(p.pick('chain').id).toBe('chain-cool');
    // The fourth sticker since the start is due a word, and the chain has one.
    expect(p.pick('chain').art).toBe('word');
    expect(p.pick('chain').art).not.toBe('word');
  });
});

describe('the painted sticker pictures', () => {
  it('each name a shipped file and a drawn fallback', () => {
    for (const a of Object.keys(PAINTED) as PaintedArt[]) {
      expect(existsSync(`public/${paintedPath(a)}`)).toBe(true);
      expect(isPainted(PAINTED[a].fallback)).toBe(false);
    }
    expect(TICK_STICKER_KEY).toBe(paintedKey('tick'));
  });
});

describe('a sticker kept on screen', () => {
  it('moves only as far as it must', () => {
    expect(keepInside(200, 50, 0, 400, 10)).toBe(200);
    expect(keepInside(30, 50, 0, 400, 10)).toBe(60);
    expect(keepInside(390, 50, 0, 400, 10)).toBe(340);
    expect(keepInside(30, 300, 0, 400, 10)).toBe(200);
  });
});
