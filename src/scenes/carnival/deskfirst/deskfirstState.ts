/** Whether the mouse player's clicking hand runs this world: while it does, the other hints for an idle player stand aside (no Phaser). */

interface Spot {
  readonly x: number;
  readonly y: number;
}

let owns = false;
let spot: Spot | null = null;

/** `at`: the creature the hand is on now, or null while it is away. */
export function setDeskfirst(on: boolean, at: Spot | null): void {
  owns = on;
  spot = at;
}
/** The lesson runs: the idle ring and the pull hand's return leave the player to it. */
export const deskOwnsHints = (): boolean => owns;
/** The hand is on the screen now: no second picture of a mouse at the cursor. */
export const deskHandShowing = (): boolean => spot !== null;
/** Where a click on the grass or beside the launcher goes while the hand is up: to the hand's creature (it used to do nothing). */
export const deskClickSpot = (): Spot | null => spot;
/** The scene event that asks the mouse's scheme for one free throw at a point. */
export const DESK_ASSIST = 'deskfirst-assist';
