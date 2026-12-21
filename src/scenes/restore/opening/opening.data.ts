/** opening/'s own numbers (lane 11). The contract's (`OPENING`, `OPENING_POSTER_MS`, `GUST_SWEEP_MS`, `GUST_SKIP_MS`) are in `restore.data.ts`. */

/** The coloured copy of the picture sits over the pencil layer (2) and under the musicians (6). */
export const GUST_COPY_DEPTH = 3;
/** The sweep starts and ends this far outside the picture's edges, px, so Sir Blowdry enters and leaves whole. */
export const GUST_MARGIN_PX = 160;
/** How high Sir Blowdry flies, as a share of the picture's height from its top. */
export const GUST_FLIGHT_SHARE = 0.38;
/** His bob: height px and speed radians a ms, and his lean in the wind, radians. */
export const GUST_BOB = { px: 12, speed: 0.011, lean: 0.12 } as const;
/** A landing this near him (px) sends him off at once. */
export const GUST_HIT_RADIUS_PX = 130;
/** A pointer that has moved this far (px) from where the gust began counts as input. */
export const GUST_MOVE_PX = 6;
/** His height on screen, px (about the Show's Sir Blowdry). */
export const GUST_BOSS_HEIGHT_PX = 190;
/** Water landing ahead of the sweep's edge makes the rest of the gust finish within this many ms. */
export const GUST_LAND_SKIP_MS = 90;
