/**
 * Every number of the launcher's name (the owner, 2026-12-23, on his phone: the ribbon was "a blue pill
 * with a couple of dots on it... Is there a way to use cool exaggerated fonts, or some way to make the
 * name of the gun feel more dramatic and exciting?"; designed in docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md,
 * section C). The name is drawn once, as one baked picture, in the game's own lettering (the wordmark,
 * `public/sprites/ui/wordmark.webp`): upper case Fredoka 700, each letter tilted and bounced in turn, a
 * thick Ink outline, a block extrusion down to the right in a dark shade of the tier's colour, a face
 * from Cloud at the top to the tier's colour, a gloss. The tier is said by its colour and a flourish,
 * never dots. It slams in at REVEAL under the launcher held up, rides with it, and during the dive
 * shrinks to a small copy docked where the ribbon used to dock. Sizes are logical px, times real ms.
 */

/** Sizing: the widest line's share of the view's width, and the cap height's limits. */
export const NAME = {
  widthShare: { portrait: 0.86, landscape: 0.46 },
  capMinPx: 56,
  capMaxPx: 96,
  /** A name longer than this goes on two lines (split at the space nearest its middle). */
  oneLineMaxChars: 12,
  /** Fredoka 700: cap height as a share of the font size. */
  capEm: 0.72,
  /** Letter spacing as a share of the font size. */
  trackEm: 0.01,
  /** Line to line, a share of the cap height. */
  lineCap: 1.5,
  /** Each letter's tilt, alternating (radians), and its bounce up and down, a share of the cap height. */
  tilt: (4 * Math.PI) / 180,
  bounceCap: 0.07,
  /** The Ink outline, each side, and the extrusion's reach down and to the right, shares of the cap height. */
  outlineCap: 0.12,
  extrudeCap: { x: 0.06, y: 0.08 },
  /** The gloss: a soft white oval at each letter's upper left. */
  glossAlpha: 0.55,
  /** Under (or above) the launcher held up, this far from its picture. */
  belowPicturePx: 6,
  /** Squeezed between the picture and the launcher in hand or the HUD, it shrinks no smaller than this. */
  fitMin: 0.55,
  /** Docked during the dive at this share of its size (never wider than the ribbon's dock allows). */
  dockScale: 0.55,
  /** Over the picture held up (61), under the brackets (66) and the aim (70), as the ribbon was. */
  depth: 65,
  /** Texture pixels a logical px: the canvas's own, times this, within limits. */
  density: { mul: 1.25, min: 1.5, max: 2.5 },
  /** Bake it when the bar passes this share (or at READY), never in the reveal's frame. */
  bakeAtShare: 0.9,
} as const;

/** The name's motion. */
export const NAME_TIME = {
  /** The slam: from this size to 1 over `slamMs` with an overshoot; a wobble of `wobble` radians dying over `wobbleMs`. */
  slamFrom: 2.4,
  slamMs: 160,
  overshoot: 1.7,
  wobble: (6 * Math.PI) / 180,
  wobbleMs: 300,
  wobbleHz: 6,
  /** Docked this long after the catch, then fades. */
  stayMs: 2000,
  fadeMs: 300,
} as const;

/** One tier's flourish (by rarity rank, 0 to 8). */
export interface Flourish {
  /** Twinkling glints round the word (pooled `ART.spark` pictures, never baked in). */
  readonly glints: number;
  /** A swoosh under the word, baked in. */
  readonly swoosh: boolean;
  /** A turning starburst behind the word. */
  readonly burst: boolean;
  /** A crown over the first letter (baked in) and a rainbow face. */
  readonly crown: boolean;
}

const PLAIN: Flourish = { glints: 0, swoosh: false, burst: false, crown: false };

/** Ranks 0 and 1 plain; 2 and 3 four glints; 4 and 5 six and a swoosh; 6 and 7 eight and a starburst; 8 a crown and a rainbow. */
export const FLOURISH: readonly Flourish[] = [
  PLAIN,
  PLAIN,
  { ...PLAIN, glints: 4 },
  { ...PLAIN, glints: 4 },
  { ...PLAIN, glints: 6, swoosh: true },
  { ...PLAIN, glints: 6, swoosh: true },
  { ...PLAIN, glints: 8, burst: true },
  { ...PLAIN, glints: 8, burst: true },
  { glints: 8, swoosh: false, burst: true, crown: true },
];

/** The glints: their twinkle, size, and the starburst's look. */
export const GLINT = {
  periodMs: 700,
  scale: 1.5,
  /** The starburst behind: its radius as a share of the word's width, its alpha and spin (radians a second). */
  burstShare: 0.42,
  burstAlpha: 0.55,
  burstSpin: 0.6,
  /** The swoosh's thickness and the crown's height, shares of the cap height. */
  swooshCap: 0.16,
  crownCap: 0.62,
} as const;

/** The rainbow a crowned name's letters run through, in turn. */
export const RAINBOW: readonly string[] = [
  '#E5383B',
  '#FF8A3D',
  '#FFC93C',
  '#7FD9A8',
  '#4DB3E5',
  '#6B5BD5',
  '#B55BD5',
];

/** The commonest tier's lettering: warm orange from a cream top (its rarity colour, Soft Slate, read as grey). */
export const NAME_COMMON = '#FF9A3C';

/** The top of every face (Cloud). */
export const FACE_TOP = '#F5F2E8';
