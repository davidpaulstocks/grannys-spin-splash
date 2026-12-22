/** Every number of the rail spinners (`?verb=carnival`): when they come, how they spin, pay and move, and where the rails run. */

/** Live play, ms, before the rails slide in (the first 15 s belong to the baddies). */
export const RAILS_FROM_MS = 12000;
/** The slide in and the retreat take this long, ms. */
export const SLIDE_MS = 700;
/** A rail spinner is hittable once it is this far in (0 to 1). */
export const HITTABLE_FROM = 0.6;
/** Never more than this many at once. */
export const RAIL_MAX = 4;

/** Disc radius and hit radius (a share of it), px. */
export const RAIL_R = 62;
export const HIT_RADIUS_SCALE = 1.2;
/** The painted instrument is this many radii wide. */
export const ICON_SPAN = 1.8;

/** Spin runs 0 to 100 like the old spinners: a hit adds `HIT_SPIN`, and a full one empties in about 3 s. */
export const HIT_SPIN = 36;
export const SPIN_DECAY_PER_S = 34;
/** Blade turn, radians a second for each point of spin. */
export const BLADE_TURN = 0.1;
/** The instrument hops this much (a share of its size) on a hit, and the wobble lasts this long, ms. */
export const WOBBLE_MS = 420;
export const WOBBLE_SCALE = 0.2;

/** One lump of gold per hit: base times the factor of the speed reached (slow 1, medium 2, full 4). */
export const PAY_BASE = 6;
export const PAY_FACTOR = { slow: 1, medium: 2, full: 4 } as const;

/** Reaching full speed throws coins and sparkles, and speeds the slide along the rail for a while. */
export const FULL_COINS = 5;
export const FULL_SPARKS = 8;
export const FULL_BOOST_MS = 1600;
export const FULL_BOOST_MUL = 1.8;
/** While full, a ring pulses this often, ms. */
export const FULL_RING_MS = 700;

/** Seconds for a straight rail's one end-to-end pass, and for an oval's whole lap. */
export const LINE_PASS_S = 5.5;
export const OVAL_LAP_S = 9;

/** How many rails by place on the journey: `[first place index, count]`, the last row at or below the index wins. */
export const COUNT_BY_PLACE: readonly (readonly [number, number])[] = [
  [0, 2],
  [8, 3],
  [16, 4],
];

/** Keep-clear zones: the muzzle's circle and the Gong's room, px. */
export const MUZZLE_ZONE_R = 200;
export const GONG_ZONE_R = 150;
export const CAGE_ZONE_PAD = 50;
/** Rails stay this far inside the playfield, px, so a disc is never cut off. */
export const EDGE_INSET = RAIL_R + 24;

/** The instruments used when a place's band has too few painted ones. */
export const FALLBACK_ICONS = ['piano', 'tambourine', 'trumpet', 'drum_kit'] as const;

/** Track look, px. */
export const TRACK = {
  /** The pulley at each end and its centre dot. */
  pulleyR: 10,
  /** Outer and inner stroke of the rail. */
  outer: 8,
  inner: 3.5,
  /** Bunting: a flag every `gap` px, hanging `drop` px, `flag` wide. */
  gap: 58,
  drop: 16,
  flag: 18,
  shadowAlpha: 0.22,
  /** An oval's pulleys and flags sit on its edge. */
  ovalFlags: 14,
} as const;

/** Where rails run, as shares (0 to 1) of the playfield. `line` runs a to b; `oval` is a centre and half-sizes. */
export type RailDef =
  | {
      readonly kind: 'line';
      readonly a: readonly [number, number];
      readonly b: readonly [number, number];
    }
  | {
      readonly kind: 'oval';
      readonly c: readonly [number, number];
      readonly r: readonly [number, number];
    };

