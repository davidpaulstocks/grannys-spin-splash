/**
 * Grounded creatures (docs/GARDEN_GROUNDED_2026-12-29.md). The owner: "the ground-based characters, like a
 * crab, [should be] actually walking on the ground rather than kind of floating in space with a shadow
 * underneath them. The balloon should be floating, the bird should be flying." Every creature is one of
 * four ways of being in the world, and every number of what that means is here.
 */

import { OFFICE_CLASS } from '../worlds/office.classes.data';

/** The kill switch: false and every creature moves and is drawn as it was. `?grounded=0` in a test-link build. */
export const GROUNDED_ON = true;
export const GROUNDED_PARAM = 'grounded';
/** Where it plays (a place joins by its id; it needs the depth stage's lawn there). */
export const GROUNDED_PLACES: readonly string[] = ['garden', 'kitchen', 'toyshop', 'workshop', 'funfair', 'office', 'bowling'];

/**
 * ground: walks, scuttles or hops along the lawn, its feet on the row it stands on.
 * hover: floats on air or string (balloons, ghosts, treats, cloth), bobbing and swaying.
 * fly: wings or a buzz (birds, bees, moths), flapping and banking.
 * mixed: leaps, drops and settles, bounces off the ground, so its shadow is the lawn under it, but its path is left as it was.
 * still: sits where it is put (blockers, singers, giants, villains): nothing is added.
 */
export type MotionClass = 'ground' | 'hover' | 'fly' | 'mixed' | 'still';

/** By target id. Every creature the Garden throws is in this table; a world's other creatures take the default for their way of moving. */
export const CLASS_OF: Readonly<Record<string, MotionClass>> = {
  // Ground: walkers, scuttlers, hoppers.
  dust_bunny: 'ground',
  cat: 'ground',
  bounce_garden: 'ground',
  squirrel: 'ground',
  crab: 'ground',
  peg_crab: 'ground',
  mop: 'ground',
  plug_imp: 'ground',
  penny_pincher: 'ground',
  chatter_teeth: 'ground',
  dodgem: 'ground',
  sock_puppet: 'ground',
  ball_of_wool: 'ground',
  tumble_dryer: 'ground',
  wig: 'ground',
  grumpy_pot: 'ground',
  bandit_teddy: 'ground',
  sponge_knight: 'ground',
  flamingo: 'ground',
  bananas: 'ground',
  // The Garden's gang (`gang/gang.data.ts`).
  gang_pip: 'ground',
  gang_slug: 'ground',
  gang_rat: 'ground',
  gang_snail: 'ground',
  gang_gnome: 'mixed',
  gang_mole: 'mixed',
  gang_crowling: 'fly',
  gang_magpie: 'fly',
  gang_wasp: 'fly',
  gang_sergeant: 'hover',
  // The Kitchen's crew (`worlds/kitchenGang.data.ts`).
  gang_k_pot: 'ground',
  gang_k_chicken: 'mixed',
  gang_k_teeth: 'ground',
  gang_k_tray: 'fly',
  gang_k_plug: 'mixed',
  gang_k_vacuum: 'ground',
  gang_k_pincher: 'ground',
  gang_k_sponge: 'ground',
  gang_k_dryer: 'ground',
  gang_k_mop: 'hover',
  // The Toy Shop's gang (`worlds/toyshop/gang.toy.data.ts`).
  gang_toy_mouse: 'ground',
  gang_toy_teeth: 'ground',
  gang_toy_vac: 'ground',
  gang_toy_ted: 'ground',
  gang_toy_robot: 'ground',
  gang_toy_tower: 'ground',
  gang_toy_top: 'mixed',
  gang_toy_chick: 'mixed',
  gang_toy_kite: 'fly',
  gang_toy_big: 'hover',
  // The Workshop's gang (`worlds/workshop.gang.ts`).
  gang_wk_plug: 'ground',
  gang_wk_mouse: 'ground',
  gang_wk_teeth: 'ground',
  gang_wk_crab: 'mixed',
  gang_wk_vac: 'ground',
  gang_wk_bot: 'fly',
  gang_wk_hornet: 'fly',
  gang_wk_penny: 'ground',
  gang_wk_colander: 'ground',
  gang_wk_dryer: 'hover',
  // The Funfair's gang (`worlds/funfair.gang.ts`).
  gang_ff_chomp: 'ground',
  gang_ff_mouse: 'ground',
  gang_ff_teddy: 'ground',
  gang_ff_pincher: 'ground',
  gang_ff_dodgem: 'ground',
  gang_ff_wig: 'mixed',
  gang_ff_plug: 'mixed',
  gang_ff_hen: 'fly',
  gang_ff_toucan: 'fly',
  gang_ff_pin: 'hover',
  ...OFFICE_CLASS,
  // The Bowling Alley's gang (`worlds/bowling.gang.ts`).
  gang_bw_pin: 'ground',
  gang_bw_ball: 'ground',
  gang_bw_shoe: 'mixed',
  gang_bw_moth: 'fly',
  gang_bw_soda: 'fly',
  gang_bw_hamster: 'ground',
  gang_bw_glove: 'ground',
  gang_bw_rack: 'ground',
  gang_bw_sweeper: 'ground',
  gang_bw_king: 'hover',
  // Fly: wings and buzzing.
  seagull: 'fly',
  pigeon: 'fly',
  parrot: 'fly',
  magpie_bandit: 'fly',
  hairdryer_hornet: 'fly',
  moth_squad: 'fly',
  bumblebee: 'fly',
  // Hover: held up by air or string.
  balloons: 'hover',
  balloon_dog: 'hover',
  candyfloss: 'hover',
  tea_towel: 'hover',
  tea_cosy_ghost: 'hover',
  long_johns: 'hover',
  string_vest: 'hover',
  trophy: 'hover',
  golden_trophy_float: 'hover',
  crown: 'hover',
  cupcake: 'hover',
  treasure_chest: 'hover',
  watering_can: 'hover',
  bigone_garden: 'hover',
  // Mixed: leap off the ground, or drop in and settle on it.
  gnome: 'mixed',
  monkey: 'mixed',
  piggy_bank: 'mixed',
  rubber_chicken: 'mixed',
  golden_trophy: 'mixed',
  tea_tray_saucer: 'mixed',
  rubber_duck: 'mixed',
  mime_pigeon: 'mixed',
  jelly: 'mixed',
  // Still: sit on an instrument, sing, or are the villain's.
  umbrella: 'still',
  dust_sheet: 'still',
  grump: 'still',
  bloomers: 'still',
  piggy_zeppelin: 'still',
};

