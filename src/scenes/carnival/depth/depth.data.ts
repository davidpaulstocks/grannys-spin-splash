/** Every number of the depth stage (docs/ROADMAP_3D_2026-12-28.md, S1): looks only, no rule reads any of it. Lengths are logical px. */

import { COLOUR } from '../../../utils/colour';

/** The kill switch: false and nobody is dealt the arm. */
export const DEPTH_ON = true;
export const DEPTH_FACTOR = 'depth';
/** The share of sessions dealt the depth stage. */
export const DEPTH_SHARE = 0.5;
export const DEPTH_ALIVE_MARKS_S = [30, 60, 120, 180] as const;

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

/** The shadow thrown on the wall behind (down and right, away from the light) and the one on the floor. */
export const SHADOW = {
  colour: COLOUR.ink,
  max: 26,
  wallDepth: 6,
  /** Offset as shares of its size: x, y; how much larger; how dark. */
  wall: { x: 0.12, y: 0.16, grow: 1.04, alpha: 0.28 },
  bossWall: { x: 0.11, y: 0.13, grow: 1.05, alpha: 0.28 },
  floorDepth: 3,
  /** The floor line under the play line; a creature lower than it carries its floor with it. */
  floorBelow: 46,
  floor: { wide: 0.86, tall: 0.2, alpha: 0.55 },
  /** What is left of the floor shadow's width and darkness right at the top of the field. */
  highWide: 0.5,
  highAlpha: 0.4,
  halfPx: 64,
  /** What is left of the wall shadow at the very top, where the wall is mostly sky. */
  skyAlpha: 0.45,
} as const;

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
