/**
 * Wires the pull hand's return (`nudge.data.ts`) to a carnival scene (one line in `btHook.ts`): only a
 * first-ever player's first world, only its first 30 s. It reads the scene's own throw count and shows
 * the same hint hand as the first throw's (`FirstHand`), so it costs one image while it shows.
 */

import type Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import type { CtlVariant } from '../controls/variant';
import { FirstHand } from '../FirstHand';
import { isFirstLaunch } from '../resume';
import { winHeld } from '../reward/winPlay';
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
  if (s._rigId) return;
  let played = 0;
  let shots = s.state.ownShots;
  let lastShot = 0;
  let shownAt = -Infinity;
  let hand: FirstHand | null = null;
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
    if (hand && winHeld()) drop();
    const live = s.state.mode === 'play' && !winHeld() && !s.state.coldOpenHolds && s._fire;
    if (
      !hand &&
      live &&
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
