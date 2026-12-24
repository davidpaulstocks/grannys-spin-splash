/**
 * How tall a launcher of the new art stands and how far below the bottom edge its pivot sinks (pure,
 * unit-tested in `tests/unit/restFit.test.ts`). Its scale class sets its height; at rest its top stays
 * under the play line (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 4.3, check 12). It sinks
 * at least as far as the rig always has, further if the line asks, but never so far that what must be
 * seen is lost: a held launcher's hands (`HIDE_BY_CLASS` of its height) or a giant's tiny Granny (her feet
 * stay `feetMarginPx` above the edge). If that is not enough it stands smaller, down to `REST_FIT.floor`
 * of its class's height; past that it may rise above the line (a towering machine on a short screen).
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
}

export interface Fit {
  readonly heightPx: number;
  /** How far below the bottom edge the pivot stands, px (negative: above it). */
  readonly sinkPx: number;
}

/** The most the rig may sink for a launcher `h` tall: `k * h - c` (the hands, or her feet). */
function mostSink(ask: FitAsk): { k: number; c: number } {
  if ('hands' in ask.keep) return { k: Math.max(0, ask.keep.hands), c: 0 };
  const picture = 1 / Math.max(0.05, 1 - ask.top);
  return { k: (1 - ask.keep.feet) * picture, c: REST_FIT.feetMarginPx };
}

/** The sink for a launcher `h` tall: at least the usual and what the line asks, at most what keeps the hands or feet. */
function sinkFor(ask: FitAsk, h: number): number {
  const most = mostSink(ask);
  return Math.min(most.k * h - most.c, Math.max(ask.usualSinkPx, h - ask.bandPx));
}

/** How tall the launcher stands and how far it sinks (see the file's note). */
export function restFit(ask: FitAsk): Fit {
  const full = Math.max(0, ask.heightPx);
  const most = mostSink(ask);
  // Its top at the line with the most sink allowed: h - band = k h - c.
  const fits = most.k < 1 ? (ask.bandPx - most.c) / (1 - most.k) : full;
  const h = Math.min(full, Math.max(full * REST_FIT.floor, fits));
  return { heightPx: h, sinkPx: sinkFor(ask, h) };
}
