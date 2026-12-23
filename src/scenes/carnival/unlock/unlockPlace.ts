/**
 * Where the unlock moment's things go (pure, unit-tested; docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md
 * section 7): the picture held up at OPEN, kept whole inside the field and clear of the HUD and of a
 * villain's weak point; the same from the pouch; and the ribbon's dock.
 */

import { OPEN, TAG } from './unlock.data';

/** The view, logical px. */
export interface PlaceView {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
  readonly portrait: boolean;
}

/** What `openSpot` keeps the picture inside: the HUD's lowest edge and the play line (y), px. */
export interface Field {
  readonly hudBottom: number;
  readonly playLine: number;
}

/** A spot for the picture: its centre and width, px. */
export interface Spot {
  readonly x: number;
  readonly y: number;
  readonly w: number;
}

/** The picture's width held up: a share of the view's short side, within its limits, px. */
export function heldWidth(v: PlaceView): number {
  const share = v.portrait ? OPEN.heldShare.portrait : OPEN.heldShare.landscape;
  const w = Math.min(v.width, v.height) * share;
  return Math.min(OPEN.heldMaxPx, Math.max(OPEN.heldMinPx, w));
}

/**
 * The width that fits: `w`, shrunk so a picture `aspect` as tall as it is wide fits between the HUD
 * and the play line with its gaps, and between the view's sides with their margins.
 */
function fitWidth(w: number, aspect: number, v: PlaceView, f: Field): number {
  const tall = f.playLine - f.hudBottom - OPEN.hudGapPx - OPEN.lineGapPx;
  const wide = v.width - 2 * OPEN.edgePx;
  return Math.max(1, Math.min(w, wide, tall / Math.max(0.01, aspect)));
}

function clamp(x: number, lo: number, hi: number): number {
  return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, x));
}

/** Keeps a spot's centre inside the safe box for a picture `w` wide and `w * aspect` tall. */
function inBox(x: number, y: number, w: number, aspect: number, v: PlaceView, f: Field): Spot {
  const h = w * aspect;
  return {
    x: clamp(x, v.left + w / 2 + OPEN.edgePx, v.right - w / 2 - OPEN.edgePx),
    y: clamp(y, f.hudBottom + h / 2 + OPEN.hudGapPx, f.playLine - h / 2 - OPEN.lineGapPx),
    w,
  };
}

/**
 * Where the picture hangs when a shot opened it: `OPEN.liftPx` above the landing, kept whole in the
 * safe box. While a villain is out (`weak`, his weak point) it moves to the half of the field away
 * from him and never within `OPEN.bossClearPx` of him.
 */
export function openSpot(
  landing: { readonly x: number; readonly y: number },
  v: PlaceView,
  f: Field,
  aspect: number,
  weak: { readonly x: number; readonly y: number } | null = null,
): Spot {
  const w = fitWidth(heldWidth(v), aspect, v, f);
  const x = awayFrom(landing.x, w, v, weak);
  return inBox(x, landing.y - OPEN.liftPx, w, aspect, v, f);
}

/**
 * From the pouch (nobody shot): on the view's centre line, its lower edge `OPEN.pouchGapPx` above the
 * play line; while a villain is out, in the half away from him, as `openSpot`.
 */
export function pouchSpot(
  v: PlaceView,
  f: Field,
  aspect: number,
  weak: { readonly x: number; readonly y: number } | null = null,
): Spot {
  const w = fitWidth(heldWidth(v), aspect, v, f);
  const h = w * aspect;
  const x = awayFrom((v.left + v.right) / 2, w, v, weak);
  return inBox(x, f.playLine - OPEN.pouchGapPx - h / 2, w, aspect, v, f);
}

/** `x`, moved into the half of the view away from a villain's weak point and clear of it (no villain: `x`). */
function awayFrom(
  x: number,
  w: number,
  v: PlaceView,
  weak: { readonly x: number; readonly y: number } | null,
): number {
  if (!weak) return x;
  const mid = (v.left + v.right) / 2;
  return weak.x < mid
    ? Math.max(x, mid + w / 2, weak.x + OPEN.bossClearPx)
    : Math.min(x, mid - w / 2, weak.x - OPEN.bossClearPx);
}

/** The ribbon's dock: its centre and width, px. */
export interface Dock {
  readonly x: number;
  readonly y: number;
  readonly w: number;
}

/** The widest a ribbon may be in this view, px. */
export function tagMaxWidth(v: PlaceView): number {
  return Math.max(TAG.minPx, v.width * TAG.maxShare);
}

/**
 * Where the ribbon docks, for a ribbon `w` wide (at most `tagMaxWidth`). Upright: centred, its middle
 * `TAG.aboveLinePx` above the play line. Sideways: beside the launcher (its left and right edges,
 * `rig`), to its right in the bottom band (or its left, if the right has no room), `TAG.aboveBottomPx`
 * up from the bottom. Always whole inside the view.
 */
export function tagDock(
  v: PlaceView,
  rig: { readonly left: number; readonly right: number },
  playLine: number,
  w: number,
): Dock {
  const margin = OPEN.edgePx;
  const width = Math.min(w, tagMaxWidth(v), v.width - 2 * margin);
  const lo = v.left + margin + width / 2;
  const hi = v.right - margin - width / 2;
  if (v.portrait)
    return { x: clamp((v.left + v.right) / 2, lo, hi), y: playLine - TAG.aboveLinePx, w: width };
  const y = clamp(v.bottom - TAG.aboveBottomPx, v.top + TAG.heightPx, v.bottom - TAG.heightPx / 2);
  const right = rig.right + TAG.besideRigPx + width / 2;
  if (right <= hi) return { x: right, y, w: width };
  const left = rig.left - TAG.besideRigPx - width / 2;
  if (left >= lo) return { x: left, y, w: width };
  return { x: clamp(right, lo, hi), y, w: width };
}
