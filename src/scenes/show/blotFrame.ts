/** Whether a shared blot picture can still be drawn (pure, so it is unit-tested without Phaser). */

/** What a picture's frame must still hold to be drawn: Phaser empties these when another scene removes the texture. */
interface FrameLike {
  readonly data?: unknown;
  readonly source?: unknown;
}

/**
 * True while `image` can still be drawn. A blot texture is shared by key, so a clean-up in another
 * scene (the hand-over's map, the old Concert) can remove it, and a re-bake under the same key
 * leaves the old pictures holding a destroyed frame, which throws inside the render (the loop
 * guard's `glTexture` TypeError of the Bowling Alley hand-over, 2026-12-19).
 */
export function imageIsDrawable(image: { readonly frame?: FrameLike | null }): boolean {
  const frame = image.frame;
  return !!frame && frame.data !== null && frame.data !== undefined && !!frame.source;
}
