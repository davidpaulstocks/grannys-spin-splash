/**
 * How the journey flows on by itself (pure, unit-tested). Poki's recordings of real newcomers
 * showed that players leave at any pause that waits for a press, so the end-of-show card, the map
 * and the next show follow one another on their own, with a closing bar showing what is about to
 * happen; a press goes at once, and on the map any touch takes control. A commercial break is
 * never asked for on an automatic start, and on a start the player presses only once the session
 * has had enough play.
 */

/** The end card of a show that passed the place goes on this long after its last element lands, ms. */
export const END_CARD_AUTO_MS = 1500;
/** The end card of a show that did not pass the place ("Almost!") replays it after this long, ms. */
export const NO_STAR_AUTO_MS = 3000;
/** Where an Encore offer is shown, its button is on screen this long before the countdown begins, ms. */
export const ENCORE_VISIBLE_MS = 3000;
/** A BUY offer on an "Almost!" card holds the replay this long (ms) before the countdown begins, so a child can see it and press it; on a passed place's card it holds nothing. */
export const OFFER_VISIBLE_MS = 6000;
/** On the map, after Granny has arrived at the next place, its show starts after this long, ms. */
export const MAP_AUTO_START_MS = 700;

/** A commercial break is asked for (on a start the player pressed) only after this many shows have finished in a session... */
export const MIN_SHOWS_BEFORE_BREAK = 3;
/** ...and this long after the session's first `gameplayStart`, ms. */
export const MIN_MS_BEFORE_BREAK = 150_000;

/** How an end card's countdown runs: wait `delayMs` after the card is up (or after its chest has landed), then count down `runMs`. */
export interface EndCountdown {
  readonly delayMs: number;
  readonly runMs: number;
}

/** The countdown of an end card, with or without an Encore or a BUY offer: a passed place goes on quickly, an "Almost!" replays after a longer beat. */
export function endCountdown(almost: boolean, encore: boolean, offer = false): EndCountdown {
  // A winning run never waits (Poki's fit test: 44% of players who won the first show left before
  // the second began), so a BUY offer holds only the "Almost!" card, where the player has stopped.
  return {
    delayMs: Math.max(encore ? ENCORE_VISIBLE_MS : 0, almost && offer ? OFFER_VISIBLE_MS : 0),
    runMs: almost ? NO_STAR_AUTO_MS : END_CARD_AUTO_MS,
  };
}

/** Whether a commercial break may be asked for before a show the player pressed play on. `msSinceFirstStart` is null before any gameplay has started. */
export function breakAllowed(showsFinished: number, msSinceFirstStart: number | null): boolean {
  return (
    showsFinished >= MIN_SHOWS_BEFORE_BREAK &&
    msSinceFirstStart !== null &&
    msSinceFirstStart >= MIN_MS_BEFORE_BREAK
  );
}
