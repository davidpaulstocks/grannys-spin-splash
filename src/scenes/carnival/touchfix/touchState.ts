/** Whether the last press was a finger, and how many CSS px a logical px is on this screen (the touch fix's one source). */

import { view } from '../../../utils/view';

let finger = false;
let coarse = false;
let cached = { at: -1e9, k: 1 };
let wired = false;

/** Listens (once) for the pointer kind on every press; a coarse pointer is a finger before the first press. */
function wire(): void {
  if (wired || typeof window === 'undefined') return;
  wired = true;
  try {
    coarse = !!window.matchMedia?.('(pointer: coarse)').matches;
  } catch {
    coarse = false;
  }
  finger = coarse;
  window.addEventListener(
    'pointerdown',
    (e: PointerEvent) => {
      finger = e.pointerType === 'touch' || (e.pointerType === 'pen' && coarse);
    },
    { capture: true, passive: true },
  );
}

/** Set by tests. */
export function forceFinger(on: boolean | null): void {
  forced = on;
}
let forced: boolean | null = null;
let forcedK: number | null = null;
export function forceCssPerLogical(k: number | null): void {
  forcedK = k;
}

/** True while a finger is the player's pointer. */
export function fingerNow(): boolean {
  if (forced !== null) return forced;
  wire();
  return finger;
}

/** CSS px per logical px: the canvas's shown width over the view's width (1 where there is no page). */
export function cssPerLogical(now: number = typeof performance !== 'undefined' ? performance.now() : 0): number {
  if (forcedK !== null) return forcedK;
  if (now - cached.at < 400) return cached.k;
  let k = 1;
  if (typeof document !== 'undefined') {
    const c = document.querySelector('canvas');
    const w = c ? c.getBoundingClientRect().width : 0;
    if (w > 0 && view.width > 0) k = w / view.width;
  }
  cached = { at: now, k };
  return k;
}
