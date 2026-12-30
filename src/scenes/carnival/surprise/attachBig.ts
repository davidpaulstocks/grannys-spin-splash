/**
 * Starts the big surprises for a Carnival scene (called from `attachSurprise`): one director, its own
 * update and shutdown. Absent with `BIG_SURPRISE_ON` false or `?surprise=0` (test-link builds only).
 */

import Phaser from 'phaser';

import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { first10Used } from '../first10/first10State';
import type { GoldenMoment } from '../golden/goldenRules';
import type { ScenePieces } from '../sceneHosts';
import type { WaveStage } from '../waves/waveSpec';
import { BigSurpriseDirector } from './BigSurpriseDirector';
import { bigOn, type WaveFacts } from './bigSurpriseRules';

let active: BigSurpriseDirector | null = null;

/** The live director (the hit filter, debug), or null. */
export const activeBig = (): BigSurpriseDirector | null => active;

export function attachBig(
  scene: Phaser.Scene,
  pieces: () => ScenePieces,
  moment: () => Omit<GoldenMoment, 'busy'>,
  otherBusy: () => boolean,
  placeId: string,
  stage: () => WaveStage,
): void {
  if (!bigOn()) return;
  const facts = (): WaveFacts => {
    const s = stage();
    return {
      inRound: s.inRound,
      wave: s.wave,
      thrown: s.thrown,
      quota: s.quota,
      running: s.phase === 'run',
      firstEverGarden: placeId === 'garden' && first10Used(),
    };
  };
  const director = new BigSurpriseDirector(scene, pieces, moment, facts, otherBusy, placeId);
  active = director;
  if (TEST_LINKS_ENABLED && typeof window !== 'undefined')
    (window as unknown as { __bigSurprise?: unknown }).__bigSurprise = director;
  const onUpdate = (_time: number, delta: number): void => director.update(Math.min(delta, 100));
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    director.destroy();
    if (active === director) active = null;
  });
}
