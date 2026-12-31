/**
 * BIG SLAM (the owner, 2026-12-31: "some of the very large objects... even if you whack them a few times,
 * it doesn't speed up their exits... it should be able to be removed and feel powerful... 2 or 3 shots,
 * just slams it out of the way or spins it off the screen"). Every big non-boss thing (the big-surprise
 * bouncers and blockers, and the giants a wave throws) takes 2 or 3 splashes, each shoving it FORWARD
 * along its way, and the last slams it off along a fast spinning arc. `BIG_SLAM_ON` false (or
 * `?bigslam=0` where test links work) puts every old number back.
 */

/** The kill switch. */
export const BIG_SLAM_ON = true;
export const BIG_SLAM_PARAM = 'bigslam';

export const BIG_SLAM = {
  /** Splashes a big surprise takes: the early blasters need the first, a strong one the second. */
  surpriseHits: [3, 3] as readonly [number, number],
  /** The most splashes a wave's giant (not a boss) takes. */
  giantMax: 3,
  /** The fewest a heavy giant or surprise ever takes, however strong the blaster. */
  floor: 2,
  /** Each splash shoves a big surprise this much of its crossing FORWARD (it used to knock it back). */
  shove: { bounce: 0.14, block: 0.12 },
  /** The slam: it flies off this long (ms), turns this many times, and travels this many of its own widths. */
  slamMs: 480,
  slamTurns: 3,
  slamWidths: 1.6,
  /** A splash squashes it this much, then it springs back. */
  squash: 0.2,
  /** Hit-stop and camera kick on the slam. */
  freezeMs: 110,
} as const;
