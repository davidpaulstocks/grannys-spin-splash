/**
 * The villain's gloat as pure rules (unit-tested; docs/CARNIVAL_WIN_MOMENT.md): when he wins a round
 * of the fight (he outlasts Granny, or knocks her out) he swells, bounces through "nyah nyah
 * nyah-nyah nyah" and laughs over the caged singer, for two and a half seconds at most; then the
 * fight goes on from where it stood, less a head start, by itself or the moment the player presses.
 * Nothing the player did is undone: the padlocks already broken stay broken and his health never rises.
 */

import { NYAH_NOTES } from '../winSynth';

export const GLOAT = {
  /** The taunt's whole length, ms (the owner's limit: 2.5 s). */
  tauntMs: 2500,
  /** The rematch starts by itself this long after he begins, ms; a press before `guardMs` is not a retry. */
  autoMs: 3000,
  guardMs: 350,
  /** He comes to the middle and swells over this long, to this size. */
  swoopMs: 320,
  grow: 1.42,
  /** A knock-out's taunt: he stays where he is and swells less (the knock-out's own card has the buttons). */
  koGrow: 1.16,
  /** Each "nyah" is a bounce this high, px, and a lean this far, rad. */
  hopPx: 30,
  leanRad: 0.17,
  /** Where he gloats, as shares of the playing field (x from its left, y from its top). */
  spot: { x: 0.5, y: 0.42 },
  /** The world behind him darkens this much, so he is the only thing lit. */
  dimAlpha: 0.5,
  /** The rematch's head start: this share of his full health comes off (at least one hit, and he always keeps one). */
  headStart: 0.12,
  /** His first attack of the rematch comes this long after it starts, ms. */
  attackDelayMs: 900,
  /** The caged singer shakes this hard, px, and a tear falls this often, ms. */
  cageShakePx: 4,
  tearEveryMs: 220,
} as const;

export type GloatKind = 'outlasted' | 'ko';

/** His health for the rematch: what he had, less the head start; never more than he had, never under one hit. */
export function headStartHp(hp: number, maxHp: number): number {
  if (hp <= 1) return Math.max(0, hp);
  const off = Math.max(1, Math.round(maxHp * GLOAT.headStart));
  return Math.max(1, hp - off);
}

/** When each "nyah" starts, ms into the gloat (they begin as he arrives). */
export const NYAH_STARTS: readonly number[] = NYAH_NOTES.map(
  (_, i) => GLOAT.swoopMs + NYAH_NOTES.slice(0, i).reduce((sum, n) => sum + n.ms, 0),
);

/** The "nyah" sounding at `tMs` (its index), or -1. */
export function nyahAt(tMs: number): number {
  for (let i = NYAH_NOTES.length - 1; i >= 0; i--) {
    const from = NYAH_STARTS[i] ?? 0;
    if (tMs >= from) return tMs < from + (NYAH_NOTES[i]?.ms ?? 0) ? i : -1;
  }
  return -1;
}

export interface GloatPose {
  /** How far he has come to his gloating spot, 0 to 1. */
  readonly k: number;
  /** His size against his own. */
  readonly scale: number;
  /** Lift off his spot, px (up is positive), and his lean, rad. */
  readonly hop: number;
  readonly rot: number;
}

/** How he stands `tMs` into a gloat of `kind`. */
export function gloatPose(tMs: number, kind: GloatKind): GloatPose {
  const k = smooth(Math.min(1, Math.max(0, tMs / GLOAT.swoopMs)));
  const grow = kind === 'ko' ? GLOAT.koGrow : GLOAT.grow;
  const note = nyahAt(tMs);
  let hop = 0;
  let rot = 0;
  if (note >= 0) {
    const u = (tMs - (NYAH_STARTS[note] ?? 0)) / (NYAH_NOTES[note]?.ms ?? 1);
    hop = Math.sin(u * Math.PI) * GLOAT.hopPx;
    rot = (note % 2 === 0 ? 1 : -1) * GLOAT.leanRad * Math.sin(u * Math.PI);
  } else if (tMs > GLOAT.swoopMs) {
    // The tune is over: he rocks on his heels, pleased with himself.
    hop = Math.abs(Math.sin(tMs / 150)) * GLOAT.hopPx * 0.3;
    rot = Math.sin(tMs / 190) * GLOAT.leanRad * 0.4;
  }
  return { k: kind === 'ko' ? 0 : k, scale: 1 + (grow - 1) * k, hop, rot };
}

/** Whether a press at `tMs` starts the rematch, and whether it starts by itself. */
export const canRetry = (tMs: number): boolean => tMs >= GLOAT.guardMs;
export const autoRetry = (tMs: number): boolean => tMs >= GLOAT.autoMs;

function smooth(k: number): number {
  return k * k * (3 - 2 * k);
}
