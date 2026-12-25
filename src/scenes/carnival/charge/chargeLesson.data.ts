/**
 * Teaching the charged blast without a word (the owner: "How do we train players to know to do it?"):
 * a tight PACK of slow creatures that a plain throw only dents, a painted hand that loops the gesture
 * on the sling if the player does not try it, a set piece for the first full blast ever, and a faint
 * ring round the launcher whenever a pull is held. Every number is here; `CHARGE_TEACH_ON = false`
 * switches all of it off (the 0.4 s hand of `ChargeTeach` stays, as before).
 */

/** The kill switch. */
export const CHARGE_TEACH_ON = true;

/** Where the lesson may happen: the first two worlds of the journey. */
export const LESSON_PLACES: readonly string[] = ['garden', 'kitchen'];

/** The control schemes a charge can be made with (a pull held still): the finger's sling, the mouse's drag-back. */
export const CHARGE_SCHEMES: readonly string[] = ['sling', 'point'];

/** When a pack comes. */
export const PACK_WHEN = {
  /** A first-ever player's Garden: this wave of the first lap (wave 1 is the first ten seconds' own). */
  gardenWave: 2,
  /** The Kitchen, for a player who has never fired a full blast: its first wave. */
  kitchenWave: 1,
  /** A wave's run must be at most this old for its throws to be swapped for a pack, ms. */
  lateMs: 4000,
  /** Re-teach: no full blast this long after the Kitchen began, so the next wave is a pack again, ms. */
  reteachMs: 40000,
  /** After this many full blasts ever, no pack and no demo is ever shown again. */
  learnedAfter: 2,
  /** At most this many packs in one world's visit. */
  maxPerPlace: 2,
} as const;

/** The pack itself. */
export const PACK = {
  /** A harmless creature everyone can read (`targets.data.ts`); it must sway (`lessonPack.ts` holds it by zeroing its sway). */
  defId: 'rubber_duck',
  /** Each takes two hits from a plain throw, so a throw dents and a blast pops. */
  hp: 2,
  /** Columns and rows, upright and sideways (12 either way: a staggered stack over the launcher). */
  portrait: { cols: 3, rows: 4 },
  landscape: { cols: 4, rows: 3 },
  /** Gap between neighbours' centres, in creature sizes. */
  spacing: 0.86,
  /** The stack's centre, as a share of the play area's height from its top. */
  centreShare: 0.64,
  /** It floats down into place from above over this long, ms. */
  arriveMs: 1300,
  /** Then sways gently: px across, px up and down, and the period, ms. */
  swayPx: 34,
  bobPx: 10,
  swayMs: 6200,
  /** Each member also wobbles a little on its own, px. */
  wobblePx: 4,
  /** The wave's clock while a pack is its content, ms (longer than the opening waves' 14 s). */
  waveMs: 26000,
} as const;

/** The looping demo of the gesture. */
export const DEMO = {
  /** It starts when the pack has at least this many left ... */
  minAlive: 6,
  /** ... this long after the pack arrived, and the player has not started a hold, ms. */
  afterMs: 2500,
  /** One loop, ms: reach the pouch, pull back, hold while the ring fills, release, rest. */
  loopMs: 4000,
  reachMs: 350,
  pullMs: 500,
  holdMs: 1900,
  releaseMs: 450,
  /** How far the hand drags the pouch back, px (a phone: a little less). */
  pullPx: 120,
  pullPxPortrait: 104,
  /** The pull is cut short to keep this far above the screen's foot, but never under `minPullPx`. */
  footPx: 26,
  minPullPx: 44,
  /** Sideways the hand is turned this far (rad), pressing down on the pouch from above right. */
  tiltSideways: -2.62,
  /** The hand is drawn this many times the hint hand's usual height. */
  handScale: 1.6,
  /** How many pack members the ghost blast wobbles (never pops). */
  wobbles: 5,
  /** The ghost blast's length as a share of the muzzle's height above the screen's top. */
  blastReach: 1.05,
} as const;

/** The first full blast ever. */
export const FIRST_BLAST = {
  /** Slow motion on the release, ms, at this speed. */
  slowMs: 250,
  slowScale: 0.3,
  /** Extra coins rained (a phone: fewer). */
  coinRain: 40,
  coinRainLow: 14,
  /** The halo comes as the blast's own stamp lands (`BlastFx`), ms after the release, and lasts this long. */
  stampAfterMs: 120,
  haloMs: 1100,
  /** The camera's zoom kick: this much more zoom, out and back over this long, ms. */
  zoomKick: 0.07,
  zoomMs: 420,
} as const;

/** The faint ring round the launcher while a pull is held but the pressure has not begun. */
export const GHOST_RING = {
  alpha: 0.22,
  pulse: 0.12,
  pulseMs: 520,
} as const;
