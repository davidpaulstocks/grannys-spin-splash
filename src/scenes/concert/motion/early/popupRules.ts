/** How an opening pop-up flies (pure, unit-tested): the lobs, whizzer, faller and the pair of the first minute, each as launches. */

import {
  POPUP_PAIR_BEATS,
  POPUP_PAIR_MIN_GAP_MS,
  POPUP_PEAK_RISE_PER_STEP,
  POPUP_PEAK_Y,
  POPUP_PREVIEW_MS,
  SIDE_LOB_DRIFT_PX_S,
  SIDE_LOB_PEAK_X,
  type PopupSpec,
} from './early.data';
import { buildFaller, buildWhizzer, lobTo, type Launch, type WallBox } from '../wave/flyerRules';

const MS = 1000;
/** A plain lob drifts at most this much sideways, px a second. */
const LOB_DRIFT_PX_S = 30;
/** Where a plain lob's peak may be across the wall (shares of its width). */
const LOB_ACROSS = { min: 0.35, max: 0.65 } as const;
/** A pair's two peaks, as shares of the wall's width. */
const PAIR_ACROSS = [0.3, 0.7] as const;

/** One launch of a pop-up, marked as one and eased by the spec's hit scale. */
function marked(l: Launch, spec: PopupSpec, t0: number): Launch {
  return { ...l, t0, hitScale: spec.hitScale, popup: true };
}

/**
 * The launches of pop-up number `step` (0 is the first), in time order: each `t0` is ms from the
 * start of its preview, and the first is thrown after `POPUP_PREVIEW_MS` so the arc shows first.
 */
export function popupLaunches(
  spec: PopupSpec,
  step: number,
  area: WallBox,
  beatMs: number,
  rand: () => number,
): readonly Launch[] {
  const lead = POPUP_PREVIEW_MS;
  const peakY = area.y + area.height * (POPUP_PEAK_Y - POPUP_PEAK_RISE_PER_STEP * step);
  const lob = (px: number, drift: number, t0: number): Launch =>
    marked(lobTo(0, px, peakY, spec.upS, drift, 'lob'), spec, t0);
  switch (spec.kind) {
    case 'lob': {
      const across = LOB_ACROSS.min + rand() * (LOB_ACROSS.max - LOB_ACROSS.min);
      return [lob(area.x + area.width * across, (rand() - 0.5) * 2 * LOB_DRIFT_PX_S, lead)];
    }
    case 'sideLob': {
      const fromLeft = step % 2 === 0;
      const px = area.x + area.width * (fromLeft ? SIDE_LOB_PEAK_X : 1 - SIDE_LOB_PEAK_X);
      return [lob(px, (fromLeft ? 1 : -1) * SIDE_LOB_DRIFT_PX_S, lead)];
    }
    case 'whizzer':
      return [marked(buildWhizzer(area, rand, spec.pace), spec, lead)];
    case 'faller':
      return [marked(buildFaller(area, rand, spec.pace), spec, lead)];
    case 'pair': {
      const gap = Math.max(POPUP_PAIR_MIN_GAP_MS, POPUP_PAIR_BEATS * beatMs);
      return PAIR_ACROSS.map((a, k) => lob(area.x + area.width * a, 0, lead + k * gap));
    }
  }
}

/** True when `launches` never ask for two peaks within a second of each other. */
export function peaksSpacedOut(launches: readonly Launch[]): boolean {
  const apex = launches.map((l) => l.t0 + l.peakMs).sort((a, b) => a - b);
  return apex.every((t, i) => i === 0 || t - (apex[i - 1] ?? 0) >= MS);
}
