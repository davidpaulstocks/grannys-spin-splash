/**
 * Wires FIRST TEN SECONDS to a carnival scene that has just been built (one line in `btHook.ts`): on a
 * first-ever player's Garden, once a session, the villain's warning is put off (`ColdOpen.defer`) and the
 * `First10` director runs each frame until it stops itself. Nothing at all otherwise.
 */

import type Phaser from 'phaser';

import { setDebugHook } from '../../../utils/debugHook';
import type { ScenePieces } from '../sceneHosts';
import { First10, type DeferredOpen } from './First10';
import { first10Pending } from './first10Gate';
import { startOpening } from '../opening/startOpening';

interface Parts {
  _placeId: string;
  _rigId?: string | null;
  _coldOpen: (DeferredOpen & { defer(): void }) | null;
  _director: {
    stage: {
      wave: number;
      phase: string;
      thrown: number;
      quota: number;
      theme: { pool: readonly string[] };
    };
    jumpTo(defIds: readonly string[], burst: number): boolean;
    _flow: { noteExtra(holdMs?: number): void };
  };
  _pieces(): ScenePieces;
}

export function attachFirst10(scene: Phaser.Scene): void {
  const s = scene as unknown as Parts;
  if (s._rigId || !first10Pending(s._placeId) || !s._coldOpen) return;
  s._coldOpen.defer();
  const run = new First10({
    pieces: s._pieces(),
    story: startOpening(s._pieces()),
    open: () => s._coldOpen,
    stage: () => s._director.stage,
    refill: (n, holdMs) => {
      const d = s._director;
      if (!d.jumpTo(d.stage.theme.pool, n)) return;
      for (let i = 0; i < n; i++) d._flow.noteExtra(holdMs);
    },
  });
  const onUpdate = (_time: number, delta: number): void => {
    run.update(Math.min(delta, 100));
    if (run.over) scene.events.off('update', onUpdate);
  };
  scene.events.on('update', onUpdate);
  scene.events.once('shutdown', () => {
    scene.events.off('update', onUpdate);
    run.destroy();
  });
  setDebugHook('__first10Info', () => ({ over: run.over }));
}
