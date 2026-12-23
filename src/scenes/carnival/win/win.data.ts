/**
 * Every number of the Carnival's end-of-place moment (docs/CARNIVAL_WIN_MOMENT.md; factor `win`):
 * the freed singer is won, photographed and stood in the band; a card of the painted map shows the
 * bus drive on to the next place, where the next villain waits with the next singer in a cage; the
 * card is flown into and the next world begins. It never waits for a press, and a press skips it.
 */

/** The beats, ms from the moment's first frame. The whole of it is under 3.5 s. */
export const WIN = {
  totalMs: 3350,
  /** The cage's burst is held this long before the moment begins (it was 3,600 ms before the moment existed). */
  burstHoldMs: 1400,
  /** The singer swells from the cage's place to the middle. */
  popMs: 380,
  /** When each of the three stars lands over its head. */
  starAtMs: [240, 360, 480],
  /** The round's coins count up beside it. */
  tallyFromMs: 150,
  tallyToMs: 850,
  /** The flashbulb: the singer becomes a sticker. */
  snapAtMs: 700,
  flashMs: 240,
  /** The sticker flies to its place in the band, and lands (the stamp). */
  flyAtMs: 860,
  flyMs: 420,
  /** The map card slides in. */
  cardInMs: 380,
  /** The next villain rises behind the next place with the caged singer. */
  villainAtMs: 950,
  villainPopMs: 300,
  /** Colour floods the place just freed, from the stamp. */
  bloomMs: 450,
  /** The bus drives to the next place. */
  busAtMs: 1450,
  busMs: 950,
  /** The card is flown into: it swells from the next place until that world fills the screen. */
  diveAtMs: 2500,
  diveMs: 850,
  /** A press before this is the last shot's own, not a skip; a skipped moment's dive takes this long. */
  skipGuardMs: 300,
  skipDiveMs: 450,
  /** The band row leaves over this long as the dive starts. */
  rowOutMs: 280,
} as const;

/** When the sticker lands in the band. */
export const STAMP_AT_MS = WIN.flyAtMs + WIN.flyMs;

/** The band: how many places there are, and how many singers a row shows. */
export const BAND = {
  total: 25,
  /** Upright: one row above the launcher (and the counter in a seventh place). Sideways: two groups either side of it. */
  portraitSlots: 6,
  sideSlots: 3,
  /** The singers already freed that stand before the new one. */
  lead: 3,
} as const;

/** Stars for a place: three, less one for each time its villain won a round of the fight (never under one). */
export const STARS = { most: 3, least: 1 } as const;

/** Depths: everything sits under Granny's launcher (40) and the HUD (70), over the world and its effects (30). */
export const WIN_DEPTH = {
  dim: 31,
  rays: 32,
  card: 33,
  world: 34,
  tint: 35,
  row: 36,
  hero: 37,
  fx: 38,
  flash: 99,
} as const;

/** Looks. */
export const WIN_LOOK = {
  dimAlpha: 0.62,
  /** The sticker's white edge, as a share of the picture. */
  stickerEdge: 0.07,
  /** A singer not yet freed is this dark and this solid. */
  shadeAlpha: 0.42,
  nextAlpha: 0.78,
  /** The singer just won is a faint shadow in its place until its sticker lands there (never an empty card). */
  waitAlpha: 0.26,
  /** The colour brush: the radius of the flood round a freed place and of the bus's trail, as shares of the card's width. */
  bloomShare: 0.2,
  trailShare: 0.1,
  /** The bus's length and the villain's height, as shares of the card's height. */
  busShare: 0.27,
  villainShare: 0.4,
  cageShare: 0.24,
  /** The bus sets off from beside the place just freed and pulls up short of the next (shares of the road). */
  busFrom: 0.1,
  busTo: 0.82,
  /** The dive ends with the card this many times its size. */
  diveZoom: 6,
  /** The sky's menace a world opens under (the cold open's own tint): the last frame of the dive wears it too. */
  openTint: 0xff8a3d,
  openAlpha: 0.24,
} as const;

/** How long into a world the moment's pictures are fetched (the world's own, and the next backdrop, go first), ms. */
export const WIN_PREFETCH_MS = 5200;
