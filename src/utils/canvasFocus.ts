/** Keyboard focus for the game's canvas: Poki frames the game in an iframe, where keys (Space) only arrive once the frame is focused. */

/** Gives the canvas focus now, and again on every press over the page. */
export function keepCanvasFocused(game: { canvas: HTMLCanvasElement }): void {
  const canvas = game.canvas;
  if (!canvas) return;
  canvas.tabIndex = 0;
  canvas.style.outline = 'none';
  const focus = (): void => {
    try {
      window.focus();
      canvas.focus({ preventScroll: true });
    } catch {
      /* focus is a courtesy, never a failure */
    }
  };
  focus();
  window.addEventListener('pointerdown', focus, { passive: true });
  window.addEventListener('pointermove', focus, { passive: true, once: true });
}
