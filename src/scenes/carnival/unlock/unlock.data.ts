/**
 * Every number of the unlock moment (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md sections 3 to 6 and 10):
 * the launcher in her hands warms in the next tier's colour as the gold bar fills (WARM), flares when
 * it is full (READY), the player's next shot to land opens the prize there (OPEN), the new launcher
 * dives into her hands and swells (CATCH), the old one flies to the Line-Up's pip, a ribbon names it,
 * and the next shot is a power shot (FEEL). Starting values, for tuning by eye and ear.
 */

/** When a full bar opens (`readyOpens`). */
export const READY = {
  /** A shot must land at least this long after READY began, ms. */
  minMs: 400,
  /** ... and this long after a padlock's or villain's gold burst, so the coins are seen to arrive first, ms. */
  afterBurstMs: 900,
  /** With nothing solid on the wall it opens from the pouch this long after READY began, ms. */
  emptyMs: 900,
  /** With no shot landing it opens from the pouch this long after READY began (today's `BUY.waitMaxMs`), ms. */
  waitMaxMs: 2600,
  /** A landing still opens the prize this long after it came (a hit-stop it caused may hold the stage), ms. */
  freshMs: 1200,
  /** While something has the stage the glow drops to this share of its strength. */
  dimShare: 0.4,
} as const;

/** The glow behind the launcher (WARM, READY, and the charge before the power shot). */
export const WARM = {
  /** The glow begins at this share of the bar, sparks rise from `sparksFrom`. */
  fromShare: 0.6,
  sparksFrom: 0.9,
  /** Alpha at `fromShare`, and what it rises by to a full bar. */
  base: 0.1,
  rise: 0.32,
  /** The breath on the band's beat: alpha +/-, radius +/- share. With no band, a sine of `fallbackBeatMs`. */
  breathAlpha: 0.06,
  breathScale: 0.04,
  fallbackBeatMs: 1100,
  /** Its centre is this share of the rig's height under the muzzle; its radius this share of the rig's height. */
  belowMuzzleShare: 0.35,
  radiusShare: 0.55,
  /** READY: alpha, its wobble, how fast, and how much wider. */
  readyAlpha: 0.55,
  readyWobble: 0.15,
  readyHz: 3,
  readyScale: 1.25,
  /** A spark every so often (WARM from 90%, READY), rising this far over its life, ms and px. */
  sparkEveryMs: 220,
  readySparkEveryMs: 90,
  sparkRisePx: 90,
  sparkMs: 600,
  sparkCap: 8,
  sparkScale: 1.7,
  /** The baked glow is soft (its middle about half opaque): alpha is multiplied by this, and the tint lifted this share toward Cloud so a slate or crimson tier still reads when added. */
  gain: 1.8,
  lift: 0.3,
  /** The glow fades in and out at this rate, alpha a second. */
  fadePerS: 2.5,
  /** Under the band's tail (39) and the rig (40); sparks over the rig, under the bombs (45). */
  depth: 38,
  sparkDepth: 44,
  /** The baked glow's radius, px (`ART.glow`). */
  artRadius: 120,
  /** The ring that leaves the muzzle once as READY begins. */
  readyRing: 1.6,
} as const;

/** OPEN: the launcher pops out of the splash, is held up, then dives to her hands. */
export const OPEN = {
  popMs: 220,
  /** Held up this long, plus this much a rank (to `holdRankCap`), plus `bigExtraMs` for a tier's first or the first ever, ms. */
  holdBaseMs: 520,
  holdPerRankMs: 60,
  holdRankCap: 6,
  bigExtraMs: 500,
  flyMs: 320,
  /** The world runs slow this long as it opens (a held breath), ms. */
  slowMs: 300,
  /** A press from here sends it on its way (never before the name is seen), ms. */
  skipFromMs: 700,
  /** It hangs this far above the landing point, px. */
  liftPx: 90,
  /** The picture's width: a share of the view's short side, and its limits, px. */
  heldShare: { portrait: 0.46, landscape: 0.4 },
  heldMinPx: 260,
  heldMaxPx: 360,
  /** The safe box: off the view's sides, under the HUD, above the play line, px. */
  edgePx: 16,
  hudGapPx: 12,
  lineGapPx: 12,
  /** From the pouch it hangs with its lower edge this far above the play line, px. */
  pouchGapPx: 24,
  /** Sideways, while a villain is out, never nearer his weak point than this, px. */
  bossClearPx: 220,
  /** Over floating words (60), under the brackets (66) and the aim's ring (70); its rays just under it. */
  depth: 61,
  raysBelow: 0.5,
  /** The edge glow's peak (plus this a rank, never over the cap) and its fade, ms. */
  edgeBase: 0.22,
  edgePerRank: 0.02,
  edgeMax: 0.35,
  edgeFadeMs: 600,
  /** Every live creature hops this much (a creature's own squash, 0 to 1). */
  hop: 0.6,
  /** The two rings at the splash: the tier's colour, then gold. */
  ringOuter: 2.2,
  ringInner: 1.4,
  /** A big moment's rays are this much wider, and its edge glow pulses this many times this far apart, ms. */
  bigRaysScale: 2,
  bigEdgePulses: 3,
  bigEdgeGapMs: 400,
  /** The pictures' assumed height-to-width share when the texture is not known (side pictures are wide). */
  aspectFallback: 0.6,
} as const;

