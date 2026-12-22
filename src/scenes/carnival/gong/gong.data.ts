/** The Gong's numbers and wave families (docs/BREAKTHROUGH_STRATEGY.md, X1 and lane 2). */

/** The Gong's timing and look. */
export const GONG = {
  /** A struck gong is quiet to the world for this long (it still rings). */
  cooldownMs: 8000,
  /** The rare creature: one use in this many... */
  rareOneIn: 6,
  /** ...and never before this many uses (this one counted). */
  rareAfterUses: 3,
  /** A creature blunders into it at this much live play, if the player has not found it. */
  introAtMs: 30000,
  /** How long after the blunder the bell is rung by the creature. */
  introBumpMs: 450,
  /** A family seen on screen within this long is not picked again if another exists. */
  memoryMs: 60000,
  /** Targets thrown in at once when the director jumps family. */
  jumpBurst: 3,
  /** Hit radius, px. */
  radius: 58,
  /** While the aim is within this many radii of the Gong, bolts ignore every other target. */
  aimGrow: 1.5,
  /** Distance from the top-right corner of the view, px. */
  marginX: 96,
  marginY: 150,
  /** Whisked-off targets leave sideways (the way the boss clears the wall) at this speed, px/s. */
  whiskSpeed: 1100,
  /** The shiver while cooling: peak tilt (radians), cycles per second. */
  shiverTilt: 0.14,
  shiverHz: 5,
  /** A fresh strike swings this far, decaying over `swingMs`. */
  strikeTilt: 0.35,
  swingMs: 900,
  /** Weather flip overlay: alpha and fade, ms. */
  weatherAlpha: 0.32,
  weatherFadeMs: 700,
  /** Colours of the two weathers, flipped by each strike. */
  weatherTints: [0x4db3e5, 0xff8a3d] as readonly number[],
} as const;

/** The use numbers that are reported (first, third and tenth). */
export const GONG_REPORT_USES: readonly number[] = [1, 3, 10];

/** The rare creature's def id (a treat that waits in no wave). */
export const RARE_CREATURE_ID = 'golden_trophy';

/** Families of target defs the Gong can switch the wall to, by the way they move. */
export const GONG_FAMILIES: Readonly<Record<string, readonly string[]>> = {
  sweepers: ['cupcake', 'seagull', 'pigeon', 'piggy_bank'],
  floaters: ['balloons', 'rubber_duck', 'candyfloss', 'tea_towel'],
  bouncers: ['flamingo', 'bananas', 'gnome', 'parrot'],
  dashers: ['squirrel', 'dodgem', 'monkey', 'crab'],
  snatchers: ['cat', 'trophy', 'crown', 'treasure_chest'],
};

/** Family ids, in a fixed order. */
export const FAMILY_IDS: readonly string[] = Object.keys(GONG_FAMILIES);
