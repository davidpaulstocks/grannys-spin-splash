/** The bottom gesture-safe band for this device and view, as the scene reads it (see `bottomSafeRules.ts`). */

import { view } from '../../../utils/view';

export { view };
import { BOTTOM_SAFE_ON } from './bottomSafe.data';
import { bandPxFor, liftFor } from './bottomSafeRules';

/** A touchscreen whose main pointer is coarse: the same test as `LOW_POWER` in config.ts. */
const TOUCH: boolean =
  typeof window !== 'undefined' &&
  (navigator.maxTouchPoints ?? 0) > 0 &&
  (window.matchMedia?.('(pointer: coarse)').matches ?? false);

let probe: HTMLElement | null = null;

/** The browser's bottom safe-area inset in CSS px (0 where `env()` is unknown or the page is not edge to edge). */
function insetCssPx(): number {
  if (typeof document === 'undefined' || !document.body) return 0;
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText =
      'position:fixed;left:0;bottom:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-bottom:env(safe-area-inset-bottom,0px)';
    document.body.appendChild(probe);
  }
  return parseFloat(getComputedStyle(probe).paddingBottom) || 0;
}

/** The band's height in logical px for the view as it is now (0 on a desktop). */
export function bottomSafeBand(): number {
  if (!BOTTOM_SAFE_ON || !TOUCH) return 0;
  const css = insetCssPx();
  const perCss =
    typeof window !== 'undefined' && window.innerHeight > 0 ? view.height / window.innerHeight : 1;
  return bandPxFor({ on: true, touch: true, portrait: view.portrait, insetPx: css * perCss });
}

/** The band's top (y px), or null when there is no band. */
export function bottomSafeTop(): number | null {
  const band = bottomSafeBand();
  return band > 0 ? view.bottom - band : null;
}

/** How far up the Carnival's launcher stands for the band (0 on a desktop or sideways). */
export function bottomSafeLift(portrait: boolean): number {
  return liftFor(bottomSafeBand(), portrait);
}

/** The lowest y a finger is asked to reach: the view's foot, less the band. */
export function safeFoot(): number {
  return view.bottom - bottomSafeBand();
}
