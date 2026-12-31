/**
 * The duel's marks, with no new event name (the budget is full at 115). Poki's table already has the fight:
 * `<garden|kitchen|workshop>/boss-1/start` and `complete`, `garden/boss-1/fail` for a knock-out and
 * `jeo/ko/<bucket>` everywhere. Which try it was and how many throws went back are one console line a
 * try, which a playtest recording keeps in its data file, as the other `[pft]` lines do.
 */

export interface DuelTally {
  readonly place: string;
  /** 1 for the first try at this boss. */
  readonly attempt: number;
  readonly asked: number;
  readonly returned: number;
  readonly perfect: number;
  /** Blows that reached Granny. */
  readonly landed: number;
  readonly windows: number;
  readonly won: boolean;
}

export const duelLine = (t: DuelTally): string =>
  `[pft] duel ${t.place} try ${t.attempt} ${t.won ? 'won' : 'lost'}: asked ${t.asked}, returned ${t.returned} (${t.perfect} perfect), landed ${t.landed}, windows ${t.windows}`;

/** A try at a duel is over (the boss is beaten or gone, or Granny was knocked out). */
export function duelTried(t: DuelTally): void {
  console.info(duelLine(t));
}
