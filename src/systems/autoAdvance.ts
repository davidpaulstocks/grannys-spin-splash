/**
 * How the journey flows on by itself (pure, unit-tested). Poki's recordings of real newcomers
 * showed that players leave at any pause that waits for a press, so the end-of-show card goes on to the map
 * on its own, with a closing bar showing what is about to happen; a press goes at once. The map
 * then waits: the owner found that no one ever chose a blaster or a place, so the next show starts
 * only when the player presses play or taps the place. Commercial breaks have no pacing here at
 * all (Poki lists internal ad timers as an anti-pattern and paces them itself): `AdManager` signals
 * every natural stop except a session's first entry.
 */

/** The end card of a show that passed the place goes on this long after its last element lands, ms. */
export const END_CARD_AUTO_MS = 1500;
/** The end card of a show that did not pass the place ("Almost!") replays it after this long, ms. */
export const NO_STAR_AUTO_MS = 3000;
/** Where an Encore offer is shown, its button is on screen this long before the countdown begins, ms. */
export const ENCORE_VISIBLE_MS = 3000;
/** A BUY offer on an "Almost!" card holds the replay this long (ms) before the countdown begins, so a child can see it and press it; on a passed place's card it holds nothing. */
export const OFFER_VISIBLE_MS = 6000;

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
