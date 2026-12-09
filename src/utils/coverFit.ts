/**
 * Where to draw a picture so it covers a rectangle completely, centred, with its aspect kept
 * (CSS `background-size: cover`). Pure maths, unit-tested.
 */

/** A rectangle in logical units. */
export interface CoverRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** The size and position of an `imgW` x `imgH` picture that just covers `area`, centred in it. */
export function coverFit(imgW: number, imgH: number, area: CoverRect): CoverRect {
  if (imgW <= 0 || imgH <= 0) return area;
  const scale = Math.max(area.width / imgW, area.height / imgH);
  const width = imgW * scale;
  const height = imgH * scale;
  return {
    x: area.x + (area.width - width) / 2,
    y: area.y + (area.height - height) / 2,
    width,
    height,
  };
}
