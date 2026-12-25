/**
 * A level-up shown as what it does, with no words (the owner, 2026-12-25: "blue circles... a fast forward
 * icon... another one that's like a play icon. They don't mean anything"). The power's badge is a picture
 * of the effect on the thing it changes (a small water bomb growing into a big one, a catapult with a
 * lightning bolt firing two bombs at once, a bomb flying through two creatures, a bomb bouncing off a
 * wall, a splash reaching three creatures); it stands for about a second near the top, then dives into
 * Granny's launcher, which flashes, and the next few throws glow gold so the player sees the change in
 * the throw itself. Never over a chain stamp or the FREE THE BAND! banner: it waits, and if it still
 * cannot show it skips the badge and only the launcher lights up. `LEVEL_LITERAL = false` gives the
 * old blue disc with a glyph.
 */

/** The kill switch. */
export const LEVEL_LITERAL = true;

export const LITERAL = {
  /** The badge's radius, logical px (at least 48: a 96 px badge). */
  badgeR: { landscape: 66, portrait: 82 },
  /** Its life: up from the meter, hold, dive into the launcher, ms (together under 1.2 s). */
  flyUpMs: 260,
  holdMs: 560,
  flyDownMs: 300,
  /** Where it stands: centred, this share of the way down from the view's top to the play line (upright lower, clear of the coin plates). */
  spotShare: { landscape: 0.3, portrait: 0.4 },
  /** A chain stamp up: wait this long at most, ms, then play with no badge (stamps come one after another). */
  waitMaxMs: 1500,
  /** The cage's close-up or the FREE THE BAND! banner up: wait this long at most, ms (they end by themselves). */
  sceneWaitMaxMs: 4500,
  /** The launcher's flash and glow after the badge lands in it, ms. */
  auraMs: 1500,
  auraAlpha: 0.75,
  /** The aura's size round the hands, a multiple of the baked glow (radius 120). */
  auraScale: 0.95,
  /** The next this many throws glow gold on their way. */
  echoThrows: 4,
  /** A glowing throw's halo, a multiple of the baked glow per unit of bomb size. */
  haloScale: 0.34,
  haloAlpha: 0.85,
  depth: 79,
} as const;