const line = (ax: number, ay: number, bx: number, by: number): RailDef => ({
  kind: 'line',
  a: [ax, ay],
  b: [bx, by],
});
const oval = (cx: number, cy: number, rx: number, ry: number): RailDef => ({
  kind: 'oval',
  c: [cx, cy],
  r: [rx, ry],
});

/**
 * Layouts, four rails each, in the order they are taken: left, right, left low, right low. The cage
 * owns the top left, the Gong the top right and the blaster the bottom middle, so rails run at
 * mid-height in the side strips (y about 52 to 62% of the screen; the cage and Gong corners keep the upper strips).
 */
export const RAIL_LAYOUTS: readonly (readonly RailDef[])[] = [
  [
    line(0.04, 0.68, 0.3, 0.68),
    line(0.7, 0.7, 0.96, 0.7),
    line(0.04, 0.9, 0.3, 0.9),
    line(0.7, 0.9, 0.96, 0.9),
  ],
  [
    line(0.03, 0.9, 0.28, 0.68),
    line(0.97, 0.9, 0.72, 0.68),
    oval(0.14, 0.85, 0.07, 0.05),
    oval(0.86, 0.85, 0.07, 0.05),
  ],
  [
    oval(0.13, 0.78, 0.07, 0.1),
    line(0.72, 0.7, 0.96, 0.7),
    line(0.04, 0.92, 0.3, 0.92),
    line(0.7, 0.92, 0.96, 0.92),
  ],
  [
    line(0.04, 0.7, 0.3, 0.7),
    line(0.96, 0.92, 0.7, 0.7),
    line(0.04, 0.92, 0.28, 0.76),
    oval(0.88, 0.8, 0.05, 0.08),
  ],
  [
    line(0.06, 0.68, 0.06, 0.95),
    line(0.94, 0.7, 0.94, 0.95),
    line(0.12, 0.9, 0.3, 0.9),
    line(0.7, 0.7, 0.88, 0.7),
  ],
  [
    oval(0.12, 0.8, 0.08, 0.1),
    oval(0.88, 0.8, 0.08, 0.1),
    line(0.04, 0.68, 0.28, 0.68),
    line(0.72, 0.7, 0.96, 0.7),
  ],
];

/**
 * Upright rails run in the shooting field, 38 to 60% of the screen's height (the Garden's lawn is below
 * that, the blaster below it). Shares are of the playfield, which spans about 6 to 94% of the screen.
 */
const TALL_SETS: readonly (readonly RailDef[])[] = [
  [line(0.06, 0.38, 0.62, 0.38), line(0.38, 0.52, 0.94, 0.52), line(0.06, 0.62, 0.5, 0.62)],
  [line(0.06, 0.4, 0.6, 0.38), line(0.94, 0.55, 0.4, 0.61), oval(0.28, 0.5, 0.2, 0.05)],
  [oval(0.3, 0.4, 0.22, 0.045), line(0.4, 0.58, 0.94, 0.58), line(0.06, 0.62, 0.45, 0.62)],
  [line(0.06, 0.37, 0.55, 0.37), oval(0.64, 0.54, 0.3, 0.04), line(0.06, 0.6, 0.4, 0.6)],
  [line(0.06, 0.4, 0.6, 0.38), line(0.94, 0.6, 0.45, 0.52), line(0.06, 0.62, 0.4, 0.56)],
  [oval(0.28, 0.4, 0.22, 0.04), line(0.1, 0.58, 0.9, 0.58), oval(0.7, 0.48, 0.22, 0.04)],
];
export const RAIL_LAYOUTS_TALL: readonly (readonly RailDef[])[] = TALL_SETS;

/** A place's layout (an index into `RAIL_LAYOUTS`) where the row says so; other places go round by their place on the journey. */
export const LAYOUT_BY_PLACE: Readonly<Record<string, number>> = {
  garden: 0,
  kitchen: 1,
  workshop: 2,
  toyshop: 3,
  funfair: 4,
  disco: 5,
};
