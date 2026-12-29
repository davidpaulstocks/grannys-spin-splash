/**
 * THE ENGAGEMENT PULSE (build 25f's fit test: a steady bleed, 57% alive at 30 s, 38% at 60 s, 21% at 120 s):
 * something good happens on a rhythm, wordless. Time milestones (a medal and a small gift at 30, 60, 90,
 * 120 and 180 s of play), a mystery treasure chest drifting across now and then, and a short trail at the top
 * that shows how near the caged friend is. Every number is here; each part has its own kill switch.
 */

/** Medals and gifts at play-time milestones. */
export const TIME_MILESTONES_ON = true;
/** The treasure chest that drifts across and pops into a surprise. */
export const MYSTERY_GIFTS_ON = true;
/** The pips at the top leading to the caged friend's face. */
export const FRIEND_TRAIL_ON = true;

/** What a milestone gives. */
export type MilestoneGift = 'coins' | 'surge' | 'mystery' | 'blast' | 'golden';

/** The milestones, in seconds of play this page session, and the gift of each. */
export const MILESTONES: readonly { readonly s: number; readonly gift: MilestoneGift }[] = [
  { s: 30, gift: 'coins' },
  { s: 60, gift: 'surge' },
  { s: 90, gift: 'mystery' },
  { s: 120, gift: 'blast' },
  { s: 180, gift: 'golden' },
];

/** When a milestone is due but something soft (a golden creature, a present) holds the stage, it waits at most this long, ms. */
export const MILESTONE_SOFT_WAIT_MS = 6_000;

/** The milestone's look. */
export const MEDAL = {
  /** The medal's radius, logical px (portrait / landscape; a portrait phone shows about 0.58 screen px per logical px). */
  r: { portrait: 84, landscape: 70 },
  /** Its centre below the view's top, logical px (under the HUD's rows and the trail). */
  topPx: { portrait: 540, landscape: 230 },
  /** How long it stays, ms (in, hold, out). */
  inMs: 320,
  holdMs: 1_500,
  outMs: 380,
  /** Confetti thrown from the top (light mode, fewer). */
  confetti: [26, 10] as readonly [number, number],
  depth: 46,
} as const;

/** The milestone gifts' strengths. */
export const MILESTONE_PAY = {
  /** 30 s: a coin shower worth this many plain kills. */
  coinKills: 2,
  /** 60 s: the shot's power tier is held up for this long, ms (milestone and present). */
  surgeMs: 6_000,
  surgeTier: 2,
  /** 120 s and a present's mini-blast: the share of a full charge, its pop cap and each pop's pay share. */
  blastShare: 0.25,
  blastPops: 4,
  blastPayScale: 0.35,
} as const;

/** The mystery present's clock (open play only, seeded by place). */
export const GIFT_SCHEDULE = {
  /** The first waits this long of open play, ms. */
  firstMs: 34_000,
  /** Then between these, ms. */
  gapMinMs: 40_000,
  gapMaxMs: 55_000,
  /** Asked again this often while it is due and blocked, ms. */
  retryMs: 500,
} as const;

/** The present's flight. */
export const GIFT_LOOK = {
  /** It drifts across in this long, ms (slow: it is a gift, not a test). */
  crossMs: 7_500,
  /** Its size, logical px (portrait / landscape). */
  sizePx: { portrait: 124, landscape: 96 },
  /** Hit circle, share of its size. */
  hitShare: 0.75,
  /** Never higher than this below the view's top, logical px (under the HUD's rows and the trail). */
  minYPx: { portrait: 470, landscape: 260 },
  /** Path's height band, shares of the play area (top, bottom). */
  topShare: 0.18,
  bottomShare: 0.62,
  /** A gentle bob, px, and how many across the crossing. */
  bobPx: 22,
  bobWaves: 2.5,
  /** Hurried off when a golden creature arrives, this many times as fast. */
  hurry: 4,
  depth: 12.4,
} as const;

/** What a present can hold, and how often (weights; one not possible now is left out). */
export type Surprise = 'coins' | 'surge' | 'friend' | 'blast' | 'heart' | 'confetti';

export const SURPRISE_WEIGHTS: Readonly<Record<Surprise, number>> = {
  coins: 30,
  surge: 18,
  friend: 18,
  blast: 18,
  heart: 10,
  confetti: 6,
};

/** The surprises' strengths. */
export const SURPRISE_PAY = {
  /** A coin shower, plain kills. */
  coinKills: 1.4,
  /** The power surge, ms. */
  surgeMs: 5_000,
  /** The cameo friend pops at most this many creatures (normal pops, paid normally) ... */
  friendPops: 3,
  /** ... each paid this share of a normal pop. */
  friendPayScale: 0.4,
  /** ... running across in this long, ms. */
  friendRunMs: 1_400,
  /** Confetti alone still drops this many plain kills. */
  confettiKills: 0.5,
} as const;

/**
 * The model the pay is held to (assumptions, not measurements): a place is about a minute of normal
 * play (`charge.data.ts`'s PLAY_MODEL); the milestone gifts all together pay at most `maxMilestoneShare`
 * of that; each surprise over its own `windowS` pays at most `maxAdvantage` of normal chain play.
 */
export const PULSE_MODEL = {
  placeSeconds: 60,
  maxMilestoneShare: 0.15,
  windowS: 6,
  maxAdvantage: 1.2,
  /** A power surge's extra pops against normal play (bigger bombs touch a few more things). */
  surgePopGain: 0.15,
  /** The golden creature at 180 s is one brought forward (its own clock then waits a full gap): it adds this share of one. */
  goldenShare: 0.25,
  /** One golden creature's worth, plain kills (three bullseye kills popping it, the frenzy's extra over 6 s). */
  goldenKills: 6.5,
} as const;

/** The trail at the top (logical px, portrait / landscape). */
export const TRAIL = {
  pipR: { portrait: 15, landscape: 13 },
  faceR: { portrait: 36, landscape: 30 },
  /** Centre to centre, pips and face. */
  gapPx: { portrait: 50, landscape: 40 },
  /** Its centre below the view's top (portrait: right of the cage's padlock tray; landscape: under the level bar). */
  yPx: { portrait: 362, landscape: 104 },
  /** Its centre's x from the view's centre. */
  xPx: { portrait: 92, landscape: 0 },
  /** A lit pip pops this much, and the face bounces when the last one lights, ms. */
  popMs: 340,
  depth: 44,
} as const;
