/**
 * Glass (docs/GLASS_UI_2026-12-30.md; the owner, 2026-12-30: "Check out this to lift the UI"): the live world is the
 * screen, and what the player needs to know floats over it on tinted glass. Every number of the look lives here.
 * Nothing is blurred per frame: a plate is one baked picture, the same on every device.
 */

/** The kill switch: false puts every plate, pill and button back as it was. `?glassui=0` does the same in a test-link build. */
export const GLASS_UI_ON = true;
export const GLASS_UI_PARAM = 'glassui';

/** The spacing step everything is laid out on, logical px. */
export const STEP = 8;

/** A colour as `[r, g, b]` and how solid it is. */
type Rgb = readonly [number, number, number];

export interface GlassLook {
  /** The body's colour, and how solid it is at the top and the bottom. */
  readonly rgb: Rgb;
  readonly top: number;
  readonly bottom: number;
  /** The light caught by the upper half. */
  readonly sheen: number;
  /** The thin bright edge: at the top, the middle and the bottom. */
  readonly edge: readonly [number, number, number];
  readonly shadow: number;
}

const INK: Rgb = [31, 33, 56];
const CLOUD: Rgb = [245, 242, 232];

export type LookName = 'dark' | 'card' | 'light';

export const LOOKS: Readonly<Record<LookName, GlassLook>> = {
  /** Readouts over the moving world: Cloud words on it stay readable over a white kitchen or a dark cave. */
  dark: { rgb: INK, top: 0.5, bottom: 0.62, sheen: 0.14, edge: [0.6, 0.14, 0.26], shadow: 0.35 },
  /** A card that holds the screen (the pause): a little more solid. */
  card: { rgb: INK, top: 0.56, bottom: 0.72, sheen: 0.16, edge: [0.7, 0.16, 0.3], shadow: 0.45 },
  /** Cards that carry Ink words. */
  light: { rgb: CLOUD, top: 0.94, bottom: 0.86, sheen: 0.3, edge: [1, 0.7, 0.85], shadow: 0.28 },
};

export const PLATE = {
  /** Room round a plate for its shadow, px; the shadow's softness and drop. */
  marginPx: 18,
  shadowBlurPx: 12,
  shadowDropPx: 5,
  edgePx: 2,
  /** The corner of a readout plate and of a card. */
  radius: 24,
  cardRadius: 40,
} as const;

export const NUMBER = {
  /** Digits stand closer than the font sets them. */
  tracking: 0.94,
  /** A unit ("/ 12", "x", "K") against its number, and the air between them as a share of the number's size. */
  unitScale: 0.6,
  unitGap: 0.1,
  /** Units are quieter than their number. */
  unitAlpha: 0.78,
  /** A digit that changes rolls in from this share of its size, over `rollMs`. */
  rollShare: 0.2,
  rollMs: 150,
  shadowPx: 3,
  /** Everything a number may hold, drawn before play begins. */
  glyphs: '0123456789,',
} as const;

/** A press-me button under glass: a gradient face with a lit edge on a thin lip, no Ink outline. */
export const BUTTON_GLASS = { lipPx: 6, faceTop: 1.12, faceBottom: 0.94, lipShade: 0.72 } as const;
