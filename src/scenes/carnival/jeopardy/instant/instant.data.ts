/** Instant retry after a knock-out (docs/GARDEN_FIRST30_2026-12-29.md, C). */

/** The kill switch: false brings back the card with its retry and its rewarded revive (`?instant=0` in a test link). */
export const INSTANT_ON = true;

export const INSTANT = {
  /** Knock-outs in one place before the card shows again after all (0: never). */
  cardAfterKos: 0,
  /** The wave starts again with this share of what it threw, and never fewer than this many. */
  quotaShare: 0.75,
  quotaLeast: 4,
  /** This many come at once, so the wall is not empty after the splat. */
  openBurst: 2,
  /** The little word over Granny's hands. */
  word: 'Again!',
  colour: '#7FD9A8',
  /** How far over the play line's foot it stands, px. */
  liftPx: 60,
} as const;
