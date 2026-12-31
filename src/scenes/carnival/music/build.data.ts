/**
 * Every number of the music's build (docs/CARNIVAL_MUSIC_BUILD_2026-12-23.md): the tune the player plays
 * one splash at a time, and the band that grows while the player plays and thins when they stop.
 * Levels were set from offline renders (`__renderCarnival`) and a live recording of the master; nobody
 * has heard them.
 */

/** The tune: Granny's theme, one note a splash, on the place's lead instrument. */
export const THEME = {
  /** A splash this soon after the last sounded note runs up the scale instead (a cascade, a double tap), ms. */
  runGapMs: 420,
  /** A run climbs at most this many scale steps above the tune's last note, then rings its top. */
  runRungs: 7,
  /** The note lands on a grid this fine or finer (a whole number of parts of a step), so it is never more than this plus the cue lead late, s. */
  gridMaxS: 0.045,
  /** Two notes no closer than this (a formation's patter is still every note), and at most `perBar` in a bar. */
  minGapS: 0.06,
  perBar: 12,
  /** Where the tune sits: the lead's own floor, kept in a register a phone's speaker plays well (MIDI). */
  floorMin: 60,
  floorMax: 69,
  /** The lead instrument's level; a held one is held for the note's written length, kept between these (s). */
  gain: 0.62,
  holdMinS: 0.2,
  holdMaxS: 0.75,
  /** The splash's own voice (pluck, tap, chime, knock) doubles the note at this share of its level, an octave up when it fits. */
  doubleShare: 0.55,
  doubleTop: 96,
  /** The top of a run rings the band's ting at this level. */
  topTing: 0.16,
  /** A struck lead (a kalimba, a steel pan) carries less sustain than a held one: lifted this much. */
  struckLift: 1.25,
} as const;

/** What counts as a melody when choosing the place's lead: written in scale degrees, above the bass, long enough to be a tune. */
export const LEAD = { minFloor: 45, minNotes: 16, minDistinct: 4 } as const;

/**
 * The band in layers: the accompaniment (the line-up without the lead and the seats held back for the burst)
 * in groups of these sizes. Every bar in which something was splashed brings one more layer in on the next
 * bar line (two after a rush of `rushHits` splashes); a bar with no splash keeps `keep[0]` of the layers above
 * the floor, the next `keep[1]` (so within two or three bars of the last splash only the kept layers play).
 * Each wave cleared keeps one more layer for the world, but never the top `liveOnly`: those always need the player.
 */
export const LAYERS = {
  sizes: [2, 2, 2, 3, 3, 4, 4] as readonly number[],
  rushHits: 4,
  keep: [0.5, 0] as readonly number[],
  liveOnly: 2,
  /** The boss's first phase plays this many layers; the second at least one more and `bossMidShare` of them. */
  bossOpening: 2,
  bossMidShare: 0.6,
  /** A bar is taken as reached this long before its downbeat, so a joining layer plays the downbeat (the band is scheduled ahead), s. */
  barLeadS: 0.2,
  /** The entrance on the bar line as a layer joins: the band's shimmer and a soft cymbal swell, on the clear channel. */
  shimmer: 0.34,
  swell: 0.12,
} as const;

/**
 * How bright the band is (the room's tone control, 0 to 1): a phone's speaker plays little but the middle, so the
 * band opens from `floor` and brightens with the share of it playing, up to `top`, which stays under the finale's
 * mark (2/3, where the orchestra adds the finale lines: the boss's last phase); the burst opens all the way.
 */
export const BRIGHT = { floor: 0.35, span: 0.36, top: 0.65 } as const;

/**
 * The band's baseline (docs/MUSIC_COMPLETENESS_2026-12-31.md): a world no longer opens bare. The band plays
 * this share of its layers (rounded up, the top layer always left to the player) from the first bars, coming in
 * one layer a bar so the opening is not a wall; what is splashed adds the top layer, the instruments hit, the
 * ornaments, the brightness and the burst. A handheld plays a smaller share (its band is capped at ten seats).
 * `FULL_BAND_ENABLED` is the kill switch (`?fullband=0` in a test-link build turns it off too).
 */
export const FULL_BAND = { share: 0.75, lowPowerShare: 0.6 } as const;
export const FULL_BAND_ENABLED = true;
