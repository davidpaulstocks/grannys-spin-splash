/** Every number of the place-complete beat and the ride's progress strip (complete/). Times are ms, sizes logical px. */

/** Places whose completion gets the bigger milestone fanfare. */
export const MILESTONES: readonly number[] = [5, 10, 15, 20, 25];

/** How long the beat on the place just completed lasts (a 1.2 s stamp over the map that never blocks the ride), by the place's number. */
export const LINGER = {
  /** The first place: the player's first achievement, so the longest. */
  first: 1200,
  /** Places 2 and 3. */
  early: 1200,
  /** Every later place. */
  later: 1100,
  /** Added at a milestone. */
  milestoneExtra: 300,
  /** The last places that count as early. */
  earlyUntil: 3,
} as const;

/** What the beat throws, by kind of place: confetti bursts, pieces in each, fanfare accent. */
export const BEAT = {
  first: { bursts: 3, pieces: 14, medal: 1.35, ringReach: 300 },
  normal: { bursts: 2, pieces: 10, medal: 1, ringReach: 220 },
  milestone: { bursts: 5, pieces: 16, medal: 1.5, ringReach: 380 },
  /** Gap between confetti bursts. */
  burstGapMs: 260,
  /** The medal slams down from this far above its place, px, over `slamMs`. */
  slamFrom: 260,
  slamMs: 330,
  bannerAtMs: 140,
  starGapMs: 150,
  starsAtMs: 380,
  /** Coins fly from the medal to the tally, this many at most, this far apart. */
  coinFlights: 6,
  coinGapMs: 50,
  coinFlightMs: 380,
  /** The coin tally appears and the completion bonus starts flying in this long after the beat starts. */
  tallyAtMs: 150,
  /** The tally stays this long after its last coin has landed. */
  tallyHoldMs: 250,
  /** The medal never leaves for its strip slot sooner than this after the banner (the animal pops in a moment after the title). */
  stampAfterBannerMs: 700,
  /** The medal leaves for its slot in the strip this long before the beat ends. */
  medalLeavesBeforeMs: 420,
  medalFlightMs: 380,
  lowPowerShare: 0.4,
} as const;

/** Sizes of the pictures. */
export const SIZE = {
  medalHalf: 64,
  medalShown: 120,
  starShown: 44,
  bannerHeight: 92,
  /** The banner shrinks its text until it fits this share of the view's width. */
  bannerFit: 0.92,
  badgeWidth: 168,
  badgeHeight: 64,
  chipWidth: 230,
  chipHeight: 60,
  coinShown: 30,
} as const;

/** The progress strip along the bottom of the ride. */
export const STRIP = {
  /** Slots shown at once. */
  slots: 9,
  /** Slots of places already behind the one just completed. */
  behind: 3,
  maxSlot: 72,
  /** An animal is never drawn in a slot narrower than this, px. */
  minSlot: 52,
  /** How many animals can be shown, most first (the most that fit at `minSlot`). */
  counts: [11, 9, 7, 5, 3],
  /** The strip's middle sits this far above the view's bottom (clear of a phone's home bar). */
  fromBottom: 128,
  sideMargin: 16,
  /** Room round the slots inside the plate. */
  platePad: 12,
  /** The far-horizon dots take this many slots' width at the end. */
  dotsSlots: 0.7,
  /** Sketched places fade by this much per step ahead. */
  fadeStep: 0.12,
  minFade: 0.3,
  medalShare: 0.7,
  popScale: 1.4,
  /** The waiting ring's gentle pulse: scale and ms. */
  pulseScale: 1.12,
  pulseMs: 800,
  /** A later place's dot, as a share of the slot, and its dimness. */
  dotShare: 0.34,
  ringShare: 0.78,
  popMs: 260,
  /** The "N / 25" badge stands this far above the strip's middle. */
  badgeRise: 78,
  /** "+1" floats up this far over this long. */
  plusRise: 64,
  plusMs: 700,
  /** Far-horizon dots after the last slot, when more places lie beyond it. */
  moreDots: 3,
  /** A rescued animal fills this share of its slot. */
  animalShare: 0.86,
  /** A newly rescued animal hops this share of a slot, and sparkles this many stars. */
  hopShare: 0.3,
  sparkles: 6,
  sparkleReach: 0.9,
  sparkleMs: 520,
  /** The medal ring around a newly rescued animal starts this much bigger and settles. */
  ringFrom: 1.7,
} as const;

/** The next place's number pin and the coins strewn along the road. */
export const ROAD = {
  pinHeight: 64,
  pinRise: 90,
  scoops: 5,
  scoopFrom: 0.16,
  scoopTo: 0.88,
  scoopShown: 26,
  scoopRiseMs: 380,
  scoopRise: 60,
  /** A scoop is skipped when the bus stops this close (in progress) to the chest. */
  chestClear: 0.05,
} as const;

/** The title card on arrival. */
export const ARRIVAL = {
  width: 460,
  height: 150,
  fromTop: 150,
  popMs: 520,
  ringReach: 260,
} as const;

/** Depths inside the ride's overlay scene (above the map and the bus's own effects). */
export const COMPLETE_DEPTH = { strip: 32, card: 330 } as const;

/** Colours of the confetti and of the medals (hero colours, cycled by place number). */
export const MEDAL_PALETTE = [
  'grannyPink',
  'waterBlue',
  'sunnyGold',
  'heatOrange',
  'mintGreen',
] as const;

/** The completion bonus a freed place pays into the bank as the beat starts (shown flying into the coin pill). */
export const PLACE_BONUS = { base: 40, perPlace: 12 } as const;

/** What is on screen while a player might sit idle between the third padlock and the next place. */
export const IDLE = {
  /** A big pulsing play button appears if the ride has not ended this long after it began (not counting a blaster reveal). */
  nudgeAfterMs: 11000,
  buttonY: 0.62,
  /** While a chest or reveal is up the nudge waits and asks again this often. */
  retryMs: 1500,
  pulse: 1.12,
  pulseMs: 520,
  depth: 340,
} as const;

/** The arrow that bobs over the next place at the end of the road. */
export const DEST_ARROW = { lift: 72, bob: 10, bobMs: 360, drawn: 56 } as const;
