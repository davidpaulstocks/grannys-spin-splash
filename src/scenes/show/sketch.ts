/**
 * The dry copy of a backdrop: the painting turned into a pale pencil sketch, so a place the Dry
 * Spell has faded reads as a drawing waiting for colour. Pure, over an ImageData-like array of
 * RGBA bytes (it is unit-tested without a canvas): greyscale, lightened, lowered in contrast and
 * tinted toward paper (Cloud, #F5F2E8). Each pixel's darkness becomes graphite laid on paper.
 */

/** Cloud, the paper the sketch is drawn on. */
export const PAPER_RGB = [245, 242, 232] as const;
/** The graphite the darkest lines are drawn in. */
export const GRAPHITE_RGB = [74, 74, 84] as const;
/** How much of a pixel's darkness is kept: below 1 lowers the contrast. */
export const SKETCH_INK = 0.62;
/** Darkness is raised to this power: below 1 lifts the paler tones so the sketch is lightened. */
export const SKETCH_GAMMA = 0.85;

/** How a sketch is drawn: how much darkness is kept, the tone curve and the graphite the lines are in. */
export interface SketchLook {
  readonly ink: number;
  readonly gamma: number;
  readonly graphite: readonly [number, number, number];
}

/** The Show's pale sketch (the default). */
export const SHOW_LOOK: SketchLook = {
  ink: SKETCH_INK,
  gamma: SKETCH_GAMMA,
  graphite: GRAPHITE_RGB,
};

/** The map's sketch: full-strength, darker graphite and a steeper curve, so landmarks read as a clear pencil drawing on the faded map. */
export const MAP_LOOK: SketchLook = { ink: 1, gamma: 1.2, graphite: [44, 44, 58] };

const LUMA_RED = 0.299;
const LUMA_GREEN = 0.587;
const LUMA_BLUE = 0.114;
const BYTE_MAX = 255;

/** The array ImageData.data is, or any array-like of bytes with the same layout (RGBA, row after row). */
export interface PixelBytes {
  readonly length: number;
  [index: number]: number;
}

/** The sketch colour of one pixel with the given red, green and blue (0 to 255 each). */
export function sketchPixel(
  r: number,
  g: number,
  b: number,
  look: SketchLook = SHOW_LOOK,
): readonly [number, number, number] {
  const luma = LUMA_RED * r + LUMA_GREEN * g + LUMA_BLUE * b;
  const darkness = Math.pow(Math.min(1, Math.max(0, (BYTE_MAX - luma) / BYTE_MAX)), look.gamma);
  const ink = darkness * look.ink;
  return [
    Math.round(PAPER_RGB[0] * (1 - ink) + look.graphite[0] * ink),
    Math.round(PAPER_RGB[1] * (1 - ink) + look.graphite[1] * ink),
    Math.round(PAPER_RGB[2] * (1 - ink) + look.graphite[2] * ink),
  ];
}

/** Turns every pixel of `data` (RGBA, in place) into its sketch; alpha is left as it was. */
export function toSketch(data: PixelBytes, look: SketchLook = SHOW_LOOK): void {
  for (let i = 0; i + 3 < data.length; i += 4) {
    const [r, g, b] = sketchPixel(data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0, look);
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }
}
