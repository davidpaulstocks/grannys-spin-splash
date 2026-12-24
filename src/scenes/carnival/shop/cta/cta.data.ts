/**
 * Every number of the big buy button (the owner, 2026-12-24: "when a gun becomes affordable, we need a
 * bigger call to action... the button is too small in the top right to get them to tap it"). Sizes in
 * logical px: an upright 414 x 896 phone shows one as 0.575 CSS px, so the upright card is drawn bigger.
 */

export const CTA = {
  /** The card's size (its whole face is the button). */
  w: { portrait: 188, landscape: 150 },
  h: { portrait: 212, landscape: 170 },
  /** The size the card is baked at (the bigger of the two). */
  bakeW: 188,
  bakeH: 212,
  /** Corner radius and the Ink rim at the baked size. */
  radius: 30,
  rimPx: 8,
  /** The green price pill at the card's foot, a share of the card's height, and the coin in it. */
  pillShare: 0.27,
  coinShare: 0.62,
  /** The launcher's picture fills this share of the card's width. */
  pictureShare: 0.74,
  /** Its gap under the HUD and from the view's right edge. */
  belowHudPx: 20,
  sidePx: 24,
  /** Never this close to the play line (the sling's band starts there). */
  aboveLinePx: 16,
  /** A creature behind it: it turns see-through (still pressable), so it never hides something to shoot. */
  behindAlpha: 0.5,
  duckAlpha: 0.2,
  /** The stage must be free this long before it first shows (after an unlock moment, a sticker, a warning). */
  settleMs: 700,
  /** After a tap bought one, the next one's card waits this much longer once the stage is free (the name and the power chip). */
  afterBuyMs: 1800,
  /** Shown and not tapped this long: let go for this launcher in this world, and the bar opens by itself as before. */
  ignoreMs: 20000,
  /** While ignored it nudges (a bounce and a note) this often. */
  nudgeEveryMs: 6000,
  /** The entrance pop and the exit fade, ms. */
  popMs: 420,
  fadeMs: 200,
  /** It breathes: this fast and this much; the glow behind it follows. */
  pulseHz: 1.6,
  pulse: 0.06,
  /** A tap counts if it lifts within this of the card. */
  liftSlackPx: 28,
  /** Over the world and its creatures, under the hearts (71) and the big shout (72). */
  depth: 70,
} as const;
