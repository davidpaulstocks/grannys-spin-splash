/**
 * Rapid fire in the Garden (docs/GARDEN_RAPIDFIRE_2026-12-29.md). The owner: "it feels difficult to have
 * some of the characters required to be hit 4 times... the gnome who swings across the screen often
 * vanishes before you get the chance to hit him 3 times... we need to let players fire in quick
 * succession". Every number of it is here; the rules are in `rapidRules.ts`.
 */

/** The kill switch: false and the Garden throws one bomb at a time with the old reload. `?rapid=0` in a test-link build. */
export const RAPID_ON = true;
export const RAPID_PARAM = 'rapid';
/** Where it plays. */
export const RAPID_PLACES: readonly string[] = ['garden'];

/** How fast and how many throws. */
export const RAPID_FIRE = {
  /** The least time between two throws, ms (it was 450 and the bomb in the air had to be down first). */
  cooldownMs: 180,
  cooldownPhoneMs: 220,
  /** A press this close to ready is kept and thrown the moment it is (it was 160), ms. */
  bufferMs: 240,
  /** Bombs in the air at once (a phone's pool and draw cost are lower). */
  airCap: 4,
  airCapPhone: 3,
  /** The held button's and the automatic beat's gap, ms (they were 300 and 400). */
  holdGapMs: 190,
  autoGapMs: 240,
  /** While a boss is out (his fight is paced for one throw at a time: spamming lobs must not end it in seconds). */
  bossCooldownMs: 420,
  bossAirCap: 2,
} as const;

/** What a splash is worth. */
export const RAPID_HIT = {
  /** The most splashes (shield included) a creature takes (it was 4). */
  max: 3,
  /** A quick lob counts a whole splash on a heavy creature (it counted half: four-hit creatures took up to six taps). */
  lobCountsFull: true,
  /** Hit circle after a splash, against its own, for this long: bombs thrown together still land after the first one's knock, ms. */
  graceMs: 260,
  graceRadius: 1.35,
} as const;

/** Creatures that take fewer splashes than their row says (hit points and shield; their gold stays as it was). */
export const RAPID_DEFS: Readonly<
  Record<string, { readonly hp: number; readonly shield: number }>
> = {
  sponge_knight: { hp: 2, shield: 1 },
  gnome: { hp: 1, shield: 1 },
  sp_garden_star: { hp: 2, shield: 0 },
  sp_garden_costar: { hp: 2, shield: 0 },
};

/** The swinging gnome: slower, longer, a pause at each end of the swing, and a second go if he is hurt. */
export const RAPID_SWING = {
  warn: 0.6,
  lower: 0.7,
  period: 2.9,
  swings: 4,
  raise: 0.6,
  theta: 1.05,
  /** 0 is the old even swing; 0.5 slows to half speed at each end of it (below 1). */
  dwell: 0.5,
  /** A hurt one that reaches the end of its swings swings this many more times, once. */
  againSwings: 2,
} as const;

/** Hit circles of the set pieces, against their own. */
export const RAPID_RADIUS: Readonly<Record<string, number>> = { swing: 1.4, loom: 1.2, dart: 1.2 };

/** A creature that leaves hurt pays this share of its gold for each splash it took, at most `partialMax` of it. */
export const RAPID_PARTIAL = { perHit: 0.2, max: 0.5 } as const;
