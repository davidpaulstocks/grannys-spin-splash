/** Waits for the bundled Fredoka font, bounded so a font that never settles cannot keep the game off the screen. */

/** The longest the first frame waits for the font, ms. */
const FONT_WAIT_MAX_MS = 2500;

export async function loadFredoka(): Promise<void> {
  try {
    // Bounded: a font that never settles must not keep the game off the screen.
    await Promise.race([
      (async () => {
        await document.fonts.load('700 32px Fredoka');
        await document.fonts.ready;
      })(),
      new Promise<void>((resolve) => setTimeout(resolve, FONT_WAIT_MAX_MS)),
    ]);
  } catch {
    // Font failed to load — Phaser text falls back to a system sans-serif. Not fatal.
  }
}
