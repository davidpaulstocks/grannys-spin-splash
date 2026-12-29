/** Starts the lessons for a first-ever player's Garden (one line in `btHook.ts`, after `attachFirst10`). */

import type Phaser from 'phaser';

import { featureOn } from '../../../systems/featureSwitch';
import { saveManager } from '../../../systems/SaveManager';
import { setDebugHook } from '../../../utils/debugHook';
import { isFirstLaunch } from '../resume';
import type { ScenePieces } from '../sceneHosts';
import { FIRST30_ON } from './first30.data';
import { First30 } from './First30';
import { first30Eligible } from './first30Rules';
import { first30Used, markFirst30 } from './first30State';

interface Parts {
  _placeId: string;
  _rigId?: string | null;
  _coldOpen: { readonly deferred: boolean; holdWaves(on: boolean): void } | null;
  _director: { phase: string; approaching: boolean; _flow: { noteExtra(holdMs?: number): void } };
  _pieces(): ScenePieces;
}

export function attachFirst30(scene: Phaser.Scene): void {
  const s = scene as unknown as Parts;
  const first = isFirstLaunch(saveManager.load());
  if (
    s._rigId ||
    !first30Eligible(s._placeId, first, first30Used(), featureOn('first30', FIRST30_ON))
  )
    return;
  markFirst30();
  const p = s._pieces();
  const run = new First30({
    pieces: p,
    holdWave: (on) => {
      // Only a warning that waits can hold the wave, and once he has begun the wave is his to hold.
      if (s._coldOpen?.deferred) s._coldOpen.holdWaves(on);
    },
    noteExtra: () => s._director._flow.noteExtra(),
    held: () =>
      p.state.mode !== 'play' ||
      p.state.coldOpenHolds ||
      p.boss() !== null ||
      (p.cage()?.active ?? false) ||
      s._director.approaching ||
      s._director.phase !== 'waves',
  });
  const onUpdate = (_time: number, delta: number): void => {
    run.update(p.state.freezeMs > 0 ? 0 : Math.min(delta, 100));
    if (run.over) scene.events.off('update', onUpdate);
  };
  scene.events.on('update', onUpdate);
  scene.events.once('shutdown', () => {
    scene.events.off('update', onUpdate);
    run.destroy();
  });
  setDebugHook('__first30', () => run.state());
}