/** What a creature not in the table is, by how it moves. */
export const CLASS_OF_MOVE: Readonly<Record<string, MotionClass>> = {
  bounce: 'ground',
  dash: 'ground',
  straight: 'hover',
  zigzag: 'fly',
  arc: 'mixed',
  sway: 'mixed',
  drift: 'hover',
  rise: 'hover',
  orbit: 'hover',
  ghost: 'hover',
  hover: 'hover',
  anchor: 'still',
};

/** Ways of moving a ground creature is put on the lawn for: they all come in from the side, so nothing pops into being. */
export const GROUND_MOVES: readonly string[] = ['straight', 'dash', 'zigzag', 'drift', 'bounce'];

export const GROUND = {
  /** The share of a picture's half-height from its middle to its feet (the pictures are cut to the body). */
  feet: 0.97,
  /** The rows (0 the near edge of the lawn, 1 its foot at the fence) a walker stands on, and a hopper (whose arcs need room above). */
  rows: { min: 0.05, max: 0.72, hopMax: 0.26, floorRoom: 0.2 },
  /** The highest row a path may wander to (shares), whatever the path. */
  rowCeil: 0.88,
  /** A dasher's feet leave the ground by this share of its path's own bob. */
  dashLift: 0.5,
  /** Steps: a stride as a share of the size, the most steps a second, the lift of a step (share of size), the squash of a footfall and how long it lasts. */
  stride: 0.6,
  maxHz: 7,
  bob: 0.07,
  footSquash: 0.1,
  footMs: 110,
  /** A landing: the squash, how long it lasts, and the height (px) under which feet count as down. */
  landSquash: 0.24,
  landMs: 170,
  downPx: 5,
  /** A walker is only walking when it goes faster than this (px/s). */
  walkAt: 18,
} as const;

