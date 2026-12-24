/**
 * Applies a turned phone's resume (`turnRules.ts`) to a freshly built world: the cold open is dropped
 * (it already played), the cage is dropped in again as on a retried lap, then the wave, the lap's counts
 * and the broken padlocks are put back. Called once from `announceReady`; nothing happens without a resume.
 */

import type Phaser from 'phaser';

import type { ArcStage } from '../ArcStage';
import type { CarnivalState } from '../carnivalState';
import type { WaveDirector } from '../waveDirector';
import { hideScreenCover } from '../../../utils/screenCover';
import { turnResumeIn, turnResumeFrom, type TurnResume } from './turnRules';

/** The scene's parts this reaches (protected on `CarnivalBase`; only the turn reads them this way). */
interface Inner {
  readonly state: CarnivalState;
  _placeId: string;
  _director: WaveDirector;
  _arc: ArcStage | null;
  _sweepField(): void;
  _freshCage(): void;
}
interface DirectorInner {
  _wave: number;
  _restart(): void;
}

/** What a restart for a turn carries: the place, the gold and the resume (null when there is nothing to keep). */
export function turnData(scene: Phaser.Scene): { placeId: string; turn: TurnResume | null } {
  const s = scene as unknown as Inner;
  return {
    placeId: s._placeId,
    turn: turnResumeFrom({ wave: s._director?.wave, broken: s._arc?.broken, state: s.state }),
  };
}

/** Puts a turn's resume back on the world just built (a no-op for a world started any other way). */
export function resumeAfterTurn(scene: Phaser.Scene): void {
  hideScreenCover();
  const r = turnResumeIn(scene.scene.settings.data);
  if (!r) return;
  const s = scene as unknown as Inner;
  s._sweepField();
  s._freshCage();
  const d = s._director as unknown as DirectorInner;
  d._wave = r.wave;
  d._restart();
  Object.assign(s.state, {
    round: r.round,
    wavesCleared: r.wavesCleared,
    waveInRound: r.waveInRound,
    kills: r.kills,
    drenches: r.drenches,
    roundMs: r.roundMs,
    roundGold: r.roundGold,
    bossTries: r.bossTries,
    coldOpenHolds: false,
  });
  s._arc?.setBroken(r.broken, () => undefined);
  // Only once: a later restart (the next world) starts clean.
  (scene.scene.settings.data as { turn?: unknown }).turn = undefined;
}
