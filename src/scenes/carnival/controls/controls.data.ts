/** Every number of the control schemes (logical px unless said). */

export const CTL = {
  /** Sling: the pull that does nothing, the pull that is full power, and the finger's travel past it. */
  minPullPx: 38,
  maxPullPx: 190,
  /** Screen-relative pull (phone-friendly): the dead drag and the full pull as shares of the view's shorter side. */
  pullDeadFrac: 0.05,
  pullFullFrac: 0.43,
  /** Angle: the dead zone as a share of the full pull, the curve (above 1 is gentler near straight up), the widest turn (rad) and the finger smoothing (ms). */
  angleDeadFrac: 0.06,
  angleCurve: 1.5,
  maxAngleRad: 1.3,
  smoothMs: 45,
  /** A press this long before the first move is still a pull (ms): never a timeout, just the tap/pull split. */
  /** Burst: bolts per shot from a light to a full pull, the fan's step (rad), and the full pull's bigger bolts. */
  burstMin: 1,
  burstMax: 3,
  fanStepRad: 0.075,
  sizeMin: 0.95,
  sizeMax: 1.45,
  /** The first shots are forgiving: this many, full assist and a wide reach. */
  forgivingShots: 3,
  forgivingReach: 1.5,
  /** A forgiving pull reaches full power at this share of the full pull, and never below this power. */
  forgivingFullAt: 0.55,
  forgivingFloor: 0.55,
  /** How far behind the muzzle the sling's pouch sits at a full pull, and the band's anchor spread. */
  pouchBackPx: 190,
  pouchRestPx: 26,
  bandSpreadPx: 34,
  /** The launch streak's full length, px. */
  streakPx: 340,
  /** A throw with no pull whips the band as if from this far back at full power, px. */
  twangBackPx: 110,
  /** A hit on Granny's hands lets the band go slack for this long, ms: the pull then builds again from nothing. */
  dropSlackMs: 260,
  /** Sling range: the shortest landing (a barely-pulled bomb), the curve of pull to distance, and the snap onto a target the landing is near. */
  rangeMinPx: 90,
  /** The lightest pull still lands this far above the play line, px (never in the launcher's band). */
  minLandAbovePx: 48,
  rangeCurve: 1.8,
  snapPadPx: 28,
  /** A landing already locked on is kept this much further out (the lock-on does not flicker). */
  snapKeepExtraPx: 22,
  /** Where the line the water takes ends when nothing is on it. */
  farPx: 1800,
  /** The aim point given to the rig while pulling, from the muzzle. */
  rigLookPx: 150,
  /** Preview: the dots' spacing, depth, and the most dots. */
  dotGapPx: 30,
  dotMax: 40,
  dotDepth: 70,
  /** Stick: a full push moves the crosshair this share of the field's size; dead zone; ease per second. */
  stickRange: 0.9,
  stickDead: 0.06,
  stickEase: 14,
  fireSizePx: 150,
  fireEdgePx: 20,
  /** The corner switch button's size and edge gap. */
  switchPx: 64,
  switchEdgePx: 14,
} as const;
