/**
 * The first text drawn at a new size makes the browser set the font up at that size, a few ms on
 * a desk, in whichever frame first needs it (the round's end, a banner). This asks for every size
 * of the type scale once, ahead of time.
 */

interface Tier {
  readonly fontStyle: string;
  readonly fontSize: string;
  readonly fontFamily: string;
}

/** The CSS font string of each tier of a type scale, as Phaser's texts set it. */
export function fontStrings(scale: Readonly<Record<string, Tier>>): string[] {
  return Object.values(scale).map((t) => `${t.fontStyle} ${t.fontSize} ${t.fontFamily}`);
}

/** Measures a few glyphs at every size of `scale` (does nothing where there is no canvas). */
export function warmFonts(scale: Readonly<Record<string, Tier>>): void {
  if (typeof document === 'undefined') return;
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return;
  for (const font of fontStrings(scale)) {
    ctx.font = font;
    ctx.measureText('+x0123456789 AgWy!');
  }
}
