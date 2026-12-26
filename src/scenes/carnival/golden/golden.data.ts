/**
 * Golden creatures (the owner: "I think they're going to really help with kids this age"): now and then
 * a rare, fast golden version of one of the place's creatures swoops across; popping it starts GOLDEN
 * FRENZY, when every throw is a small golden blast. Every number is here; `GOLDEN_ON = false` switches
 * the whole of it off (no golden creature, no frenzy, throws exactly as before).
 */

/** The kill switch. */
export const GOLDEN_ON = true;

/** Painted golden twins for the commonest creatures (`goldenPictures.ts`); false keeps the baked gold tint for all. */
export const GOLDEN_PAINTED_ON = true;

/** The painted twins are fetched this long after the scene opens (the first golden creature is due at 22 s), ms. */
export const GOLDEN_PAINTED_FETCH_MS = 6_000;

/** When one comes. */
export const GOLDEN_SCHEDULE = {
  /** The first one waits at least this long of open play after the scene starts, ms. */
  firstMs: 22_000,
  /** After one (popped or escaped), the next waits between these, ms of open play. */
  gapMinMs: 25_000,
  gapMaxMs: 35_000,
  /** When it is due but the moment is blocked, it is asked again this often, ms. */
  retryMs: 400,
  /** A frenzy, once over, holds the next golden creature back at least this long, ms. */
  afterFrenzyMs: 8_000,
} as const;

/** The swooper itself. */
export const GOLDEN_LOOK = {
  /** How long it takes to cross, ms. */
  crossMs: 4_000,
  /** Drawn this much bigger than the creature it copies. */
  sizeMul: 1.2,
  /** Its on-screen height, px (the copy's own scale is ignored: every golden one reads the same size). */
  heightPx: 118,
  /** Its hit circle, share of its height (generous: it is fast and the players are small). */
  hitShare: 0.62,
  /** The path's top and bottom, as shares of the play area's height (above the launcher's band). */
  topShare: 0.2,
  bottomShare: 0.78,
  /** How far its curve bows from the straight line, share of the play area's height. */
  bow: 0.32,
  /** A small bob across the curve, px, and its waves across the crossing. */
  bobPx: 14,
  bobWaves: 3,
  /** The depth it flies at (in front of the creatures, 10; behind words). */
  depth: 12.5,
  /** Sparkles in its trail (light mode, fewer). */
  trail: [14, 6] as readonly [number, number],
  /** A sparkle is dropped every this many ms. */
  trailEveryMs: 55,
  /** A glint crosses it every this many ms. */
  glintEveryMs: 900,
  /** A tinkle every this many ms while it flies. */
  tinkleEveryMs: 650,
  /** Baked pictures are no bigger than this many px tall. */
  bakeMaxPx: 220,
} as const;

/** GOLDEN FRENZY. */
export const FRENZY = {
  /** How long it lasts, ms. */
  ms: 6_000,
  /** The share of a full charge each throw's blast carries (0.3: three streaks, a splash 3 bomb radii wide). */
  blastShare: 0.3,
  /** At most this many things one throw's blast may pop (each throw's blast adds one link to the chain, only while its pops are still paid). */
  popsPerThrow: 3,
  /** Each blast pop pays this share of a normal pop ... */
  popPayScale: 0.45,
  /** ... for the first `paidPops` blast pops of a frenzy; after them each pays `tailPayScale`. */
  paidPops: 9,
  tailPayScale: 0.03,
  /** The last this many ms the glow fades gently. */
  fadeMs: 900,
  /** Beads in the ring round the launcher that drain away as the time runs out (light mode, fewer). */
  beads: [24, 14] as readonly [number, number],
  /** Sparkles in Granny's aura (light mode, fewer). */
  aura: [16, 6] as readonly [number, number],
  /** Gold tint of the blasts. */
  tint: 0xffc93c,
} as const;

/** What popping it pays (in bullseye kills of the creature it copies) and what an escape leaves (in clean kills of it). */
export const GOLDEN_PAY = {
  /** Popping it. */
  pop: 3,
  /** An escape drops a trail of coins worth this much (a gift: escaping costs nothing). */
  escape: 1,
  /** Pieces in the escape's trail. */
  escapeDrops: 4,
} as const;

/**
 * The model the frenzy's pay is held to (`goldenRules.frenzyAdvantage`): normal chain play over the same
 * six seconds, from `charge.data.ts`'s `PLAY_MODEL`, against a child mashing throws as fast as the reload
 * allows with every blast hitting its full `popsPerThrow`. Assumptions, not measurements.
 */
export const FRENZY_MODEL = {
  /** Throws a second at most (the reload holds a throw to about a third of a second). */
  throwsPerS: 3,
  /** Pops a second the plain bombs still make during a frenzy (the blast clears their way first). */
  bombPopsPerS: 0.3,
  /** The most the frenzy may pay against normal play. */
  maxAdvantage: 1.3,
} as const;
