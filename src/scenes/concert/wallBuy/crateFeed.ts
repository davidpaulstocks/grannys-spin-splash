/** What the buy bar tells the crate and its progress icon (pure): the crate is open only while it can be opened right now. */

import { crateHintShare, crateOpenable, type CrateOpenInputs } from '../concertRules';
import type { CrateState } from './CrateBuy';

export interface CrateFeedInputs {
  readonly gunId: string | null;
  /** The next blaster's price, null when none is left. */
  readonly price: number | null;
  readonly coins: number;
  /** The disclosure rules let the blaster show (`buyBarShown`, paced). */
  readonly shown: boolean;
  readonly paused: boolean;
  readonly pauseShare: number;
  /** A purchase is in flight. */
  readonly busy: boolean;
  /** The place is complete, a climax or the bus is on, or the scene is leaving. */
  readonly placeEnd: boolean;
  readonly mouse: boolean;
}

/** The crate's state and the share the small icon shows (null: no icon). */
export function crateFeed(i: CrateFeedInputs): { state: CrateState; hint: number | null } {
  const gate: CrateOpenInputs = {
    coins: i.coins,
    price: i.price,
    paused: i.paused,
    blockedByPlaceEnd: i.placeEnd,
  };
  const open = i.shown && crateOpenable(gate);
  const price = i.price ?? 0;
  return {
    hint: open ? null : crateHintShare(gate),
    state: {
      open,
      ready: open && !i.busy,
      paused: false,
      pauseShare: i.pauseShare,
      gunId: i.gunId,
      price,
      held: price > 0 ? i.coins / price : 0,
      mouse: i.mouse,
    },
  };
}
