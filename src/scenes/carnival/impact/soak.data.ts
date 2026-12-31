/** Every number of a splash that does not finish its target (the soak), and of the send-off when one does. */

import { BIG_SLAM, BIG_SLAM_ON } from '../bigslam/bigSlam.data';
import { HIT_CAP } from '../hitcap/hitCap.data';
import { TRICKLE_POOL } from '../hitcap/hitCapRules';

export const SOAK = {
  /** The most splashes anything but a boss ever needs (shield included): the hit cap's (`hitcap/hitCap.data.ts`), giants too. */
  maxSplashes: HIT_CAP.max,
  maxSplashesGiant: BIG_SLAM_ON ? BIG_SLAM.giantMax : HIT_CAP.max,
  /** The recoil's force grows to this multiple by the last splash before the send-off. */
  boostMax: 1.5,
  /** The share of a target's gold handed out across the splashes that do not finish it (the hit cap's `TRICKLE_POOL`). */
  hitPool: TRICKLE_POOL,
  /** A fully soaked picture is tinted this (multiplied over it: darker and bluer), and sags by this share of its height. */
  wetTint: 0x96c4f0,
  droop: 0.1,
  /** Seconds between drips: barely wet, then soaked through; and while it flies off. */
  dripSlowS: 0.42,
  dripFastS: 0.07,
  dripFlyS: 0.03,
  /** Extra droplets a splash throws, barely wet and soaked through. */
  dropsMin: 3,
  dropsMax: 9,
} as const;

/** The row of drops over the target just splashed (its health cue): how many, how long it shows, where it sits. */
export const PIPS = {
  min: 2,
  max: 4,
  /** Rows shown at once (one a creature being splashed; the oldest gives way). Each stays until its creature leaves. */
  rowsMax: 8,
  /** Drawn this much bigger than the baked drop, so the row reads at a glance on a phone. */
  scale: 0.85,
  /** A shield's clang flashes the shell this long, and its last one shatters it over this long, ms. */
  flashMs: 260,
  breakMs: 420,
  /** The shell's radius as a share of the creature's size. */
  shellShare: 0.62,
  /** The row goes under the body instead when over it would come nearer the top edge (and the HUD) than this, px. */
  topClearPx: 150,
  /** Upright the HUD has a second row: this much more. */
  uprightClearPx: 60,
  gapPx: 26,
  /** Off the body's centre by this share of its size, plus px. */
  dropShare: 0.5,
  dropPx: 18,
  /** The drop just filled swells by this and settles in `popMs`. */
  pop: 0.7,
  popMs: 180,
  /** A row that has filled stays this long (gold) while its owner flies off. */
  fullMs: 380,
} as const;

/** The rising note of each splash: steps up a ladder of the chord sounding now. */
export const BONK = {
  steps: 8,
  /** The ladder starts at the first chord tone at or above this MIDI note. */
  floorMidi: 57,
  level: 0.16,
  finalLevel: 0.26,
  seconds: 0.13,
  finalSeconds: 0.32,
  /** The note starts this much sharp and falls onto its pitch (the "bonk"). */
  bend: 1.6,
  bendS: 0.035,
  minGapMs: 55,
} as const;

/** The send-off: how heavy a target is, and what a light and a heavy one get. */
export const SENDOFF = {
  /** Weight 0..1: splashes it took (from 2 up to `hitsFull`) and its size (from `sizeMin` to `sizeMax` px). */
  hitsFull: 8,
  sizeMin: 120,
  sizeMax: 340,
  hitsShare: 0.6,
  /** Spin multiple over the flight's own: a light one whirls, a heavy one turns slower. */
  spinLight: 1.5,
  spinHeavy: 0.8,
  /** The flight: px/s, the shares of it across and up for a whirl, the multiple of it straight up for a cork, and its seconds. */
  speed: 900,
  across: 0.62,
  up: 0.78,
  corkSpeed: 1.15,
  flightS: 1,
  starsMin: 8,
  starsMax: 20,
  ringMin: 1.3,
  ringMax: 2.6,
  dropsMin: 10,
  dropsMax: 24,
  stopMinMs: 90,
  stopMaxMs: 160,
  lowShare: 0.6,
  /** From this weight the camera takes the big kick. */
  bigKickFrom: 0.5,
} as const;

export const SOAK_CAPS = {
  drips: 28,
  dripsLow: 10,
  stars: 40,
  starsLow: 14,
} as const;

/** The gold of a filled drop row and of the send-off's stars. */
export const SOAK_GOLD = 0xffc93c;
