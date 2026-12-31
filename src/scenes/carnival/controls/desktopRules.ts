/** Pure rules of the desktop first-minute help (P6): when the demonstration throw goes and when the mouse-button picture shows. */

/** No press for this long and the picture of the mouse button starts to pulse at the cursor. */
export const HINT_IDLE_MS = 2000;
/** The picture stops coming back once the player has pressed this many times: they know. */
export const HINT_MAX_PRESSES = 6;
/** The held-down picture (how to hold the button) shows once, after this many clicks, for this long. */
export const HOLD_HINT_AFTER_CLICKS = 3;
export const HOLD_HINT_MS = 2600;
/** The demonstration shot waits this long after the first movement so the cursor has settled on something. */
export const DEMO_SETTLE_MS = 120;

export interface DemoGate {
  /** Already thrown once this session. */
  readonly done: boolean;
  /** The player has thrown a real shot already. */
  readonly ownShots: number;
  /** ms since the mouse first moved over the game (negative: it has not). */
  readonly sinceMoveMs: number;
  readonly playing: boolean;
  readonly coldOpen: boolean;
  readonly atStage: boolean;
  readonly hidden: boolean;
}

/**
 * The first-move demonstration throw. OFF (the owner, 2026-12-31: a throw must always be the player's own press): the mouse-button
 * hint still shows. `true` restores the old shot.
 */
export const DEMO_SHOT_ON = false;

/** Whether the game throws one demonstration shot now (never tells Poki that play began). */
export function demoDue(g: DemoGate): boolean {
  return (
    !g.done &&
    g.ownShots === 0 &&
    g.sinceMoveMs >= DEMO_SETTLE_MS &&
    g.playing &&
    !g.coldOpen &&
    g.atStage &&
    !g.hidden
  );
}

/** Whether the pulsing mouse-button picture shows: no press for `idleMs`, and the player is not yet practised. */
export function hintDue(idleMs: number, presses: number, playing: boolean): boolean {
  return playing && idleMs >= HINT_IDLE_MS && presses < HINT_MAX_PRESSES;
}

/** Whether the held-down picture shows: a few clicks and never a hold, once. */
export function holdHintDue(clicks: number, holds: number, shown: boolean): boolean {
  return !shown && clicks >= HOLD_HINT_AFTER_CLICKS && holds === 0;
}
