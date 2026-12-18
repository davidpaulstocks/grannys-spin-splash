/** The blaster slam: the flourish that plays over the Concert when a blaster is bought (Poki research S6). */

/** The blaster is in Granny's hands at once; this plays on top and is over in this long, ms, at most. */
export const SLAM_IN_MS = 220;
export const SLAM_HOLD_MS = 380;
export const SLAM_OUT_MS = 260;
/** The picture's box, the NEW flag and the name's width limit, px. */
export const SLAM_PICTURE = { width: 320, height: 190 } as const;
export const SLAM_FLAG = { width: 120, height: 44, y: -118, radius: 22 } as const;
export const SLAM_NAME_Y = 128;
export const SLAM_NAME_MAX_WIDTH = 460;
/** Where it stands, as a share of the view's height from its top (above the band, clear of the aim). */
export const SLAM_Y_SHARE = 0.3;
/** The starting scale, the flash's length (ms) and colour, and the camera's shake. */
export const SLAM_FROM_SCALE = 0.4;
export const SLAM_FLASH = { ms: 120, red: 255, green: 244, blue: 200 } as const;
export const SLAM_SHAKE = { ms: 140, power: 0.006 } as const;
export const SLAM_DEPTH = 520;
