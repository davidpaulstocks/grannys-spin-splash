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

/** The bar starts creeping on its own in index.html; real progress fills the rest, from here. */
const CREEP_SHARE = 0.35;
let shown = 0;

/** Fills the loading bar to `fraction` (0 to 1) of the real loading; it never goes backwards, and Granny rides its end. */
export function setLoadingProgress(fraction: number): void {
  const fill = document.getElementById(FILL_ID);
  if (!fill) return;
  const w = window as unknown as { __loadingCreep?: number | undefined };
  if (w.__loadingCreep !== undefined) {
    window.clearInterval(w.__loadingCreep);
    w.__loadingCreep = undefined;
  }
  const clamped = Math.max(0, Math.min(1, fraction));
  shown = Math.max(
    shown,
    CREEP_SHARE + (1 - CREEP_SHARE) * clamped,
    parseFloat(fill.style.width) / 100 || 0,
  );
  fill.style.width = `${(shown * 100).toFixed(1)}%`;
  const granny = document.getElementById('loading-granny');
  if (granny) granny.style.left = `${(shown * 100).toFixed(1)}%`;
}

/** Fades the loading screen away and removes it. Safe to call twice, or when the page has none. */
export function hideLoadingScreen(): void {
  const screen = document.getElementById(SCREEN_ID);
  if (!screen || screen.classList.contains(GONE_CLASS)) return;
  setLoadingProgress(1);
  screen.classList.add(GONE_CLASS);
  window.setTimeout(() => screen.remove(), FADE_MS);
}

/** True while the page's loading screen is still showing. */
export function loadingScreenUp(): boolean {
  const screen = document.getElementById(SCREEN_ID);
  return screen !== null && !screen.classList.contains(GONE_CLASS);
}

/** Runs `then` once the page's loading screen has gone (at once when it has), or after `maxMs` whatever it is doing. */
export function whenLoadingScreenGone(then: () => void, maxMs: number, pollMs = 100): void {
  const t0 = performance.now();
  const check = (): void => {
    if (!loadingScreenUp() || performance.now() - t0 >= maxMs) then();
    else window.setTimeout(check, pollMs);
  };
  check();
}
