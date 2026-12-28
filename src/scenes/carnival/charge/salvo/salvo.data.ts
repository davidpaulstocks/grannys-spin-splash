/**
 * A charged release as MY BOMBS, BIGGER AND MORE (the owner: the blast "changed from projectiles to
 * something else and a little bit less powerful... make sure that it feels like an upgrade"). Letting go
 * of a charge throws a salvo of the very bomb in the pouch, more and bigger with the charge; the old
 * water jet stays as a faint wash behind it. Looks only: what pops, what it pays and what a boss loses
 * are `charge.data.ts`'s. `BLAST_SALVO_ON = false` brings the jet back as it was.
 */

/** The kill switch. */
export const BLAST_SALVO_ON = true;

export const SALVO = {
  /** Charge share, bombs, bombs on a phone, size against a normal throw's bomb (straight lines between). */
  steps: [
    { share: 0.12, count: 2, low: 2, size: 1.2 },
    { share: 0.5, count: 6, low: 4, size: 1.5 },
    { share: 1, count: 10, low: 6, size: 1.8 },
  ],
  /** The lead bomb is this much bigger again: it is the one that was swelling in the pouch. */
  leadMul: 1.15,
  /** One bomb leaves this long after the last, ms (a phone throws fewer, a little further apart). */
  staggerMs: 34,
  staggerLowMs: 40,
  /** A normal bomb counts as at least this radius, px: about a well pulled throw's (a rapid launcher's beads would make a thin salvo). */
  minBaseR: 38,
  /** No bomb of a salvo is drawn bigger than this where it lands, px. */
  maxR: 82,
  /** Nor longer than this where it lands, px (a painted rocket is long for its width). */
  maxLongPx: 250,
  /** On a sideways screen, which is only 720 px tall, they are this much smaller. */
  sidewaysSize: 0.86,
  /** A bomb is never in the air for less than this, ms, so the eye can follow it. */
  minFlyMs: 110,
  /** Flight of a bomb with nothing to hit, ms, from the shortest way to the longest. */
  flyMs: [160, 300],
  /**
   * When things pop: `leadMs` after the release at the muzzle, `leadMs + spanMs` at the far end, so the
   * bombs are seen to do it (the last pop is within `BLAST.sweepMs` + 120 ms of the release).
   */
  popLeadMs: 62,
  popSpanMs: 226,
  /** Bombs with nothing to hit land between these shares of the way, spread over this share of the fan. */
  laneReach: [0.7, 0.97],
  laneSpread: 0.95,
  /** The fan is never narrower than this half angle, rad, at no charge and at FULL. */
  minHalfAngle: [0.08, 0.24],
  /** Each path bows out to the side by this share of its length, px capped. */
  bowShare: 0.06,
  bowMaxPx: 36,
} as const;

/** How the bombs are drawn. */
export const SALVO_LOOK = {
  /** With the thrown bombs (45); the lead bomb starts over the launcher (its pouch is at 70). */
  depth: 45.2,
  leadDepth: 71.5,
  /** Up to this share of its way the lead bomb is still over the launcher. */
  leadOver: 0.16,
  /** The jelly wobble in flight: how far, how fast (rad per ms); the rock about the line (rad). */
  wobble: 0.13,
  wobbleRate: 0.036,
  stretch: 1.12,
  rock: 0.1,
  /** The trail: its length and width in the bomb's own radii, its alpha, and how white the blaster's colour is washed for it. */
  wakeLenR: 5,
  wakeWidthR: 1.7,
  /** It starts this far behind the bomb's middle, in radii. */
  wakeBackR: 0.7,
  wakeAlpha: 0.85,
  trailWhite: 0.6,
  /** Beads of water shed by each bomb, off phones and on them. */
  beads: 3,
  beadsLow: 1,
  beadMs: 300,
  /** The splash where one lands, as a normal bomb's size (`WaterFx.burst`). */
  splashSize: 1.5,
} as const;

/** What is left of the jet behind a salvo: shares of today's alpha, width, length and extras. */
export const SALVO_WASH = {
  alpha: 0.35,
  width: 0.7,
  length: 0.85,
  /** Ripples, edge drops, flecks and foam: this share of them. */
  extras: 0.35,
} as const;

/** The balloon in the pouch swells with the pressure: this much bigger at FULL, and how it throbs there. */
export const POUCH_SWELL = {
  grow: 0.85,
  ease: 0.8,
  throb: 0.07,
  throbRate: 0.02,
  /** Its glow and white core are dimmed to this share, so the balloon itself is what is seen. */
  glow: 0.45,
} as const;
