/**
 * A clean cover while the world is rebuilt: after a turned phone (Poki's playtest of 24a: a player saw an
 * empty, zoomed garden for two seconds and left) or a lost drawing context. The page's own loading
 * picture, for the new way up, sits over the canvas until the rebuilt world announces itself, or for at
 * most `COVER_MAX_MS`. Plain DOM.
 */

const COVER_ID = 'screen-cover';
/** The longest the cover stays if the world never announces itself, ms. */
export const COVER_MAX_MS = 8000;
let timer = 0;

/** Puts the cover up (once; a second call keeps the first). */
export function showScreenCover(): void {
  if (typeof document === 'undefined' || document.getElementById(COVER_ID)) return;
  const el = document.createElement('div');
  el.id = COVER_ID;
  const tall = window.innerHeight > window.innerWidth;
  el.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:50',
    'pointer-events:none',
    `background:#1f2138 url('loading/loading_${tall ? 'tall' : 'wide'}.webp') center / cover no-repeat`,
  ].join(';');
  document.body.appendChild(el);
  timer = window.setTimeout(hideScreenCover, COVER_MAX_MS);
}

/** Takes the cover down (safe when there is none). */
export function hideScreenCover(): void {
  if (typeof document === 'undefined') return;
  window.clearTimeout(timer);
  document.getElementById(COVER_ID)?.remove();
}
