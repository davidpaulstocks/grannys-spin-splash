/**
 * The layout of a row of glyph pictures (ui/GlyphRow.ts), kept free of Phaser so it is unit-tested.
 *
 * A Phaser Text with letter spacing draws one character at a time: character k at
 * `stroke / 2 + sum(advance of the characters before it)`, each advance being the character's
 * measured width plus the spacing, and the whole text is that sum plus the stroke wide. A glyph
 * picture is that same Text holding one character, so its character already sits `stroke / 2` in
 * from its left edge: laying the pictures' left edges at the running sum puts every character
 * exactly where the Text would have drawn it.
 */

export type GlyphAlign = 'left' | 'centre';

export interface GlyphLayout {
  /** Each picture's left edge, logical px from the row's anchor. */
  readonly xs: number[];
  /** The row's width, as the one Text would have measured it. */
  readonly width: number;
}

/** Where each glyph picture goes for these advances, `stroke` the outline's thickness. */
export function layGlyphs(
  advances: readonly number[],
  stroke: number,
  align: GlyphAlign,
): GlyphLayout {
  let run = 0;
  const xs: number[] = [];
  for (const a of advances) {
    xs.push(run);
    run += a;
  }
  const width = advances.length > 0 ? run + stroke : 0;
  if (align === 'centre') {
    const half = width / 2;
    for (let i = 0; i < xs.length; i++) xs[i] = (xs[i] ?? 0) - half;
  }
  return { xs, width };
}
