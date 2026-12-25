/**
 * Every number of the stickers (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 4): a small picture
 * that pops where the player is looking, holds half a second, and flies to where that progress lives
 * (or fades). The picture carries the meaning; a word, when there is one, is a shout of at most five
 * letters about the throw (the owner's choice, 2026-12-24). One at a time, rate-limited, never over
 * the aim, a warning or another moment. Logical px and ms.
 */

/** What a sticker can say: the moment it marks (`toastPool.data.ts` holds the designs each may wear). */
export type StickerKind =
  | 'stone'
  | 'wow'
  | 'nice'
  | 'chain'
  | 'cap'
  | 'super'
  | 'heart'
  | 'pro'
  | 'launcher'
  | 'boss';

/**
 * A sticker's picture (`stickerArt.ts`, icons in `stickerIcons.ts` and `stickerIcons2.ts`); `word` is
 * a typographic sticker, the shout alone on a big slab.
 */
export type StickerArt =
  | 'stone'
  | 'star'
  | 'splash'
  | 'chain'
  | 'broken'
  | 'heart'
  | 'medal'
  | 'trophy'
  | 'flag'
  | 'crown'
  | 'coins'
  | 'shout'
  | 'word';

/** Where a sticker goes when it has been seen: to the cage (the goal), the hearts, the villain's hoard, or nowhere (it fades). */
export type StickerHome = 'cage' | 'hearts' | 'hoard' | 'none';

export interface StickerSpec {
  /** The classic picture (the first design in its pool, `toastPool.data.ts`). */
  readonly art: StickerArt;
  /** The shout under it (none: picture only). At most five letters. */
  readonly word: string | null;
  readonly home: StickerHome;
  /** Praise counts against the longer praise gap. */
  readonly praise: boolean;
  /** How long it may wait for a free stage before it is dropped, ms. */
  readonly waitMs: number;
}

export const STICKERS: Readonly<Record<StickerKind, StickerSpec>> = {
  /** A wave cleared: a gold stepping stone with a tick, flown to the cage (each wave is a step toward the singer). */
  stone: { art: 'stone', word: null, home: 'cage', praise: false, waitMs: 2500 },
  /** A wave cleared without a miss: the stone, with a shout. */
  wow: { art: 'star', word: 'WOW!', home: 'cage', praise: true, waitMs: 2500 },
  /** Five throws in a row that each splashed something. */
  nice: { art: 'splash', word: 'NICE!', home: 'none', praise: true, waitMs: 1500 },
  /** The session's first chain of three. */
  chain: { art: 'chain', word: 'COOL!', home: 'none', praise: true, waitMs: 3000 },
  /** A chain as long as this screen allows (once a world). */
  cap: { art: 'chain', word: 'GREAT!', home: 'none', praise: true, waitMs: 3000 },
  /** A link of the villain's hoard snapped: a third of his health is gone. */
  super: { art: 'broken', word: 'SUPER!', home: 'hoard', praise: false, waitMs: 1200 },
  /** A heart won back. */
  heart: { art: 'heart', word: null, home: 'hearts', praise: false, waitMs: 2000 },
  /** Three waves in a world cleared without losing a heart (once a world). */
  pro: { art: 'medal', word: 'PRO!', home: 'hearts', praise: true, waitMs: 2500 },
  /** A launcher bought (it waits for the unlock moment to finish). */
  launcher: { art: 'trophy', word: null, home: 'none', praise: false, waitMs: 6000 },
  /** The villain beaten: kept for the end-of-boss card (the win moment owns the screen in play, so it never gets the stage there). */
  boss: { art: 'trophy', word: null, home: 'none', praise: false, waitMs: 1500 },
};

export const STICKER = {
  /** At least this long between any two stickers, ms. */
  gapMs: 2500,
  /** At least this long between two praise stickers, ms. */
  praiseGapMs: 6000,
  /** None in a world's first seconds, ms. */
  worldQuietMs: 3000,
  /** None this soon after a chain link's counter (the chain has its own celebration), ms. */
  afterChainMs: 1500,
  /** In (a spring that overshoots and settles), hold and out, ms. */
  inMs: 320,
  holdMs: 650,
  flyMs: 320,
  fadeMs: 200,
  /** It springs in from this share of its size. */
  fromScale: 0.35,
  /** It settles at this tilt, radians (the side alternates). */
  tilt: 0.09,
  /** Its height, px, upright and sideways. */
  hPx: { portrait: 150, landscape: 130 },
  /** It stands this far down the play area (a share), on the side away from the aim, and never closer to the reticle than this, px. */
  downShare: 0.22,
  sideShare: 0.27,
  aimClearPx: 120,
  /** The word's height as a share of the sticker's, and how far below the picture's middle it sits (a share of the height). */
  wordShare: 0.46,
  wordDrop: 0.66,
  /** A word plate is at most this share of the screen's width, and stays this far inside its edges, px. */
  maxWordShare: 0.86,
  edgePx: 12,
  /** A painted picture is shown this much taller than a drawn badge (it has no border margin of its own to spare). */
  paintedGrow: 1.12,
  /** A typographic sticker's word, a share of the sticker's height (it is the whole sticker). */
  bigWordShare: 0.5,
  /** The shine sweeps across in this long, starting this far into the hold, ms. */
  shineMs: 360,
  shineAtMs: 90,
  /** Over the HUD's top strip, on its award ribbon (`stickerBanner.ts`): an award, not a thing in play. */
  depth: 89,
  /** A sticker shrinks to this share of itself as it lands at its home. */
  landScale: 0.3,
  /** Five splashes in a row make a Nice. */
  niceRun: 5,
  /** Three waves without a heart lost make a Pro. */
  proWaves: 3,
} as const;
