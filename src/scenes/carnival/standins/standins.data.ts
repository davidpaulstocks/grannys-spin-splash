/**
 * The painted stand-ins (docs/ART_STANDINS_2026-12-28.md): the pictures and numbers that replace the
 * Carnival's flat code-drawn shapes. The Blender-made pictures come from `tools/standins/build.sh`; the
 * rest is painted once into a canvas. Looks only: nothing here changes a hit, a time or a payout.
 */

/** The kill switch: false draws every shape the old flat way and fetches none of the pictures. */
export const PAINTED_STANDINS_ON = true;

const FOLDER = 'sprites/carnival/standins';

export interface StandInPicture {
  readonly key: string;
  readonly path: string;
}
const picture = (name: string): StandInPicture => ({
  key: `std_${name}`,
  path: `${FOLDER}/${name}.webp`,
});

/** The clouds, fetched when a launcher that throws rain is first aimed: the dark ones rain, the fair ones billow behind. */
export const RAIN_CLOUDS = [picture('rain_a'), picture('rain_b')] as const;
export const FAIR_CLOUDS = [picture('cloud_a'), picture('cloud_b'), picture('cloud_c')] as const;

/** Pictures painted over a baked shape of the same name, inside the same canvas, so its size and hit area stay as they were. */
export interface PaintOver extends StandInPicture {
  /** The baked texture's key. */
  readonly over: string;
  /** The picture fills this share of the canvas (its tighter side). */
  readonly share: number;
}
export const PAINT_OVERS: readonly PaintOver[] = [
  { ...picture('balloon'), over: 'bm-balloon', share: 0.92 },
  { ...picture('pinata'), over: 'bm-pinata', share: 0.94 },
  { ...picture('crown'), over: 'surprise_crown', share: 1 },
  { ...picture('hat'), over: 'surprise_hat', share: 1 },
];

/** How a painted rain cloud moves (px at a column 120 px wide, seconds, radians). */
export const CLOUD_LOOK = {
  /** The dark cloud is drawn this many times its column's width; the fair one behind at this share of it, off to a side. */
  perWidth: 1.55,
  backShare: 0.8,
  backX: 0.2,
  backY: -0.17,
  backAlpha: 0.92,
  /** The launcher's colour, this much of it, over the paint. */
  tintShare: 0.07,
  /** A slow bob, a breath (squash and stretch) and a rock, and the back cloud's lag behind a drift. */
  bobPx: 4,
  bobHz: 0.55,
  breath: 0.025,
  breathHz: 0.8,
  rockRad: 0.022,
  lagS: 0.22,
  lagMaxPx: 16,
  /** It puffs up from this share of its size, past it and back, over this long. */
  popFrom: 0.45,
  popS: 0.34,
} as const;

/** The rain: soft tapered streaks, each with its own lane, pace and faintness, leaning a little. */
export const RAIN_LOOK = {
  streaks: 24,
  streaksLow: 12,
  /** The streak picture, px, and the lean: px across for each px down. */
  streakW: 8,
  streakH: 50,
  lean: 0.13,
  /** Each streak falls at between these shares of the rain's own speed. */
  slow: 0.85,
  fast: 1.25,
  alpha: 1,
  /** Fades in below the cloud and out above the ground over this many px. */
  fadeInPx: 26,
  fadeOutPx: 40,
  /** A streak takes this much of the launcher's colour. */
  tintShare: 0.4,
  /** The mist the rain falls through: a feathered wash, very faint. */
  mistAlpha: 0.42,
} as const;
