/** The one bar (owner, 2026-12-29: "I find it confusing to have two progress bars at the top... release the creature, get a gun"): every number of it. */

/** The kill switch: false brings the second bar (the next launcher's ring and gold bar under the hearts) back as it was. `?onebar=0` does the same in a test build. */
export const ONEBAR_ON = true;
export const ONEBAR_PARAM = 'onebar';

export const ONEBAR = {
  /** The launcher's picture ring in the prize slot: radius, px. */
  ringR: { landscape: 30, portrait: 30 },
  /** The chest behind it, as a multiple of the ring's radius (width), and its height share of its width. */
  chestW: 2.5,
  chestAspect: 0.9,
  /** The air between the slot and the hearts, px. */
  gapPx: 12,
  /** The ring sits this share of its radius above the row's middle, the chest this share below. */
  ringUp: 0.15,
  chestDown: 0.62,
  /** The chest opens for this long when its launcher is handed over, ms. */
  openMs: 1500,
  /** A padlock passing hops the chest: height px, ms. */
  hopPx: 10,
  hopMs: 320,
  /** Full (the launcher can be had): the chest glows and bobs; a sparkle twinkles every this long, ms. */
  twinkleMs: 2200,
  depth: 68,
  fadeMs: 260,
  chestKey: { closed: 'ob_chest_closed', open: 'ob_chest_open' },
  chestPath: { closed: 'sprites/ui/chest_closed.webp', open: 'sprites/ui/chest_open.webp' },
} as const;
