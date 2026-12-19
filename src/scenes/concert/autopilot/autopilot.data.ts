/**
 * The autopilot's numbers (Poki playtests, 2026-12-19: about four in ten players leave in the first
 * 10 to 25 seconds with the cursor parked mid-screen and the stream on one instrument). Rules:
 * autopilotRules.ts.
 */

export const AUTOPILOT = {
  /** No pointer, touch or key for this long and the blaster takes over, ms. */
  idleMs: 2500,
  /** The same, while a phone's coach is demonstrating the controls, ms. */
  coachIdleMs: 7000,
  /** A place after the Garden is covered for this long after it opens, ms. */
  earlyPlaceMs: 20_000,
  /** Players who have freed this many places or more are never helped. */
  fewPlaces: 3,
  /** The stream stays on an instrument at least this long, and at most this long, ms. */
  dwellMinMs: 450,
  dwellMaxMs: 1400,
  /** An instrument at this share of full speed (0 to 1) has had enough water for now. */
  fullShare: 0.92,
  /** How quickly the aim glides to its next instrument (1 / s: higher is quicker). */
  glideRate: 9,
  /** The hand's size, how far it rests from the point and how fast it bobs. */
  handScale: 1.1,
  handRest: { x: 70, y: 90 },
  handBobMs: 800,
  /** The "your turn" glint on a hand-back: how long, and its size over the point. */
  glintMs: 700,
  glintScale: 1.6,
  /** In front of the stage, under the teaching hand (240). */
  depth: 236,
} as const;

/** The NEXT ring on the quietest instrument of a newcomer's new place (Poki playtest, 2026-12-19: three of four sat idle 7 to 10 s in the Kitchen). */
export const NEXT_RING = {
  /** It shows for this long after the place is shown, ms. */
  showMs: 12_000,
  /** Radius of the baked ring, its stroke, the margin over the instrument and its depth. */
  radius: 64,
  stroke: 10,
  pad: 14,
  depth: 208,
  /** Pulse: scale swing and period, ms. */
  pulse: 0.12,
  pulseMs: 700,
  /** The word over the ring, and how far above the instrument it sits. */
  label: 'NEXT',
  labelRise: 34,
  /** An instrument at or above this share of full speed is done with. */
  doneShare: 0.9,
  /** The pop of words when the place's first padlock breaks inside the window. */
  popWords: 'NICE!',
} as const;
