/**
 * The shapes of the thrown water bomb's look (2026-12-22, the owner: the projectiles "look quite
 * clumsy and basic, like big balls of blue or pink... really cheap"). A blaster's bomb is now a
 * designed thing: a silhouette from its launcher, a skin from its rarity, colours tuned from its own.
 */

/** The silhouette a launcher family throws (launchers/launcher.data.ts has the eight families). */
export type ShapeId =
  | 'balloon' // bomb: the classic water balloon
  | 'heavy' // lobber: a fat, sagging balloon
  | 'slim' // triple: a slim teardrop, three abreast
  | 'ball' // bouncer: a round rubber ball of water
  | 'dart' // piercer: a slim water spear with fins
  | 'sack' // puddle: a gloopy sack with drips
  | 'pearl' // rapid: a small bead with a tail
  | 'ringed'; // wide: a balloon wearing a ring of water

/** The glass a skin is made of. */
export type GlassId = 'clear' | 'aurora' | 'macaron';

/** What glows inside a skin that has a core. */
export type CoreId = 'flame' | 'ice' | 'bolt' | 'star' | 'swirl';

export type SkinId =
  | 'clear'
  | 'flecked'
  | 'sparkle'
  | 'core'
  | 'aurora'
  | 'gilded'
  | 'galaxy'
  | 'titan'
  | 'macaron';

/** A skin: its glass and the layers set inside it. */
export interface Skin {
  readonly id: SkinId;
  readonly glass: GlassId;
  /** Gold leaf floating in the water. */
  readonly flecks: boolean;
  /** Twinkles inside. */
  readonly sparkles: boolean;
  /** A glowing core (flame, ice, lightning, star or a swirl, by the blaster's theme). */
  readonly core: boolean;
  /** A gold ribbon on the knot. */
  readonly gilt: boolean;
}

/** The colours one bomb is painted in, all tuned from the blaster's own. */
export interface Palette {
  /** The body's colour: also what its splash is tinted. */
  readonly body: number;
  /** The glass's thick edge and the shaded side: darker and a little cooler. */
  readonly deep: number;
  /** The clear middle and the light gathered on the far side: lighter and a little warmer. */
  readonly light: number;
  /** The highlights: nearly white, with a breath of the body's hue. */
  readonly glint: number;
  /** Trims: the gilt, the core's glow, the second colour of an aurora. */
  readonly accent: number;
  readonly ink: number;
}

/** How a shape flies: its lob, its jelly wobble, its wake. */
export interface FlightTraits {
  /** The lob's height as a share of the flight's length, and its cap, px. */
  readonly arcShare: number;
  readonly arcMaxPx: number;
  /** The same for a hop after a bounce. */
  readonly hopShare: number;
  readonly hopMaxPx: number;
  /** Stretch along the flight as it leaves the pouch, and once it has settled. */
  readonly launchStretch: number;
  readonly cruiseStretch: number;
  /** The jelly wobble after launch: how far, how fast (rad per ms) and how soon it dies (ms). */
  readonly wobble: number;
  readonly wobbleRate: number;
  readonly wobbleFadeMs: number;
  /** Rocking about its line of flight: how far (rad) and how fast (rad per ms). */
  readonly rock: number;
  readonly rockRate: number;
  /** The wake behind it: which picture, how long (seconds of flight) and how wide against the body. */
  readonly wake: WakeId;
  readonly wakeS: number;
  readonly wakeWidth: number;
  /** A drop is shed every this many px of flight (0: none). */
  readonly dropGapPx: number;
  /** How dark its shadow is against the plain one. */
  readonly shadow: number;
}

export type WakeId = 'ribbon' | 'spiral' | 'beads' | 'none';

/** Everything about one blaster's bomb. */
export interface LookSpec {
  readonly gunId: string;
  readonly shape: ShapeId;
  readonly skin: Skin;
  readonly core: CoreId;
  readonly palette: Palette;
}

/** What `lookFor` needs to know of a blaster. */
export interface BlasterLookFacts {
  readonly id: string;
  /** 0 (common) to 8 (ultimate). */
  readonly rarityRank: number;
  readonly particleColour: number;
  readonly accentColour: number;
}
