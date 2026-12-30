/** The Carnival's readouts on glass (docs/GLASS_UI_2026-12-30.md): sizes and places, logical px on the 8 px grid. */

export const LIVES_GLASS = {
  /** Under the hearts (70 and 71), over the world. */
  depth: 66,
  padX: 12,
  padTop: { landscape: 8, portrait: 12 },
  padBottom: 8,
  /** The coin row under the hearts: its height, the number's size, the coin's and the air between them. */
  rowH: { landscape: 40, portrait: 48 },
  px: { landscape: 34, portrait: 40 },
  coinPx: { landscape: 30, portrait: 34 },
  gapPx: 8,
  /** The coin row's own pill when there are no hearts over it. */
  aloneMinW: 136,
  /** The plate stays away this long at most while the first-ever picture lesson covers the corner. */
  lessonMs: 4000,
} as const;

export const STREAK_GLASS = {
  px: { landscape: 48, portrait: 56 },
  h: { landscape: 64, portrait: 72 },
  /** The pill's middle from the pouch, clear of the launcher's arms and the level ring. */
  at: { landscape: [216, -16], portrait: [226, -72] },
  /** It keeps this far inside the view's side. */
  edgePx: 20,
  swell: 0.28,
} as const;

export const BOSS_GLASS = {
  depth: 66,
  padX: 16,
  padY: 10,
  /** His name's own outline once it stands on glass, px (it was 10 over the bare world). */
  nameStrokePx: 3,
} as const;

export const COUNT_GLASS = {
  /** "7 /12" under the goal bar: the number's size, its pill's height and its drop under the bar. */
  px: { landscape: 30, portrait: 32 },
  h: { landscape: 36, portrait: 40 },
  dropPx: 6,
} as const;
