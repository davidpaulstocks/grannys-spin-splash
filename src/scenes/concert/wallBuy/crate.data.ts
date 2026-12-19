/** The blaster crate: the prize on the wall that is blasted open to win the next blaster (sizes, amounts, looks, timings). */

import type { PortCharge } from './GhostPort';

/** Water on the crate (ms of stream) that opens it, and what one landed shot and one blast count for: about 0.3 s of water or one blast (an emphatic win once you can afford it). */
export const CRATE_CHARGE: PortCharge = { buyMs: 300, particleMs: 100, tapMs: 300 };

/** Radii to try, biggest first, for the crate's ring on the wall; a gap kept between it and everything else. */
export const CRATE_RADII: readonly number[] = [70, 58, 48];
export const CRATE_PAD = 10;
/** The grid the free spot is searched on, px, and how far from a screen edge it keeps (the pill hangs below, so more underneath). */
export const CRATE_SEARCH_STEP = 20;
/** The crate drifts in a figure-8, so its spot is nudged (within this reach, in steps) toward more free room, up to this much. */
export const CRATE_ROOM_TARGET_PX = 44;
export const CRATE_ROOM_NUDGE_PX = 40;
export const CRATE_ROOM_NUDGE_STEP = 10;
export const CRATE_EDGE_MARGIN = 24;
export const CRATE_TOP_CLEAR = 170;
/** A finger's keep-out corners (the aim stick and the FIRE button live there): width and height, px. */
export const CRATE_TOUCH_KEEP_LEFT = { width: 300, height: 300 } as const;
export const CRATE_TOUCH_KEEP_RIGHT = { width: 260, height: 260 } as const;
/** Kept clear around the rig's footprint and the readout slot, px. */
export const CRATE_KEEP_PAD = 24;
/** The crate's tap zone is never smaller than this radius for a finger. */
export const CRATE_MIN_TOUCH_RADIUS = 80;
export const CRATE_MOUSE_ZONE_SHARE = 1.15;

/** Looks: the crate's width as a share of its ring's diameter, the blaster picture's, and how the picture sits. */
export const CRATE_BODY_SHARE = 1.5;
export const CRATE_GUN_SHARE = 2.3;
export const CRATE_GUN_LIFT = 0.62;
export const CRATE_GUN_TILT_DEG = -16;
export const CRATE_GLOW_SPAN = 2.1;
export const CRATE_RING_PX = 10;
export const CRATE_RING_STEPS = 24;
export const CRATE_RIM_PX = 5;
export const CRATE_DEPTH = 11;
/** The slow bob (px, ms), the sparkle count and their twinkle time (ms). */
export const CRATE_BOB_PX = 7;
export const CRATE_BOB_MS = 1500;
export const CRATE_SPARKLES = 6;
export const CRATE_SPARKLE_MS = 900;
export const CRATE_SPARKLE_REACH = 1.25;
/** Short of coins, or charging: the crate's opacity. */
export const CRATE_SHORT_ALPHA = 0.9;
export const CRATE_PAUSED_ALPHA = 0.5;

/** The price pill hanging from the crate: height, text padding, its coin radius and the progress bar's height. */
export const CRATE_PILL_HEIGHT = 42;
export const CRATE_PILL_PAD = 56;
export const CRATE_PILL_COIN = 12;
export const CRATE_PILL_BAR = 5;
export const CRATE_PILL_OVERLAP = 0.15;

/** The burst: shards flying, coins sprayed, the flash, the camera shake (ms, strength) and the flight of the blaster to Granny's hands (ms). */
export const CRATE_SHARDS = 10;
export const CRATE_COINS = 9;
export const CRATE_BURST_MS = 520;
export const CRATE_FLASH_MS = 180;
export const CRATE_SHAKE = { ms: 130, strength: 0.005 } as const;
export const CRATE_FLIGHT_MS = 460;
/** Wobble and flash when it is touched short of coins. */
export const CRATE_WOBBLE_DEG = 9;
export const CRATE_WOBBLE_MS = 70;
export const CRATE_SHORT_GAP_MS = 500;
export const CRATE_SPLASH_GAP_MS = 110;
export const CRATE_FLASH_RED_MS = 200;

/** Room kept under the crate for its price pill, px. */
export const CRATE_PILL_ROOM = 56;

/** The unlock moment: the crate drops in from this far above (px) over this long (ms); the gold NEW tag; the sparkle burst; the puff when it leaves. */
export const CRATE_ARRIVE = {
  dropPx: 140,
  dropMs: 520,
  flashMs: 420,
  tagMs: 1800,
  sparks: 10,
} as const;
export const CRATE_PUFF = { ms: 320, puffs: 6, reach: 1.1 } as const;
/** The progress icon beside the coin counter: ring radius, how far right of the counter's edge, the silhouette's width (px). */
export const CRATE_HINT = {
  radius: 28,
  gapPx: 64,
  digitPx: 11,
  bodyPx: 42,
  ringPx: 5,
  steps: 20,
  alpha: 0.85,
} as const;
export const CRATE_NEW_TAG = 'NEW';
