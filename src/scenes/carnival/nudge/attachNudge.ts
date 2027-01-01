/**
 * Wires the pull hand's return (`nudge.data.ts`) to a carnival scene (one line in `btHook.ts`): only a
 * first-ever player's first world, only its first 30 s. It reads the scene's own throw count and shows
 * the same hint hand as the first throw's (`FirstHand`), so it costs one image while it shows.
 */

import type Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import type { CtlVariant } from '../controls/variant';
import { deskOwnsHints } from '../deskfirst/deskfirstState';
import { FirstHand } from '../FirstHand';
import { isFirstLaunch } from '../resume';
import { TEACH } from '../controls/slingTeachRules';
import { winHeld } from '../reward/winPlay';
import { otherHandUp } from '../soloHand';
import { NUDGE, NUDGE_ON } from './nudge.data';
import { nudgeDue } from './nudgeRules';

interface Probe {
  state: { mode: 'play' | 'results'; ownShots: number; coldOpenHolds: boolean };
  _fire?: { scheme: { variant: CtlVariant } };
  _rigId?: string | null;
}

export function attachNudge(scene: Phaser.Scene): void {
  if (!NUDGE_ON || !isFirstLaunch(saveManager.load())) return;
  const s = scene as unknown as Probe;
  if (s._rigId || deskOwnsHints()) return; // a mouse player has the clicking hand
  let played = 0;
  let shots = s.state.ownShots;
  let lastShot = 0;
  let shownAt = -Infinity;
  let hand: FirstHand | null = null;
  /** When another lesson's hand was last on screen: its loop has moments with no hand, so a whole loop is waited out. */
  let otherAt = -Infinity;
  const drop = (): void => {
    hand?.dismiss();
    hand = null;
  };
  const onUpdate = (_time: number, delta: number): void => {
    played += Math.min(delta, 100);
    if (s.state.ownShots !== shots) {
      shots = s.state.ownShots;
      lastShot = played;
      drop();
    }
    if (hand && played - shownAt >= NUDGE.showMs) drop();
    if (played >= NUDGE.windowMs) {
      drop();
      scene.events.off('update', onUpdate);
      return;
    }
    if (otherHandUp(scene, hand?.image ?? null)) otherAt = played;
    if (hand && (winHeld() || otherAt === played)) drop();
    const live = s.state.mode === 'play' && !winHeld() && !s.state.coldOpenHolds && s._fire;
    if (
      !hand &&
      live &&
      played - otherAt > TEACH.cycleMs &&
      nudgeDue({ playedMs: played, shots, lastShotMs: lastShot, shownAtMs: shownAt })
    ) {
      shownAt = played;
      hand = new FirstHand(scene, s._fire?.scheme.variant ?? 'sling');
    }
  };
  scene.events.on('update', onUpdate);
  scene.events.once('shutdown', () => {
    scene.events.off('update', onUpdate);
    drop();
  });
}
