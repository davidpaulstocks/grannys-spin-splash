/** Every number and switch of the look lock (docs/LOOKSWAP_2026-12-31.md): a world is 2D or 3D, decided once before its first visible frame. */

/** The kill switch: false, or `?looklock=0` in a test link, and the old behaviour comes back (the 3D shows whenever it is ready, the slow watch can take it away mid-world). */
export const LOOK_LOCK_ON = true;

/** The loading curtain waits at most this long for the stage and the first models (ms); after it the world starts in the one fallback look (the painted one) and stays there. */
export const LOOK_CEILING_MS = 6000;
