/** Every number and switch of "the 3D comes back": one lost picture never paints the rest of the session. */

/** The kill switch: false, or `?look3dback=0` in a test link, and the old rule comes back (one loss or one failed frame and every later world is painted). */
export const LOOK3D_BACK_ON = true;

/** The 3D is given up for the session only when it fails this often inside `windowMs`: a page put in the background now and then may lose its graphics each time and always gets them back. */
export const FORGIVE = { times: 4, windowMs: 120_000 } as const;

/** Ms from a loss to the world being built again (Phaser's own context is usually lost with it, and rebuilds the world by itself first). */
export const COME_BACK_MS = 1500;

/** The most one tick of the look's clock counts, ms: time the page was away (hidden, or its timers held) is not time the 3D had. */
export const TICK = { everyMs: 250, mostMs: 750 } as const;
