/**
 * Every number of the stickers (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 4): a small picture
 * that pops where the player is looking, holds half a second, and flies to where that progress lives
 * (or fades). The picture carries the meaning; a word, when there is one, is a shout of at most five
 * letters about the throw (the owner's choice, 2026-12-24). One at a time, rate-limited, never over
 * the aim, a warning or another moment. Logical px and ms.
 */

/** What a sticker can say. */
export type StickerKind = 'stone' | 'wow' | 'nice' | 'chain' | 'cap' | 'super' | 'heart' | 'pro';

/** Where a sticker goes when it has been seen: to the cage (the goal), the hearts, the villain's hoard, or nowhere (it fades). */
export type StickerHome = 'cage' | 'hearts' | 'hoard' | 'none';

export interface StickerSpec {
  /** The picture (`stickerArt.ts`). */
  readonly art: 'stone' | 'star' | 'splash' | 'chain' | 'broken' | 'heart';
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
  pro: { art: 'heart', word: 'PRO!', home: 'hearts', praise: true, waitMs: 2500 },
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
  wordShare: 0.42,
  wordDrop: 0.64,
  /** Over the creatures, under the HUD (the floating words' depth). */
  depth: 60,
  /** A sticker shrinks to this share of itself as it lands at its home. */
  landScale: 0.3,
  /** Five splashes in a row make a Nice. */
  niceRun: 5,
  /** Three waves without a heart lost make a Pro. */
  proWaves: 3,
} as const;
