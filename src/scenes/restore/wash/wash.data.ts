/** wash/'s own numbers: how the pencil layer is made and drawn (the strategy's section 3.1 constants are in restore.data.ts). */

import type { SketchLook } from '../../show/sketch';

/** The pencil layer is made at this share of logical size (the sketch is soft, the blots softer). */
export const WASH_MASK_SCALE = 1;
/** The pencil look: a little darker than the Show's pale sketch, so a faded place reads as a drawing of somewhere. */
export const WASH_LOOK: SketchLook = { ink: 0.85, gamma: 1, graphite: [58, 58, 70] };
/** Texture key of the layer's sketch of the backdrop. */
export const WASH_SKETCH_KEY = 'restore-wash-sketch';
/** Texture key prefix of the baked blots (one per variant). */
export const WASH_BLOB_KEY = 'restore-wash-blob';
/** Different outlines baked, so a trail of blots does not repeat. */
export const WASH_BLOB_VARIANTS = 3;
/** A blot's texture reaches this many logical px each way from its centre (its body is this radius). */
export const WASH_BLOB_HALF_PX = 64;
/** The share of the blot's radius that is fully erased; the rest is the soft edge. */
export const WASH_BLOB_CORE = 0.62;
/** Rings the soft edge is drawn in. */
export const WASH_BLOB_RINGS = 10;
/** Points on a blot's outline, and how far it wanders from a circle (a share of the radius). */
export const WASH_BLOB_POINTS = 28;
export const WASH_BLOB_WOBBLE = 0.07;
/** Blot pictures kept to erase with; at most this many are erased in one frame. */
export const WASH_POOL = 72;
/** The layer is redrawn every this many frames (every third on a slow device). */
export const WASH_REDRAW_FRAMES = 2;
export const WASH_REDRAW_FRAMES_LOW = 3;
/** A landing within this many ms of the last belongs to the same held jet; a longer gap lets it go. */
export const WASH_HOLD_GAP_MS = 400;
/** A flood's blots are this share of a cell-multiple wide, and are laid this share of a radius apart. */
export const WASH_FLOOD_RADIUS_CELLS = 3;
export const WASH_FLOOD_SPACING = 0.75;
/** Rebuilding from the grid: each covered cell is erased with a blot this many cells wide in radius. */
export const WASH_REBUILD_RADIUS_CELLS = 0.95;
/** A stamp smaller than this (px) is not drawn. */
export const WASH_MIN_RADIUS_PX = 2;
/** A place this much in colour counts as whole: a resize then floods the new view, strips and all. */
export const WASH_WHOLE_SHARE = 0.97;
