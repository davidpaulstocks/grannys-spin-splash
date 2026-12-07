/**
 * The single source of truth for "does this player get on-screen touch
 * controls?" (the visible pause button that covers what ESC does on desktop).
 *
 * Rewritten 2026-12-07 on the lesson of the owner's earlier Poki game: a
 * screen that CAN be touched is not a finger. The old rule ("the browser
 * reports touch support") gave a touchscreen laptop a pause button it did not
 * need and gave Poki's phone preview (a narrow frame on a desktop browser,
 * same user agent, no touch) none. Three questions decide it now:
 *
 *  1. Is this a handheld device? Its operating system says so, or it has a
 *     touchscreen AND its main pointer is coarse (a finger, not a mouse).
 *  2. Is the frame shaped like an upright phone? That is how Poki's Inspector
 *     and its mobile preview show a phone on a desktop. Only upright counts:
 *     sideways, a phone-sized frame is the same shape as Poki's desktop sizes
 *     (640x360, 836x470, 1031x580), so a window's size says nothing there.
 *  3. Is the player using a finger right now? (The latest pointer was a touch.)
 *
 * Any one is enough. Aiming needs none of this: it follows each pointer event
 * (`InputManager.isTouchAim`), so a mouse and a finger can take turns.
 */

import type Phaser from 'phaser';

/** What the page can tell about the device, gathered once per question. */
export interface DeviceFacts {
  /** The operating system is a phone's or a tablet's (Android, iOS, iPadOS). */
  readonly handheldOs: boolean;
  /** How many fingers the screen can track; 0 with no touchscreen. */
  readonly touchPoints: number;
  /** The main pointer is coarse: a finger, not a mouse or trackpad. */
  readonly coarsePointer: boolean;
  /** The page's size, CSS px. */
  readonly width: number;
  readonly height: number;
}

/** An upright frame no wider than this is taken for a phone or small tablet preview, CSS px. */
export const UPRIGHT_PREVIEW_MAX_WIDTH = 900;

/** True on a phone or tablet, whatever shape its window is. */
export function isHandheld(facts: DeviceFacts): boolean {
  return facts.handheldOs || (facts.touchPoints > 0 && facts.coarsePointer);
}

/** True when the page is an upright, phone-width frame (Poki's mobile preview on a desktop). */
export function isUprightPhoneFrame(facts: DeviceFacts): boolean {
  return facts.height > facts.width && facts.width <= UPRIGHT_PREVIEW_MAX_WIDTH;
}

/** The rule: a handheld device, an upright phone frame, or a finger in use right now. */
export function wantsTouchControls(facts: DeviceFacts, fingerInUse: boolean): boolean {
  return isHandheld(facts) || isUprightPhoneFrame(facts) || fingerInUse;
}

/** Reads the facts from the browser. */
export function readDeviceFacts(game: Phaser.Game): DeviceFacts {
  const os = game.device.os;
  return {
    handheldOs: os.android || os.iOS || os.windowsPhone,
    touchPoints: navigator.maxTouchPoints ?? 0,
    coarsePointer: window.matchMedia?.('(pointer: coarse)').matches ?? false,
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

/** True when on-screen touch controls should show. `fingerInUse`: the latest pointer was a touch. */
export function usesTouchControls(game: Phaser.Game, fingerInUse = false): boolean {
  return wantsTouchControls(readDeviceFacts(game), fingerInUse);
}
