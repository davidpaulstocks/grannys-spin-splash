/**
 * The first bosses' stands (docs/GARDEN_QA_2026-12-29.md, round 2: "a strong player beats the boss in about
 * 8 seconds"). His health has gates. A player who reaches one well before its par time meets a STAND: his
 * henchmen close in round him, his health holds at the gate, and each throw that lands knocks one of them
 * off; the last one off (or the par time itself) opens him again. Whoever arrives at par or later, as a
 * newcomer does, never sees one, so the slow fight is exactly as it was. `STAND_ON = false` takes them out.
 */

export const STAND_ON = true;

export const STAND = {
  /** Worlds (1-based) up to this one: the first bosses, which have no guard to slow a strong player. */
  upToWorld: 3,
  /** Health shares he holds at, and the earliest a fight should get past each, ms since he came on (his 1.8 s entrance counted). */
  gates: [
    { share: 0.66, parMs: 10500 },
    { share: 0.33, parMs: 18000 },
    { share: 0.12, parMs: 25500 },
  ],
  /** Reaching a gate less than this early is no stand. */
  graceMs: 1200,
  /** One henchman for each this-many ms early, never fewer or more than these. */
  msPerHit: 800,
  minHits: 3,
  maxHits: 8,
  /** A henchman goes at most once in this long, ms (a fan of bombs is one throw). */
  hitGapMs: 320,
  /** With this many hearts left or fewer there is no stand, and one that is up ends. */
  mercyHearts: 1,
  /** He moves this much faster while they hold. */
  moveScale: 1.3,
} as const;

/** How the henchmen look: size px (a sideways view; upright smaller), the ring they fly, its speed, and their ways in and out. */
export const STAND_LOOK = {
  sizePx: { portrait: 84, landscape: 96 },
  /** The ring's radius as shares of his size, across and down. */
  ring: { x: 0.44, y: 0.36 },
  turnPerS: 2.3,
  inMs: 420,
  fromPx: 620,
  offMs: 700,
  offPx: { x: 460, up: 520, fall: 1500 },
  spinPerS: 11,
  depth: 14,
} as const;
