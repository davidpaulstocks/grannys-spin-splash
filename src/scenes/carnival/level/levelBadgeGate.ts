/**
 * What the literal level-up's badge and the other big pictures tell each other (module state, nothing
 * saved): whether a first-seconds chain stamp is up (`First10Stamp`), whether a level-up badge is up
 * (the stamp holds back until it has gone), and whether the FREE THE BAND! banner is still up.
 */

import type Phaser from 'phaser';

import { BANNER } from '../purpose/purpose.data';
import { bannerAt, cageHeld } from '../purpose/signals';

let _stamp = false;
let _badge = false;
/** The villain's warning is put off (the first seconds): his close-up holds the cage unseen, so it blocks nothing. */
let _deferred = false;

export function setOpenDeferred(on: boolean): void {
  _deferred = on;
}

/** A chain stamp is on screen (or has gone). */
export function setStampUp(on: boolean): void {
  _stamp = on;
}

/** A level-up badge is on screen (or has gone). */
export function setLevelBadgeUp(on: boolean): void {
  _badge = on;
}

export function levelBadgeUp(): boolean {
  return _badge;
}

/** What holds the middle now: a chain stamp (brief), the scene's own moment (the cage's close-up, the banner), or nothing. */
export function badgeBlock(scene: Phaser.Scene): 'stamp' | 'scene' | null {
  if (_stamp) return 'stamp';
  if (cageHeld(scene) && !_deferred) return 'scene';
  const b = bannerAt(scene);
  return b !== null && scene.time.now - b < BANNER.ms ? 'scene' : null;
}

/** Forgets both (a new scene, tests). */
export function resetBadgeGate(): void {
  _stamp = false;
  _badge = false;
  _deferred = false;
}
