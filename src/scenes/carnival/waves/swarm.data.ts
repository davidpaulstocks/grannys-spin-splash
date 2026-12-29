/**
 * SWARM (docs/UPLIFT_2026-12-25.md, package 1): the first release is the best one. The first three
 * worlds open on a wall that is already full and keep it full: creatures arrive in tight bunches of
 * five that one splash sets off, so a first pop can ripple through five to seven of them. Every
 * number lives here; the rules are in `openingSwarm.ts`. `SWARM_ON = false` gives yesterday's data.
 */

/** The kill switch: false is the plain game (3 opening creatures, reach 56, the old caps, 9 alive in wave 1). */
export const SWARM_ON = true;

export const SWARM = {
  /** How many of the journey's first worlds (Garden, Kitchen, Workshop) get the swarm. */
  worlds: 3,
  /** Creatures in one bunch (one formation: a crowd that moves as one). */
  bunch: 5,
  /** The gap between neighbours in a bunch, in creature sizes (the crowd is tight: inside the chain's reach). */
  spacing: 0.9,
  /** Thrown at once as the first wave begins: three bunches sideways, two upright. */
  open: { landscape: 15, portrait: 10 },
  /** The same on a slow phone (light mode): about two thirds of the extra creatures over the old three. */
  openLight: { landscape: 10, portrait: 8 },
  /** What the first, second and third wave of a world throw in all (a bunch after the opening ones refills the wall). */
  waves: { landscape: [20, 20, 25], portrait: [15, 15, 20] },
  /** A slow phone's waves are this share of the full ones. */
  lightScale: 0.7,
  /** The wall is topped up the moment fewer than this many are alive and more are due. */
  minAlive: { landscape: 6, portrait: 5 },
  /** The director's ceiling in the run's first wave (it was 9; the wall must hold the opening bunches). */
  maxAliveFirst: 16,
  /** Chain Splash with the swarm: a burst creature's own splash reaches this many px beyond its body (was 56), and one more link. */
  reachPx: 70,
  capBonus: 1,
} as const;

/**
 * GARDEN BALANCE 2026-12-29 (docs/GARDEN_BALANCE_2026-12-29.md): the Garden is a five-wave place (it was three) so a
 * casual player's whole first world lasts about three minutes. The kill switch: false is the old Garden everywhere
 * (waves, boss hit points, bombs, knock-out rule).
 */
export const GARDEN_BALANCE_ON = true;

/** What the Garden's waves throw in all, by wave slot (3 is the golden parade). Old: [20, 20, 25] sideways, [15, 15, 20] upright.
 * Raised the same day (docs/GARDEN_QA_2026-12-29.md): driven for real, with chains and rainbows, 50/60/75/85 and
 * 40/45/55/65 were over in half the time the model said (the villain at 53 to 81 s for a casual bot).
 */
export const GARDEN_WAVES = {
  landscape: [80, 110, 0, 135, 150],
  portrait: [65, 90, 0, 110, 125],
} as const;
