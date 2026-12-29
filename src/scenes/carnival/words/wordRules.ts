/**
 * The rules of the carnival's words (no Phaser, unit-tested): which floating word gets the screen, which
 * is merged into one already there, where it may stand, and which big banner shows. The owner: "a lot
 * of overlapping text on the screen at the same time". One rule set for every word, so a hit that pays,
 * chains and splutters at once reads as one tidy line, not a pile.
 */

import { ONE_FX } from '../onebomb/onebomb.data';
import { oneOr } from '../onebomb/onebombRules';
import { CALM_FX } from '../calm/calm.data';
import { pick } from '../calm/calmRules';

export type WordClass = 'chain' | 'pop' | 'word' | 'big';

export const WORDS = {
  /** Floating words on screen at once (the banner and the HUD are not counted). */
  cap: 5,
  /** A '+N' landing this soon after another nearby is added into it, ms. */
  mergeMs: 250,
  /** ... and this near it, px. */
  mergePx: 150,
  /** The same word again this soon and this near is not shown twice. */
  dedupeMs: 500,
  dedupePx: 260,
  /** Space kept between two words, px. */
  gapPx: 6,
  /** Times a word is lifted to clear the words under it before it gives up. */
  stackTries: 3,
  /** Kept clear under the HUD strip, px from the view's top. */
  hudPx: 120,
  /** Kept clear above the blaster: this high from the bottom, this wide either side of the middle. */
  blasterUpPx: 300,
  blasterHalfPx: 170,
} as const;

/** Rank: a big word beats a word, a word beats a coin pop, a pop beats a chain number. */
export const RANK: Record<WordClass, number> = { chain: 0, pop: 1, word: 2, big: 3 };

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** A word on screen (its centre and size). */
export interface LiveWord extends Rect {
  readonly id: number;
  readonly cls: WordClass;
  readonly text: string;
  /** Seconds since it appeared (or was last merged into). */
  readonly age: number;
}

export interface WordAsk extends Rect {
  readonly cls: WordClass;
  readonly text: string;
}

export type WordPlan =
  | { readonly act: 'skip' }
  | { readonly act: 'merge'; readonly id: number; readonly text: string }
  | {
      readonly act: 'place';
      readonly x: number;
      readonly y: number;
      readonly evict: readonly number[];
    };

/** What kind of word a string is: '+12' and '-30' are pops, 'x7' a chain number. */
export function classify(text: string, big: boolean): WordClass {
  if (/^x\d+$/.test(text)) return 'chain';
  if (/^[+-]\d[\d,]*$/.test(text)) return big ? 'big' : 'pop';
  return big ? 'big' : 'word';
}

const valueOf = (text: string): number => Number(text.replace(/[+,]/g, ''));

/** Whether two centred boxes overlap, with `gap` px kept between them. */
export function overlaps(a: Rect, b: Rect, gap = 0): boolean {
  return (
    Math.abs(a.x - b.x) * 2 < a.w + b.w + gap * 2 && Math.abs(a.y - b.y) * 2 < a.h + b.h + gap * 2
  );
}

/** The safe area a word may stand in: inside the view, under the HUD, kept out of `avoid` boxes by lifting. */
export interface WordArea {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  /** Boxes a word must not cover (the cage corner, the blaster, the banner while it shows). */
  readonly avoid: readonly Rect[];
}

/** (x, y) moved so a `w` x `h` word sits inside the area and off its avoid boxes. */
export function settle(
  x: number,
  y: number,
  w: number,
  h: number,
  area: WordArea,
): { x: number; y: number } {
  let cx = Math.min(Math.max(x, area.left + w / 2), area.right - w / 2);
  let cy = Math.min(Math.max(y, area.top + h / 2), area.bottom - h / 2);
  for (const r of area.avoid) {
    if (!overlaps({ x: cx, y: cy, w, h }, r)) continue;
    // Out of the box the short way round: above it, or to the side when that is nearer.
    const up = r.y - r.h / 2 - h / 2 - WORDS.gapPx;
    const side =
      cx < r.x ? r.x - r.w / 2 - w / 2 - WORDS.gapPx : r.x + r.w / 2 + w / 2 + WORDS.gapPx;
    const sideOk = side - w / 2 >= area.left && side + w / 2 <= area.right;
    if (sideOk && Math.abs(side - cx) < Math.abs(up - cy)) cx = side;
    else cy = Math.max(area.top + h / 2, up);
  }
  return { x: cx, y: cy };
}

/** Decides what a new floating word does: merge, give way, or where it stands (and whom it pushes off). */
export function planWord(ask: WordAsk, live: readonly LiveWord[], area: WordArea): WordPlan {
  const near = (w: LiveWord, px: number): boolean => Math.hypot(w.x - ask.x, w.y - ask.y) <= px;
  if (ask.cls === 'pop' || ask.cls === 'chain') {
    const into = live.find(
      (w) =>
        w.cls === ask.cls &&
        near(w, WORDS.mergePx) &&
        (ask.cls === 'chain' ||
          (w.age * 1000 <= WORDS.mergeMs &&
            Math.sign(valueOf(w.text)) === Math.sign(valueOf(ask.text)))),
    );
    if (into) {
      const text =
        ask.cls === 'chain'
          ? ask.text
          : `${valueOf(into.text) + valueOf(ask.text) < 0 ? '-' : '+'}${Math.abs(valueOf(into.text) + valueOf(ask.text))}`;
      return { act: 'merge', id: into.id, text };
    }
  }
  if (
    live.some(
      (w) => w.text === ask.text && w.age * 1000 <= WORDS.dedupeMs && near(w, WORDS.dedupePx),
    )
  )
    return { act: 'skip' };
  const evict: number[] = [];
  if (live.length >= oneOr(pick(WORDS.cap, CALM_FX.words), ONE_FX.words)) {
    const weakest = [...live]
      .filter((w) => RANK[w.cls] < RANK[ask.cls] || (ask.cls === 'big' && w.cls !== 'big'))
      .sort((a, b) => RANK[a.cls] - RANK[b.cls] || b.age - a.age)[0];
    if (!weakest) return { act: 'skip' };
    evict.push(weakest.id);
  }
  const others = live.filter((w) => !evict.includes(w.id));
  const box = (p: { x: number; y: number }): Rect => ({ ...p, w: ask.w, h: ask.h });
  let at = settle(ask.x, ask.y, ask.w, ask.h, area);
  for (let i = 0; i < WORDS.stackTries; i++) {
    const under = others.find((w) => overlaps(box(at), w, WORDS.gapPx));
    if (!under) return { act: 'place', x: at.x, y: at.y, evict };
    at = settle(at.x, under.y - under.h / 2 - ask.h / 2 - WORDS.gapPx, ask.w, ask.h, area);
  }
  // Still crowded: a word outranks what it would cover and takes its place; anything less gives way.
  const covered = others.filter((w) => overlaps(box(at), w, WORDS.gapPx));
  if (covered.length === 0) return { act: 'place', x: at.x, y: at.y, evict };
  if (RANK[ask.cls] < RANK.word || covered.some((w) => RANK[w.cls] >= RANK[ask.cls]))
    return { act: 'skip' };
  return { act: 'place', x: at.x, y: at.y, evict: [...evict, ...covered.map((w) => w.id)] };
}
