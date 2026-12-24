/**
 * The celebratory toasts: the designs each sticker moment may wear, in the bold sticker style (the
 * owner, 2026-12-24: "create other stickers in a similar style with little celebratory toasts", and
 * "as often as possible, just use nice icons, immediately understandable without the need for words,
 * and the odd word toast in that typographic style"). Each moment has picture designs (drawn, or
 * painted, `paintedStickers.data.ts`), most with no word at all; the classic ones keep their shout. A
 * few moments also have typographic designs (art `word`: the shout alone on a big slab, at most eight
 * letters), which the rotation (`toastPool.ts`) shows about one sticker in `WORD_EVERY` and never two
 * in a row. The first picture of each pool is the classic one.
 */

import type { PaintedArt } from './paintedStickers.data';
import type { StickerArt, StickerKind } from './stickers.data';

export type ToastArt = StickerArt | PaintedArt;

export interface Toast {
  /** Unique across every pool. */
  readonly id: string;
  readonly art: ToastArt;
  /** The shout (none: picture only). At most eight letters. */
  readonly word: string | null;
}

export const TOASTS: Readonly<Record<StickerKind, readonly Toast[]>> = {
  /** A wave cleared (a step toward the singer). */
  stone: [
    { id: 'stone', art: 'stone', word: null },
    { id: 'tick', art: 'tick', word: null },
    { id: 'arrow', art: 'arrow', word: null },
    { id: 'flag', art: 'flag', word: null },
    { id: 'tick2', art: 'tick2', word: null },
    { id: 'word-yay', art: 'word', word: 'YAY!' },
  ],
  /** A wave cleared without a miss. */
  wow: [
    { id: 'star-wow', art: 'star', word: 'WOW!' },
    { id: 'fivestars', art: 'fivestars', word: null },
    { id: 'crown', art: 'crown', word: null },
    { id: 'comet', art: 'comet', word: null },
    { id: 'word-awesome', art: 'word', word: 'AWESOME!' },
  ],
  /** Five splashes in a row. */
  nice: [
    { id: 'splash-nice', art: 'splash', word: 'NICE!' },
    { id: 'fire', art: 'fire', word: null },
    { id: 'shout', art: 'shout', word: null },
    { id: 'word-yes', art: 'word', word: 'YES!' },
    { id: 'word-splash', art: 'word', word: 'SPLASH!' },
  ],
  /** The session's first chain of three. */
  chain: [
    { id: 'chain-cool', art: 'chain', word: 'COOL!' },
    { id: 'bolt', art: 'bolt', word: null },
    { id: 'word-gogo', art: 'word', word: 'GO GO!' },
  ],
  /** A chain as long as the screen allows. */
  cap: [
    { id: 'chain-great', art: 'chain', word: 'GREAT!' },
    { id: 'bolt-cap', art: 'bolt', word: null },
    { id: 'word-boom', art: 'word', word: 'BOOM!' },
  ],
  /** A link of the villain's hoard snapped. */
  super: [
    { id: 'broken-super', art: 'broken', word: 'SUPER!' },
    { id: 'coinstack', art: 'coinstack', word: null },
    { id: 'coins', art: 'coins', word: null },
    { id: 'word-wow', art: 'word', word: 'WOW!' },
  ],
  /** A heart won back. */
  heart: [
    { id: 'heart', art: 'heart', word: null },
    { id: 'shield', art: 'shield', word: null },
  ],
  /** Three waves without losing a heart. */
  pro: [
    { id: 'medal-pro', art: 'medal', word: 'PRO!' },
    { id: 'medal2', art: 'medal2', word: null },
    { id: 'trophy', art: 'trophy', word: null },
  ],
  /** A launcher bought. */
  launcher: [
    { id: 'rocket', art: 'rocket', word: null },
    { id: 'comet-new', art: 'comet', word: null },
    { id: 'trophy-new', art: 'trophy', word: null },
    { id: 'word-cool', art: 'word', word: 'COOL!' },
  ],
  /** The villain beaten (for the end-of-boss card). */
  boss: [
    { id: 'trophy-boss', art: 'trophy', word: null },
    { id: 'megaphone', art: 'megaphone', word: null },
    { id: 'crown-boss', art: 'crown', word: null },
    { id: 'word-bravo', art: 'word', word: 'BRAVO!' },
    { id: 'word-hooray', art: 'word', word: 'HOORAY!' },
  ],
};

/** The most letters a toast's shout may have. */
export const TOAST_MAX_LETTERS = 8;

/** A typographic sticker is shown at most once in this many stickers (about one in five), never two in a row. */
export const WORD_EVERY = 5;
