/**
 * Pure rules of the mouse's press (no Phaser, unit-tested): a press anywhere on the stage is read on
 * movement, not on where it landed. Dragged past `DRAG_START_PX` it becomes the sling's drag-back,
 * measured from the press point; let go first it is a click at the press point; held still it is a hold
 * that throws again and again. Owner, 2026-12-23: "if someone grabs, clicks and drags back somewhere on
 * the screen, it should actually affect the launcher."
 */

import type { Pt } from './slingRules';

/** A press that moves this far (logical px) from where it went down is a drag-back, not a click. */
export const DRAG_START_PX = 16;
/** A press held this long without moving that far is a hold: it throws and repeats (ms). */
export const HOLD_START_MS = 380;
/** A hold dragged back (down, toward the blaster) this far from its press becomes a drag-back after all (px). */
export const HOLD_BACK_PX = 44;

/** What a live press is: still undecided, a hold that repeats, or handed to the sling as a pull. */
export type PressKind = 'pending' | 'hold' | 'pull';

/** What a press at `press` is with the pointer now at `at` after `heldMs`, having been `kind` until now. */
export function decidePress(kind: PressKind, press: Pt, at: Pt, heldMs: number): PressKind {
  if (kind === 'pull') return 'pull';
  if (kind === 'hold') {
    // Aiming a held stream moves the mouse about the stage; only a clear drag back takes the sling.
    const back = at.y - press.y;
    return back >= HOLD_BACK_PX && back >= Math.abs(at.x - press.x) ? 'pull' : 'hold';
  }
  if (Math.hypot(at.x - press.x, at.y - press.y) >= DRAG_START_PX) return 'pull';
  return heldMs >= HOLD_START_MS ? 'hold' : 'pending';
}

/**
 * What letting go of an undecided press does: a click throws at the press point; a press that has
 * moved past the threshold by the time it is let go (it left the canvas, where no move is reported)
 * throws nothing.
 */
export function releaseIsClick(press: Pt, at: Pt): boolean {
  return Math.hypot(at.x - press.x, at.y - press.y) < DRAG_START_PX;
}
