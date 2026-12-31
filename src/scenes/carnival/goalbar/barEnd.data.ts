/** What stands at the end of the goal bar with the new win and wheel (the goal, drawn once): the villain's face, the caged friend under it and the blaster he holds, as shares of the face's size. */
export const BAR_END = {
  friendD: 0.62,
  /** How far under the face's middle the friend hangs. */
  friendDy: 0.62,
  blasterW: 1.05,
  /** The air between the bar's end and the face, px. */
  gapPx: 6,
  /** In the fight: the friend and the blaster under the right end of his health, px. */
  fight: { friendD: 40, blasterW: 62, belowPx: 26 },
  /** The gold saved toward the blaster, a thin bar under it: as shares of its width, and its height, px. */
  saved: { w: 0.86, dy: 0.42, h: 7 },
  fadeMs: 260,
} as const;
