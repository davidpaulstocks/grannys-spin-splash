/**
 * The launcher's name as pure rules (no Phaser, no canvas; unit-tested in `tests/unit/nameMark.test.ts`):
 * its lines, its size so the widest line fits the view, where each letter sits (tilted and bounced in
 * turn), the slam and wobble, the tier's flourish. Text is measured by the caller (a canvas in the game,
 * a stand-in in the tests).
 */

import { FLOURISH, NAME, NAME_TIME, type Flourish } from './name.data';

/** The width of `text` set at font size `px`, with no letter spacing, logical px. */
export type Measure = (text: string, px: number) => number;

/** How the name is set: its lines (upper case), its font size and cap height. */
export interface NameFit {
  readonly lines: readonly string[];
  readonly px: number;
  readonly cap: number;
}

/** One letter: its character, its cap box's centre (from the word's centre), its tilt, its order. */
export interface LetterSpot {
  readonly ch: string;
  readonly x: number;
  readonly y: number;
  readonly rot: number;
  readonly index: number;
}

/** `text` (upper case) on one line, or on two split at the space nearest its middle when it is long. */
export function nameLines(name: string): string[] {
  const text = name.toUpperCase().trim();
  if (text.length <= NAME.oneLineMaxChars || !text.includes(' ')) return [text];
  const mid = text.length / 2;
  let best = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== ' ') continue;
    if (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) best = i;
  }
  return [text.slice(0, best).trim(), text.slice(best + 1).trim()];
}

/** The outline either side and the extrusion, for cap height `cap`. */
export function letterPad(cap: number): { pad: number; ex: number; ey: number } {
  return {
    pad: NAME.outlineCap * cap,
    ex: NAME.extrudeCap.x * cap,
    ey: NAME.extrudeCap.y * cap,
  };
}

/** One line's drawn width at font size `px`: its advances, its spacing, the outline both ends, the extrusion. */
export function lineWidth(text: string, px: number, measure: Measure): number {
  const chars = [...text];
  const adv = chars.reduce((n, ch) => n + measure(ch, px), 0);
  const p = letterPad(px * NAME.capEm);
  return adv + NAME.trackEm * px * Math.max(0, chars.length - 1) + 2 * p.pad + p.ex;
}

/**
 * How `name` is set in a view `viewWidth` wide: the widest line at `widthShare` of it, the cap height
 * no taller than `capMaxPx` and, while it still fits, no shorter than `capMinPx` (a name too long for
 * that is set smaller: never clipped).
 */
export function fitName(
  name: string,
  measure: Measure,
  viewWidth: number,
  portrait: boolean,
): NameFit {
  const lines = nameLines(name);
  const maxW = viewWidth * (portrait ? NAME.widthShare.portrait : NAME.widthShare.landscape);
  const basePx = NAME.capMaxPx / NAME.capEm;
  const widest = Math.max(1, ...lines.map((l) => lineWidth(l, basePx, measure)));
  const px = Math.min(basePx, (basePx * maxW) / widest);
  return { lines, px, cap: px * NAME.capEm };
}

/** Every drawn letter of `fit`, centred on the word's middle: tilted left and right in turn, bounced up and down. */
export function placeLetters(fit: NameFit, measure: Measure): LetterSpot[] {
  const out: LetterSpot[] = [];
  const n = fit.lines.length;
  const track = NAME.trackEm * fit.px;
  const bounce = NAME.bounceCap * fit.cap;
  fit.lines.forEach((line, li) => {
    const chars = [...line];
    const advs = chars.map((ch) => measure(ch, fit.px));
    const w = advs.reduce((a, b) => a + b, 0) + track * Math.max(0, chars.length - 1);
    const lineY = (li - (n - 1) / 2) * NAME.lineCap * fit.cap;
    let x = -w / 2;
    chars.forEach((ch, i) => {
      const adv = advs[i] ?? 0;
      const cx = x + adv / 2;
      x += adv + track;
      if (ch === ' ') return;
      const odd = out.length % 2 === 1;
      out.push({
        ch,
        x: cx,
        y: lineY + (odd ? bounce : -bounce),
        rot: odd ? NAME.tilt : -NAME.tilt,
        index: out.length,
      });
    });
  });
  return out;
}

/** The box round every letter (outline, extrusion and bounce included), from the word's centre. */
export function wordBox(
  fit: NameFit,
  spots: readonly LetterSpot[],
  measure: Measure,
): {
  left: number;
  right: number;
  top: number;
  bottom: number;
} {
  const p = letterPad(fit.cap);
  let left = 0;
  let right = 0;
  let top = 0;
  let bottom = 0;
  for (const s of spots) {
    const half = measure(s.ch, fit.px) / 2 + p.pad;
    const tall = fit.cap / 2 + p.pad;
    // A tilt of a few degrees widens the box by its sine times the height, and the other way round.
    const sin = Math.abs(Math.sin(s.rot));
    left = Math.min(left, s.x - half - tall * sin);
    right = Math.max(right, s.x + half + tall * sin + p.ex);
    top = Math.min(top, s.y - tall - half * sin);
    bottom = Math.max(bottom, s.y + tall + half * sin + p.ey);
  }
  return { left, right, top, bottom };
}

/** The tier's flourish (rank 0 Pocket to 8 Ultimate). */
export function flourishOf(rank: number): Flourish {
  const r = Math.min(FLOURISH.length - 1, Math.max(0, Math.floor(rank)));
  return FLOURISH[r] as Flourish;
}

/** The slam `ms` after REVEAL: its scale (from `slamFrom` to 1, overshooting) and its wobble (radians). */
export function slamAt(ms: number): { scale: number; rot: number } {
  if (!(ms >= 0)) return { scale: NAME_TIME.slamFrom, rot: 0 };
  let scale = 1;
  if (ms < NAME_TIME.slamMs) {
    const c = ms / NAME_TIME.slamMs;
    const s = NAME_TIME.overshoot;
    // From slamFrom down past 1 and back (a back ease on the way in).
    const e = 1 + (s + 1) * (c - 1) ** 3 + s * (c - 1) ** 2;
    scale = NAME_TIME.slamFrom + (1 - NAME_TIME.slamFrom) * e;
  }
  const w = ms < NAME_TIME.wobbleMs ? 1 - ms / NAME_TIME.wobbleMs : 0;
  const rot = NAME_TIME.wobble * w * Math.sin((ms / 1000) * NAME_TIME.wobbleHz * Math.PI * 2);
  return { scale, rot };
}

/** Texture pixels a logical px for a canvas at `renderScale`. */
export function nameDensity(renderScale: number): number {
  return Math.min(NAME.density.max, Math.max(NAME.density.min, renderScale * NAME.density.mul));
}

/** The name's place under the picture held up (`pic`: its centre and height), for a word `h` tall at scale 1. */
export function underPicture(
  pic: { readonly x: number; readonly y: number; readonly h: number },
  h: number,
): { x: number; y: number } {
  return { x: pic.x, y: pic.y + pic.h / 2 + NAME.belowPicturePx + h / 2 };
}

/** Its alpha `ms` after docking: whole for `stayMs`, then fading over `fadeMs`; 0 when gone. */
export function dockAlpha(ms: number): number {
  if (ms < NAME_TIME.stayMs) return 1;
  return Math.max(0, 1 - (ms - NAME_TIME.stayMs) / NAME_TIME.fadeMs);
}
