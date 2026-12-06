/** How the Shop's painted frame is scaled to the screen (pure, unit-tested). */

/** A frame may be stretched this much along the screen's long side before it starts to be cropped instead. */
export const FRAME_MAX_STRETCH = 1.1;

/**
 * The scale (across and down) at which a painted frame, `pictureW` x `pictureH`, frames a
 * screen `viewW` x `viewH`. The frame should hug all four edges, but screens are longer than the
 * painting: it is stretched along the long side by up to `FRAME_MAX_STRETCH` (not enough to notice
 * in swirls), and only what is left is covered by scaling up, which crops a little off the sides.
 */
export function frameFit(
  viewW: number,
  viewH: number,
  pictureW: number,
  pictureH: number,
): { readonly x: number; readonly y: number } {
  const across = viewW / pictureW;
  const down = viewH / pictureH;
  if (down >= across) {
    const y = Math.max(across, down / FRAME_MAX_STRETCH);
    return { x: y, y: Math.min(down, y * FRAME_MAX_STRETCH) };
  }
  const x = Math.max(down, across / FRAME_MAX_STRETCH);
  return { x: Math.min(across, x * FRAME_MAX_STRETCH), y: x };
}
