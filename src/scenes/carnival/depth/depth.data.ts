/** Every number of the depth stage (docs/ROADMAP_3D_2026-12-28.md, S1): looks only, no rule reads any of it. Lengths are logical px. */

import { COLOUR } from '../../../utils/colour';

/** The kill switch: false and nobody is dealt the arm. */
export const DEPTH_ON = true;
export const DEPTH_FACTOR = 'depth';
/** The share of sessions dealt the depth stage. */
export const DEPTH_SHARE = 0.5;
/** Whether the arm's own survival names (`depth-<arm>/alive-...`) are sent: off while the dealt 3D game forces this arm on (the event-name budget, docs/SHIP3D_2026-12-30.md). */
export const DEPTH_REPORTED = false as boolean;
export const DEPTH_ALIVE_MARKS_S = [60, 180] as const;

/** What a slow device or a phone (`lightFx`) gets: shadows, size and lean only. `?depthfull=1` (test links) shows a phone all of it. */
export const LIGHT_PARTS = { volume: false, layers: false, haze: false } as const;
export const FULL_PARTS = { volume: true, layers: true, haze: true } as const;
export type DepthParts = Readonly<Record<keyof typeof FULL_PARTS, boolean>>;
export const FULL_PARAM = 'depthfull';

/** Size by height: at the top of the field, at its bottom line. A boss keeps his own size (his weak point is aimed at). */
export const SIZE = { far: 0.9, near: 1.1 } as const;

/** The body's own life: stretch with its fall, lean with its run, a slow breath; and how fast speed is followed. */
export const BODY = {
  stretch: 0.07,
  stretchAt: 700,
  lean: 0.09,
  leanAt: 500,
  breath: 0.018,
  breathHz: 0.55,
  bossBreath: 0.012,
  followTauMs: 110,
} as const;

/** A hit body turning in the air: turns a second round its upright axis, and the narrowest it gets (thinner than this and it looks like the card it is). */
export const TUMBLE = { hz: 1.5, thinnest: 0.6 } as const;

/** The creatures' shadows: a soft dark close behind each, and a small one at the feet of what lands on a painted floor. */
export const SHADOW = {
  colour: COLOUR.ink,
  max: 26,
  haloDepth: 6,
  haloAlpha: 0.34,
  /** A boss is a large dark body with a glow behind him: darker, further off, and his soft picture made this many times finer (so the blur stays narrow). */
  boss: { alpha: 0.6, max: 30, fine: 2 },
  /** How far down and right it sits: a share of the size, within these px. */
  haloOffset: { share: 0.07, min: 4, max: 16, x: 0.7, y: 1 },
  /** The top share of the field over which it fades to nothing: up there is mostly sky. */
  skyShare: 0.16,
  /** It fades to nothing over the last half of a body (at most this size, px) above the play line. */
  lowFrom: 150,
  /** The soft picture: its side, the body's longest side in it, the blur's reach, how it is built up (px of its own). */
  soft: { side: 96, body: 64, blur: 11, rings: 3, spokes: 12, thin: 0.36 },
  contactDepth: 3,
  /** Shares of the size: how wide, how flat, how far right; and how far off the floor it is still seen. */
  contact: { wide: 0.7, tall: 0.2, right: 0.04, reach: 0.5, alpha: 0.5 },
  halfPx: 64,
} as const;

/** The worlds whose painted floor is where creatures land (the play line), read off the paintings by eye; in the rest that line is up on the wall. */
export const FLOORED: Readonly<Record<'tall' | 'wide', readonly string[]>> = {
  tall: ['bowling', 'garden', 'haunted', 'jungle', 'office'],
  wide: ['bowling', 'cricket', 'desert', 'disco', 'office', 'saloon', 'sea', 'toyshop'],
};

/** The baked light on a painting. Lengths are for a 256 px picture; strengths 0 to 1. */
export const VOLUME = {
  base: 256,
  maxPx: 512,
  warm: '255, 244, 214',
  cool: '88, 78, 140',
  /** Light on the upper left edge and shade on the lower right: how far in, how strong. */
  lit: [
    [4, 0.5],
    [9, 0.32],
    [16, 0.22],
  ],
  shade: [
    [5, 0.3],
    [12, 0.24],
    [22, 0.2],
    [34, 0.14],
  ],
  /** The round glow: its middle and reach as shares of the picture. */
  glow: { x: 0.36, y: 0.3, r: 0.52, alpha: 0.5 },
} as const;

/** The backdrop's three depths: how far each slides (px) at full lean. The play plane is 0: what is behind it goes with the view, what is nearer goes against it. */
export const LAYERS = {
  far: { x: 20, y: 7 },
  mid: { x: 11, y: 4 },
  near: { x: -20, y: -5 },
  /** Where the wall meets the floor, as a share of the picture's height. */
  floorAt: { tall: 0.64, wide: 0.68 },
  strips: 8,
  tauMs: 260,
  /** The slow drift when nothing is aimed, as a share of the full lean, and its time. */
  drift: 0.32,
  driftS: 9,
} as const;

/** The air between the wall and the creatures, and the dark corners: one small picture over the backdrop. */
export const HAZE = {
  depth: 1,
  w: 48,
  h: 96,
  /** The air's strength at the top, at the wall's foot (thickest, where the far floor begins) and at the bottom edge. */
  top: 0,
  mid: 0.18,
  bottom: 0,
  /** The corners: from this share of the way out, this dark, the world's own colour kept to this share. */
  cornerFrom: 0.58,
  corner: 0.36,
  cornerShade: 0.32,
  /** How far the air is washed toward white. */
  wash: 0.3,
  /** The colours are taken this much further from grey than the painting's average. */
  vivid: 1.7,
} as const;
