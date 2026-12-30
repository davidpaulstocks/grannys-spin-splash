/**
 * The Garden's cast, second pass (owner: "strange that you have some of the old characters plus some of the new ones"):
 * every spawn path in a gang place throws the gang, its loot, the boss or the caged friend, and each gang member is
 * dressed so it reads against the trees. Every number and name of that pass is here.
 */

/** The kill switch: false and the Garden is exactly as the first gang pass left it. `?cast2=0` does the same in a test-link build. */
export const CAST2_ON = true;
export const CAST2_PARAM = 'cast2';

/** Ids a gang place may ever put on the field besides the gang itself (faceless loot, the golden parade's balloons, the Garden's set pieces). */
export const FIELD_OK: readonly string[] = [
  'trophy',
  'crown',
  'golden_trophy',
  'bm_balloon',
  'bm_pinata',
  'balloons',
  'sp_garden_star',
  'sp_garden_costar',
  'sp_garden_critter',
];

/** Set-piece ids that are a gang member's picture, so they wear that member's marks (a swinging gnome is a Grim Gnome). */
export const MARK_ALIAS: Readonly<Record<string, string>> = {
  sp_garden_star: 'gang_gnome',
  sp_garden_costar: 'gang_crowling',
};

/** What a stray id becomes: by kind first, then by how it moves (flyers are Crowlings, hoverers Moles, the rest Pips). */
export const SUBSTITUTE = {
  treat: 'trophy',
  thief: 'gang_magpie',
  heavy: 'gang_gnome',
  fly: 'gang_crowling',
  hover: 'gang_mole',
  ground: 'gang_pip',
} as const;
export const FLY_MOVES: readonly string[] = ['arc', 'zigzag', 'rise', 'drift', 'ghost', 'orbit'];
export const HOVER_MOVES: readonly string[] = ['sway', 'hover', 'anchor'];

/** The pictures (visitor ids, all gang art or loot) the Garden's hidden critters are. */
export const HIDDEN_CRITTERS: readonly string[] = ['pumpkin', 'mole', 'raccoon', 'gnome', 'trophy'];

/** Readability recipe (`CastGlow.ts`, `castLift.ts`): a soft warm glow behind each gang member and a lighter body value, so a dark body parts from a trunk without turning cute. */
export const GLOW_KEY = 'cast2_glow';
export const RIM = {
  /** The glow's size as a share of the body, its colour and strength. */
  glowScale: 1.5,
  glowColour: 0xffe6b0,
  glowAlpha: 0.42,
  /** A hit member's glow flares to this share more for a moment (it reads as soaked, not hurt). */
  /** Half size of the baked glow (logical px) and how many soft steps it is built from. */
  bakeR: 64,
  bakeSteps: 14,
} as const;
/** The glow pool: how many members are dressed at once, and on a handheld (`LOW_POWER`), which must not get heavier. */
export const GLOW_MAX = 24;
export const GLOW_MAX_LOW = 6;
/** Depth of the glow in the Phaser scene, under the body it belongs to (the offset from the body's own depth). */
export const GLOW_BELOW = 0.1;

/**
 * How much lighter each member's body is drawn (a multiplier on its colour; 1: as painted). Set from
 * `tools/cast2/contrast.py` (the darker a body against the lawn, the more lift).
 */
export const LIFT: Readonly<Record<string, number>> = {
  gang_crowling: 1.3,
  gang_magpie: 1.25,
  gang_wasp: 1.2,
  gang_sergeant: 1.15,
  gang_snail: 1.15,
  gang_gnome: 1.1,
  gang_mole: 1.15,
  gang_slug: 1.15,
};

/** A struck gang member (one with more than one hit, after its first): angry, then soggy and dizzy, never happy. The brow droops and flattens; a blue spiral turns over its head. */
export const SOGGY = {
  /** How flat the brow is drawn once struck (share of its height) and how far it drops (share of the body). */
  browSquash: 0.55,
  /** The spiral: key, half size of the bake (logical px), turns, its size as a share of the body, height over the body's middle (share), turn speed (rad/s) and strength. */
  spiralKey: 'cast2_dizzy',
  bakeR: 40,
  turns: 2.6,
  size: 0.42,
  rise: 0.62,
  spin: 5.5,
  alpha: 0.95,
  colour: 0x4db3e5,
  rim: 0xf5f2e8,
} as const;
export const SPIRAL_MAX = 8;
