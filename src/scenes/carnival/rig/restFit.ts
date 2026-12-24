/**
 * How tall a launcher of the new art stands and how far below the bottom edge its pivot sinks (pure,
 * unit-tested in `tests/unit/restFit.test.ts`). Its scale class sets its height; at rest its top stays
 * under the play line (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 4.3, check 12). It sinks
 * at least as far as the rig always has, further if the line asks, but never so far that what must be
 * seen is lost: a held launcher's hands (`HIDE_BY_CLASS` of its height) or a giant's tiny Granny (her feet
 * stay `feetMarginPx` above the edge), and the cup its shot rides in at its lowest (`seatLow`, with the
 * pull's draw-back). If that is not enough it stands smaller, down to `REST_FIT.floor` of its class's
 * height; past that it may rise above the line (a towering machine on a short screen).
 */

import { REST_FIT } from '../launchers/art/newArtLook.data';

/**
 * What must stay in sight as the rig sinks: a held launcher's hands (the most of its height it may
 * hide, `HIDE_BY_CLASS`), or the y share of a giant's tiny Granny's feet.
 */
export type Keep = { readonly hands: number } | { readonly feet: number };

export interface FitAsk {
  /** The launcher's own height at its class, px (the picture is drawn taller by its headroom). */
  readonly heightPx: number;
  /** The picture's headroom above the launcher, as a share of the picture's height. */
  readonly top: number;
  /** How far the rig sinks below the edge as a rule, px (36 upright, 96 sideways). */
  readonly usualSinkPx: number;
  /** From the bottom edge up to the play line, px. */
  readonly bandPx: number;
  readonly keep: Keep;
  /** A launcher whose shot rides its cup: its lowest seat (y share of the picture) at rest or drawn. */
  readonly seatLow?: number;
  /** How far the pull draws the picture back toward the hands at its fullest, px. */
  readonly pullBackPx?: number;
}

export interface Fit {
  readonly heightPx: number;
  /** How far below the bottom edge the pivot stands, px (negative: above it). */
  readonly sinkPx: number;
}

/** One limit on the sink for a launcher `h` tall: at most `k * h - c`. */
interface Limit {
  readonly k: number;
  readonly c: number;
}

/** The limits on the sink: the hands or her feet, and the lowest seat. */
function limits(ask: FitAsk): Limit[] {
  const picture = 1 / Math.max(0.05, 1 - ask.top);
  const keep: Limit =
    'hands' in ask.keep
      ? { k: Math.max(0, ask.keep.hands), c: 0 }
      : { k: (1 - ask.keep.feet) * picture, c: REST_FIT.feetMarginPx };
  if (ask.seatLow === undefined) return [keep];
  const seat = { k: (1 - ask.seatLow) * picture - REST_FIT.seatMargin, c: ask.pullBackPx ?? 0 };
  return [keep, seat];
}

/** The sink for a launcher `h` tall: at least the usual and what the line asks, at most what every limit allows. */
function sinkFor(ask: FitAsk, h: number): number {
  const most = Math.min(...limits(ask).map((l) => l.k * h - l.c));
  return Math.min(most, Math.max(ask.usualSinkPx, h - ask.bandPx));
}

/** How tall the launcher stands and how far it sinks (see the file's note). */
export function restFit(ask: FitAsk): Fit {
  const full = Math.max(0, ask.heightPx);
  // Its top at the line with the most sink a limit allows: h - band = k h - c.
  const fits = Math.min(
    ...limits(ask).map((l) => (l.k < 1 ? (ask.bandPx - l.c) / (1 - l.k) : full)),
  );
  const h = Math.min(full, Math.max(full * REST_FIT.floor, fits));
  return { heightPx: h, sinkPx: sinkFor(ask, h) };
}