/** CATCH: the new launcher arrives a size bigger than life, the old one flies to the pip. */
export const CATCH = {
  /** The swell's peak by rank: base, plus this a rank, never over the cap. */
  swellBase: 1.3,
  swellPerRank: 0.02,
  swellMax: 1.45,
  /**
   * It settles over this long, ms. It is held near its peak for `swellHoldMs` (sagging by `swellSag` of
   * its height), then settles with a damped bounce (decay and period, ms) that ends at exactly 1. The
   * strategy's pure bounce (decay 160, period 310) dipped under 1 within 155 ms: seen in the browser,
   * the launcher was big for about one frame, so the size is held where the eye can catch it.
   */
  swellMs: 620,
  swellHoldMs: 300,
  swellSag: 0.12,
  swellTauMs: 90,
  swellPeriodMs: 260,
  /** With reduced motion: this peak falling straight to 1, no bounce. */
  reducedPeak: 1.15,
  /** The old launcher lifts this long before the new one lands, and flies this long, ms. */
  oldLeadMs: 120,
  oldFlyMs: 520,
  /** It flies at this width, shrinking to this share of it, along an arc this high, turning once. */
  oldPx: 200,
  oldEndShare: 1 / 3,
  oldArcPx: 140,
  /** From the top-right corner when the pip is out of the way, px in from the corner. */
  cornerInPx: 60,
  /** The pip pulses as it arrives (this long after the catch), ms. */
  pipAtMs: 400,
  /** A short double buzz on a phone that can. */
  buzz: [18, 40, 28] as readonly number[],
  /** A third ring from this rank, and a camera kick (never on a phone). */
  thirdRingFrom: 3,
  thirdRing: 2.6,
} as const;

/** The Line-Up pip's pulse. */
export const PIP_PULSE = { scale: 1.25, ms: 320, ring: 1.4 } as const;

/** FEEL: the first shot with the new launcher. */
export const POWER = {
  sizeMul: 1.6,
  splashMul: 1.6,
  splashMin: 170,
  splashMax: 320,
  shakeMin: 3,
  /** The launcher is itself again this long after the release (a burst: its bombs times its gap, plus `burstTailMs`), ms. */
  windowMs: 600,
  burstTailMs: 300,
  /** With no shot for this long it is disarmed, ms. */
  idleMs: 20000,
  /** How much bigger a hit looks while armed. */
  punchMul: 1.5,
  /** Power shots an unlock, and for a tier's first launcher or the first ever. */
  shots: 1,
  bigShots: 2,
  /** The mega-splash: rings this far apart, droplets, their reach, confetti, a short slow-down. */
  ringGapMs: 60,
  ringScales: [2.4, 3.0, 3.6] as readonly number[],
  drops: 26,
  reach: 1.7,
  confetti: 18,
  slowMs: 160,
  /** The ring that leaves the muzzle at the release. */
  releaseRing: 1.8,
} as const;

