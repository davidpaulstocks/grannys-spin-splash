/**
 * PICK (docs/UPLIFT_2026-12-25.md, bet 3): from the second launcher hand-over of a session on, two
 * painted launchers are offered and the player takes one. Every number and the kill switch live here.
 *
 * Rebuilt 2026-12-25 after the owner's play ("players are tapping all the time... I just tapped on the
 * screen and then they vanished, and one was picked automatically"): presses are ignored for a grace
 * after the cards rise, a choice is a press that begins after the grace on a card and lets go on the same
 * card, presses anywhere else do nothing, and the clock waits 8 s with a bar that drains.
 */

/** Kill switch: false gives the automatic hand-over of 24 December exactly (`offerPick` calls through). */
export const PICK_ON = true;

export const PICK = {
  /** The world runs at this speed while the cards are up (not stopped: the water and the band go on). */
  slowScale: 0.2,
  /** The first hand-over of a session is never a pick: this many go through before the first offer. */
  freeHandovers: 1,
  /** With no choice the left card is taken after this long, ms. */
  autoMs: 8000,
  /**
   * Every press for this long after the cards rise is ignored, and a choosing press must also begin
   * after it: a player tapping away at creatures keeps tapping for a beat after the cards appear.
   */
  graceMs: 700,
  /** How far outside a card's box a press still counts as on it, logical px (a finger is wide). */
  slopPx: 10,
  /** The cards spring in (staggered by `staggerMs`) over this long, ms; the wash and rays fade in over `washMs`. */
  enterMs: 420,
  staggerMs: 90,
  washMs: 260,
  /** The dim wash over the world while the cards are up. */
  washAlpha: 0.62,
  /** Idle: the cards bob this many px, this many times a second (out of step with each other). */
  bobPx: 6,
  bobHz: 0.55,
  /** The cards lean this much (radians) as they arrive, and rest leaning a hair. */
  enterTilt: 0.22,
  restTilt: 0.03,
  /** Pressed down on a card: it sinks to this scale until let go. */
  pressScale: 0.94,
  /** The chosen card swells to this and flashes for `swellMs`, then flies to her hands in `flyMs`. */
  swellScale: 1.14,
  swellMs: 170,
  flyMs: 380,
  /** The card it flies as ends this share of its size (it becomes the launcher in her hands). */
  flyEndScale: 0.32,
  /** The card not taken breaks into this many shards (fewer in light mode) and falls away over `shatterMs`. */
  shards: 10,
  shardsLight: 4,
  shatterMs: 520,
  /** From the flight's start, the world's speed eases from `slowScale` back to full over this long, ms. */
  easeOutMs: 650,
  /** The quick NEW pop over her hands as it lands. */
  newPopMs: 700,
  /** The pointing hand (first pick of a session only) starts this long after the cards rise, ms. */
  handAtMs: 750,
  /** Card size, logical px: design sizes, shrunk to fit the space between the HUD and the play line. */
  cardW: { portrait: 300, landscape: 264 },
  cardH: { portrait: 420, landscape: 372 },
  /** The gap between the cards, and the smallest card height allowed before they shrink no more. */
  gap: { portrait: 36, landscape: 56 },
  minCardH: 300,
  /** Air kept between a card and any HUD box, logical px. */
  hudAir: 12,
  /** The cards may reach this share of the view's height below the play line (the launcher is dimmed). */
  belowPlayLine: 0.05,
  /** The draining bar under the cards (logical px). */
  timerW: 340,
  timerH: 14,
  timerGap: 26,
  /** Sparkles round the cards (none in light mode). */
  sparkles: 10,
  /** Drawn over the wall, under nothing. */
  depth: 9000,
} as const;
