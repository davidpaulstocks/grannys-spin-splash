/**
 * The loading screen's two moving parts. The screen itself (backdrop, wordmark, bar) is plain HTML and CSS
 * in index.html, so it shows before any script has loaded; the boot scene only feeds it the real loading
 * progress and, when the first scene is ready, fades it away. Nothing here touches Phaser.
 */

const SCREEN_ID = 'loading';
const FILL_ID = 'loading-fill';
const GONE_CLASS = 'gone';
/** How long the CSS fade takes (index.html), after which the element is removed. */
const FADE_MS = 600;

/** Fills the loading bar to `fraction` (0 to 1) of its track. */
export function setLoadingProgress(fraction: number): void {
  const fill = document.getElementById(FILL_ID);
  if (!fill) return;
  const clamped = Math.max(0, Math.min(1, fraction));
  fill.style.width = `${Math.round(clamped * 100)}%`;
}

/** Fades the loading screen away and removes it. Safe to call twice, or when the page has none. */
export function hideLoadingScreen(): void {
  const screen = document.getElementById(SCREEN_ID);
  if (!screen || screen.classList.contains(GONE_CLASS)) return;
  setLoadingProgress(1);
  screen.classList.add(GONE_CLASS);
  window.setTimeout(() => screen.remove(), FADE_MS);
}