/** The ribbon: the tier's pips and the launcher's name, under the launcher at OPEN, docked at the catch. */
export const TAG = {
  heightPx: 84,
  /** At most this share of the view's width; never narrower than `minPx`. */
  maxShare: 0.78,
  minPx: 240,
  sidePadPx: 28,
  pipGapPx: 18,
  /** Text sizes upright and sideways, px (never under the menus' 26). */
  fontPx: { portrait: 34, landscape: 28 },
  minFontPx: 26,
  /** One pip a tier (rank + 1), a crown for the last tier; their size and spacing, px. */
  pipR: 9,
  pipStepPx: 24,
  crownPx: 26,
  /** Upright its middle is this far above the play line; sideways it stands this far right of the rig, this far up from the bottom. */
  aboveLinePx: 50,
  besideRigPx: 24,
  aboveBottomPx: 120,
  /** It rises this far with a small overshoot, stays, then fades, ms. */
  risePx: 24,
  riseMs: 260,
  /** The rise's overshoot (a back ease's strength); a big moment's pips pop in from this size. */
  overshoot: 1.2,
  pipsPop: 1.8,
  stayMs: 2000,
  fadeMs: 300,
  depth: 65,
  /** Widths are baked in steps of this many px. */
  bakeStepPx: 16,
  /** The band's rim. */
  rimPx: 4,
} as const;

/** The sounds' notes and levels (section 10). */
export const CHIME = {
  /** The chime starts on the chord's root nearest this MIDI note, then climbs the chord. */
  startNear: 72,
  /** Three notes, one more every two ranks, six at most. */
  baseNotes: 3,
  ranksPerNote: 2,
  maxNotes: 6,
  gapMs: 70,
  gain: 0.16,
  /** With no band: G major. */
  fallbackChord: [55, 59, 62] as readonly number[],
  /** A breath of noise on the last note from this rank; a low boom from this rank; a cymbal from this rank. */
  shimmerFrom: 2,
  boomFrom: 4,
  cymbalFrom: 6,
  tadaGapMs: 90,
  tadaGain: 0.18,
  cueGain: 0.06,
  riserGain: 0.08,
  riserMs: 2600,
  whooshGain: 0.1,
  boomGain: 0.2,
} as const;

/**
 * SPEND, the beat before the reveal (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md; the owner: "saving up and
 * splurging on this big, elaborate, outrageous present you're buying for yourself"). From the landing
 * that opens the prize (t0, real ms): a wrapped present drops in where it will be held up, its price on
 * a gold tag; a gold shower pours from the purse into it while the purse rolls down and the bar drains;
 * the tag is stamped paid; the present bursts open and the launcher springs out (REVEAL).
 */
export const SPEND = {
  /** The present drops in with a bounce over this long, from this far above, at this share of the held width. */
  dropMs: 200,
  dropPx: 140,
  widthShare: 0.86,
  /** The shower: the first piece leaves, the last arrives; each flies this long along an arc this high. */
  showerFromMs: 60,
  showerToMs: 500,
  flyMs: 220,
  arcPx: 90,
  /** Pieces by price: under a million coins only; from a million gold bars too; from a billion small bags too. */
  pieces: {
    small: { coins: 14, bars: 0, bags: 0 },
    million: { coins: 10, bars: 5, bags: 0 },
    billion: { coins: 8, bars: 4, bags: 3 },
    lowPower: 8,
  },
  /** Each arrival jiggles the present and swells it this much (it settles over `jiggleMs`). */
  swellPerPiece: 0.02,
  jiggleMs: 120,
  /** The purse rolls down and the bar drains over the shower. */
  rollFromMs: 60,
  rollMs: 440,
  /** The tag reads 0 and is stamped paid; the stamp's squash and spring, ms. */
  paidMs: 520,
  stampMs: 160,
  /** REVEAL: the present bursts and the launcher springs out (0.6 to 1.12 to 1 over `springMs`). */
  revealMs: 550,
  springFrom: 0.6,
  springPeak: 1.12,
  springMs: 280,
  /** The burst: paper shards, confetti, the lid's and the bow's flight, the tag's flight to the top. */
  shards: 6,
  confetti: 30,
  lidFlyMs: 700,
  tagFlyMs: 800,
  /** The tag under the present is this much bigger than the HUD's. */
  tagScale: 1.4,
  /** The "-price" out of the purse: it rises this far and is gone after `minusMs`; tilted. */
  minusRisePx: 30,
  minusMs: 900,
  tilt: (-8 * Math.PI) / 180,
  /** The present's depth: with the picture held up (61). */
  depth: 61,
} as const;

/** The console lines' prefix (section 11): console lines, never funnel names. */
export const LOG = '[unlock]';
