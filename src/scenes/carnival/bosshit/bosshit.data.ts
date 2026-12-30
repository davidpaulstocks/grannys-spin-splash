/**
 * The boss's blow and the boss's hearts (docs/GARDEN_BOSSHIT_2026-12-29.md). Owner: "when the Scarecrow
 * lunges towards you, you don't take obvious damage... hit you... the fist smashes towards you, then you
 * feel a shake, and you obviously lose a heart" and "would it be better for the boss to have hearts as
 * well?". Every number of both is here; the rules are pure (`bossHitRules.ts`).
 */

/** Kill switch for the fist, the telegraph and the heart-loss moment (`?bosshit=0` where test links work). */
export const BOSSHIT_ON = true;
/** Kill switch for the boss's row of hearts in place of its bar (`?bossheart=0` brings the bar back). */
export const BOSSHEARTS_ON = true;
/** Kill switch for the new throw (the boss hurls its own painted thing on a dotted arc, no pole or glove); off brings the glove back (`?bossatk=0` where test links work). */
export const BOSSATK_ON = true;
export const BOSSATK_PARAM = 'bossatk';
export const BOSSHIT_PARAM = 'bosshit';
export const BOSSHEART_PARAM = 'bossheart';

/** The fist that smashes in, and the sleeve behind it. */
export const FIST = {
  /** Its width at the play line, px (the loom doubles it by the floor). */
  px: 104,
  /** The sleeve's width against the fist's. */
  sleeveShare: 0.4,
  /** The motion lines behind it: longest, in fist widths, and the speed (px/s) at which they are full. */
  smearLen: 2.4,
  smearFullSpeed: 900,
  depth: 45.6,
  sleeveDepth: 45.4,
  smearDepth: 45.2,
  cap: 3,
} as const;

/** The warning: a red ring on the ground where the blow will land, and the crows that scatter as he rears back. */
export const WARN = {
  ringHalfW: 110,
  ringHalfH: 44,
  depth: 40.5,
  pulseMs: 260,
  minAlpha: 0.35,
  crows: 5,
  crowMs: 760,
  crowPx: 46,
  crowDepth: 44,
  /** The rising sting as he rears back: its pitch range and length. */
  stingS: 0.34,
} as const;

/** What the blow does on impact, beside the damage feel's own shake, edge and hit-stop. */
export const BLOW = {
  /** A red-orange flash over the whole picture, peak alpha and length (a light one on a slow phone), ms. */
  flashAlpha: 0.34,
  flashLowAlpha: 0.2,
  flashMs: 300,
  /** The comic burst at Granny's hands: its width px, life ms. */
  powPx: 280,
  powMs: 520,
  /** Straw and feathers: pieces, their life ms and how far they fly, px. */
  pieces: 16,
  lowPieces: 8,
  pieceMs: 760,
  pieceReach: 280,
  /** The world slows for a beat (ms) after the hit-stop. */
  slowMs: 230,
  /** The heart that is lost swells at the middle of the screen, cracks, and falls. */
  pop: { swellMs: 300, holdMs: 110, crackMs: 200, fallMs: 560, px: 170, fallPx: 360, depth: 80 },
  /** The boss's cackle after a hit lands: a short laugh. */
  cackleDelayMs: 280,
  /** Everything above is a smaller version for a hit from another source (a minion), as a share. */
  minionShare: 0.85,
} as const;

/** The boss's hearts: an equal slice of its health each, half hearts for a part slice. */
export const BOSSHEARTS = {
  count: 6,
  sizePx: { portrait: 30, landscape: 34 },
  gapPx: 6,
  /** The badge at the start of the row (a straw hat on purple), px across. */
  badgePx: 40,
  depth: 71,
  gold: 0xffc93c,
  purple: 0x7b4bb7,
  /** Pop of a lost half: shards, the row's small shake (px, ms), and the delay between the hearts of a cascade, ms. */
  shards: 6,
  shakePx: 5,
  shakeMs: 240,
  cascadeMs: 110,
  /** The last heart pulses at this period, ms. */
  pulseMs: 520,
  /** A defeat: the hearts are gone and the badge swells and fades over this long, ms. */
  defeatMs: 700,
} as const;
