/** Every number of depth firing (docs/DEPTH_FIRING_DESIGN_2026-12-28.md): the pull says how far back into the garden the bomb lands. Lengths are logical px or shares. */

import type { LauncherId } from '../launchers/launcher.types';

/** The kill switch: false and nobody is dealt the arm. */
export const DEPTHFIRE_ON = true;
/** Whether `depthfire/on/start` is sent: off while the dealt 3D game forces the arm on (the event-name budget, docs/SHIP3D_2026-12-30.md). */
export const DEPTHFIRE_REPORTED = false as boolean;
/** The places it plays in (their stages' floors are built from the same numbers). */
export const DEPTHFIRE_PLACES: readonly string[] = ['garden', 'toyshop', 'funfair', 'office', 'bowling', 'disco', 'stadium', 'cricket', 'car', 'train', 'saloon', 'desert', 'jungle', 'dino', 'beach', 'sea', 'speedboat', 'castle', 'ship', 'space', 'mountains', 'antarctica', 'haunted'];
export const DEPTHFIRE_PLACE = 'garden';

/** Depth from the pull: `u = power ^ curve` (0 at the play line, 1 on the back line). */
export const DEPTH_CURVE = 0.8;
/** The back line is never nearer the field's top than this share of its height. */
export const BACK_SHARE = 0.06;
/** A line this flat never reaches the back line; its longest range is this many times the straight one. */
export const FLAT_RANGE_MUL = 1.6;
/** A landing at least this deep is on the back line (the big splash). */
export const BACK_FROM = 0.97;

/** Which arc a pull throws: a lob under `lobBelow`, a zinger over `zingerAbove`, else a throw. */
export const BANDS = { lobBelow: 0.45, zingerAbove: 0.8 } as const;
export type ArcBand = 'lob' | 'throw' | 'zinger';

export interface ArcRow {
  /** The top of its arc above the straight line, as a share of the way flown. */
  readonly apex: number;
  /** Its flight: `s + perU * u` seconds. */
  readonly s: number;
  readonly perU: number;
  /** Its splash, times the launcher's own. */
  readonly splash: number;
}
export const ARCS: Readonly<Record<ArcBand, ArcRow>> = {
  lob: { apex: 0.55, s: 0.45, perU: 0, splash: 1.3 },
  throw: { apex: 0.35, s: 0.3, perU: 0.2, splash: 1 },
  zinger: { apex: 0.15, s: 0.3, perU: 0.12, splash: 1 },
};
/** The back line's own splash, times the launcher's. */
export const BACK_SPLASH = 1.3;
/** No flight is longer: any, on a boss, and the first `FIRST_SHOTS` of a session. */
export const FLIGHT_CAP_S = { any: 0.55, boss: 0.35, first: 0.3 } as const;
export const FIRST_SHOTS = 3;
/** A zinger that hit something carries on this share of the garden's depth and may hit one more. */
export const ZINGER_CARRY = 0.15;
/** The bomb never rises nearer the top of the screen than this. */
export const TOP_KEEP_PX = 24;

/** How big the bomb is drawn on the back line, against at the pouch (the design's 1.10 to 0.70). Looks only: what it hits does not change. */
export const FAR_SCALE = 0.64;

/** A pull at least this deep reaches a creature flying above the back line on its line. */
export const SKY_FROM = 0.75;

/** The lawn on the screen, as shares of its height: its near edge, the foot of the fence and the height on the fence a full pull strikes (the back line), for the painted Garden and the 3D stage, tall and wide. Sideways the near edge is drawn no lower than the launcher's top, which stands over anything behind it (the shadow and ring of a short pull were hidden). */
export const LAWN = {
  painted: {
    tall: { near: 0.69, foot: 0.612, strike: 0.35 },
    wide: { near: 0.8, foot: 0.72, strike: 0.25 },
  },
  stage: {
    tall: { near: 0.68, foot: 0.45, strike: 0.3 },
    wide: { near: 0.72, foot: 0.54, strike: 0.25 },
  },
} as const;

/** The bomb's shadow on the lawn: half its width (in bomb radii) and its darkness, leaving and landing. */
export const LAWN_SHADOW = {
  high: { radii: 1.5, alpha: 0.2 },
  down: { radii: 1.25, alpha: 0.55 },
  flat: 0.35,
} as const;

/** The puddle ring on the lawn where the shadow will meet the bomb. */
export const LAWN_RING = {
  /** Its half width at the play line (never smaller than the splash's), its baked size, squash, line and wash. */
  minPx: 72,
  bakePx: 80,
  flat: 0.35,
  linePx: 9,
  wash: 0.45,
  alpha: 1,
  /** Above the painting and the 3D stage's own things, under every creature and bomb. */
  depth: 6,
} as const;

/** Beads of the previewed arc run along this many straight pieces. */
export const ARC_PIECES = 14;

/** The launchers whose bombs fly plainly from the muzzle to a landing: they take the arcs. The rest keep their own flight and only stop at the back line. */
export const PLAIN_ENGINES: readonly LauncherId[] = [
  'bomb',
  'lobber',
  'triple',
  'bouncer',
  'piercer',
  'puddle',
  'rapid',
  'wide',
  'volley',
  'cluster',
];
/** Those that burst where they first touch: a zinger of theirs carries nothing on. */
export const NO_CARRY: readonly LauncherId[] = ['volley', 'cluster', 'bouncer'];

/** The playtest line counts the first this many ms of play. */
export const LOG_WINDOW_MS = 15000;
