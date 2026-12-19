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
