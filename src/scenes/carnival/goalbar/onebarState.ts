/** What the prize slot's chest needs from the launcher shop's bar and the goal bar (no engine, so tests can set it). */

export const slotState = {
  /** 1 shown, 0 stepped aside. */
  fade: 0,
  /** How full the saving is (0 to 1). */
  share: 0,
  /** The launcher was just handed over: ms of the chest standing open. */
  openMs: 0,
  /** Padlocks that have hopped the chest. */
  hops: 0,
  /** The first-ever lesson has the slot (the ring waits). */
  hold: false,
};

export function resetSlot(): void {
  slotState.fade = 0;
  slotState.share = 0;
  slotState.openMs = 0;
  slotState.hops = 0;
  slotState.hold = false;
}