/** Per creature: a scuttler goes in quick small steps and rocks from side to side. */
export const GAIT: Readonly<Record<string, { stride?: number; bob?: number; rock?: number }>> = {
  crab: { stride: 0.32, bob: 0.035, rock: 0.07 },
  peg_crab: { stride: 0.32, bob: 0.035, rock: 0.07 },
  squirrel: { stride: 0.8, bob: 0.09 },
  chatter_teeth: { stride: 0.4, bob: 0.1 },
  mop: { stride: 0.5, bob: 0.04, rock: 0.04 },
  dodgem: { stride: 3, bob: 0.01 },
};

export const FLY = {
  /** Wing beats a second, how much a beat squashes the body, how much it lifts it (share of size). */
  hz: 4.2,
  beat: 0.05,
  lift: 0.035,
  /** A slow bob, hertz and share of size; and the bank into a climb or a dive, radians at a full climb (vertical speed `bankAt` px/s). */
  bobHz: 0.9,
  bob: 0.05,
  bank: 0.16,
  bankAt: 420,
  /** Its shadow lies this many sizes below it. */
  shadowGap: 1.4,
} as const;

export const HOVER = {
  bobHz: 0.55,
  bob: 0.05,
  swayHz: 0.4,
  sway: 0.05,
  shadowGap: 0.9,
  /** The share of the body's own idle rise a floater keeps. */
  rise: 0.6,
} as const;

/** Shadows: width and darkness at the feet, and how far they shrink and fade by the time a body is `far` sizes above its ground. */
export const SHADOW = {
  feet: { wide: 0.85, alpha: 1.15, lower: 0.03 },
  far: 3,
  /** A leaper's or dropper's shadow lies at most this many sizes below it. */
  mixedGap: 2.2,
  shrink: 0.5,
  fade: 0.6,
  /** The lawn's rows a floating thing's shadow keeps to: never on the very fence. */
  keepFromFoot: 0.06,
} as const;

/** The dust a footfall kicks and the blades of grass a landing throws; `max` live at once (fewer on a phone, where there is none). */
export const DUST = {
  max: 18,
  blades: 8,
  depth: 9.5,
  ms: 380,
  puff: { size: 0.22, grow: 2.2, rise: 26, alpha: 0.42, colour: 0xe6dfb4 },
  blade: { size: 0.16, up: 150, side: 70, g: 520, colour: 0x6cc24a },
  /** Only a footfall at this speed (px/s) kicks dust, and every nth. */
  fastAt: 90,
  every: 2,
} as const;

/** Heading and presence: the body turns to the way it goes, glances at the camera, and tumbles when hit (motion only; nothing here moves a hit circle). */
export const HEAD = {
  /** How far a body turns to its travel at full speed, radians (a profile is 1.57), at least, and the most. */
  least: 0.75,
  most: 1.3,
  /** A scuttler goes sideways facing the camera: it only turns this far. */
  sideways: 0.28,
  /** The quickest it comes round, radians a second: a reversal sweeps through facing the camera, never a snap. */
  rate: 6.5,
  /** Glances at the camera: for this long after it appears, within this far (px) of the aim, and while a hit is fresher than this (0 to 1). */
  spawnS: 0.7,
  noticePx: 190,
  hitFresh: 0.12,
  /** Walking: the legs' swing, a counter-sway of the head and tail (radians) and a nod at each footfall. */
  legs: 1.1,
  sway: 0.07,
  nod: 0.05,
  /** Banking into a turn: roll per radian still to turn, and the most. A flier banks hard, a walker leans. */
  bankFly: 0.9,
  bankGround: 0.25,
  bankMax: 0.5,
  /** Flap: the swing's strength, and the nose up or down (radians at a full climb or dive). */
  flap: 1.3,
  climb: 0.4,
  /** A leaper's nose follows the leap: radians at a full rise or fall (vertical speed `climbAt` px/s), and the stretch in the air. */
  hopNose: 0.32,
  climbAt: 420,
  stretch: 0.14,
  /** A floater turns slowly: radians and hertz. */
  spin: 0.45,
  spinHz: 0.13,
  /** Looking round before it ducks behind cover: radians. */
  peek: 0.55,
  peekHz: 1.7,
  /** Hit and flung: head over heels, round and rolling, radians a second; a surprised pop (share of size). */
  tumble: { yaw: 5.5, pitch: 6.5, roll: 4.2 },
  pop: 0.06,
} as const;

/** These go sideways: they face the camera and scuttle. */
export const SIDEWAYS: readonly string[] = ['crab', 'peg_crab'];
