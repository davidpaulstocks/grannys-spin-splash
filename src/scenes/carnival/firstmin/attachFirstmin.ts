/** Wires the first minute's first-hit pop to a carnival scene (one line in `btHook.ts`, after `attachFirst30`). */

import type Phaser from 'phaser';

import { hitfeelOn } from '../hitfeel/hitState';
import type { ScenePieces } from '../sceneHosts';
import { FIRSTMIN } from './firstmin.data';
import { bindFirstmin } from './firstminState';

export function attachFirstmin(scene: Phaser.Scene): void {
  const s = scene as unknown as { _rigId?: string | null; _pieces(): ScenePieces };
  if (s._rigId) return;
  const p = s._pieces();
  bindFirstmin({
    fx: p.fx(),
    freeze: () => {
      if (hitfeelOn()) return;
      p.state.freezeMs = Math.max(p.state.freezeMs, FIRSTMIN.firstHit.freezeMs);
    },
  });
  scene.events.once('shutdown', () => bindFirstmin(null));
}
