/** The scene is built: tell the funnel, drop the loading screen, start the warm-up (first-use shapes baked a few a frame), guard against a turned phone and a hidden tab, quiet the scenes never started (see idleSceneInput) and expose the scene to the dev checks. */

import type Phaser from 'phaser';

import { carnivalStarted } from '../../systems/funnelCarnival';
import { hideLoadingScreen } from '../../systems/loadingScreen';
import { quietIdleScenes } from '../../utils/idleSceneInput';
import { TEST_LINKS_ENABLED } from '../../systems/testSave';
import { installCarnivalPause } from './CarnivalPause';
import { quietWhileHidden, restartOnTurn } from './sceneGuards';
import { resumeAfterTurn } from './turn/turnResume';
import { releaseOtherWorlds } from './release/releaseWorlds';
import { warmCarnival } from './warm/warmUp';
import { attachWin } from './win/attachWin';
import { attachProgress } from './progress/attachProgress';
import { attachPurpose } from './purpose/attachPurpose';
import { attachIdleCue } from '../../phone1/IdleCue';
import { raise3d } from './warm/raise3d';
import { startAudioAfterFirstFrame } from './warm/lateAudio';
import { attachFightGears } from '../../slowfight/fightGears';
import { setDebugHook } from '../../utils/debugHook';

export function announceReady(scene: Phaser.Scene): void {
  carnivalStarted(
    String((scene.scene.settings.data as { placeId?: string } | undefined)?.placeId ?? 'garden'),
  );
  const { _placeId: place } = scene as unknown as { _placeId?: string };
  void raise3d(scene, place).finally(() => {
    hideLoadingScreen();
    startAudioAfterFirstFrame();
  });
  quietIdleScenes(scene.game);
  warmCarnival(scene);
  resumeAfterTurn(scene);
  releaseOtherWorlds(scene, place ?? '');
  restartOnTurn(scene);
  quietWhileHidden(scene);
  installCarnivalPause(scene);
  attachWin(scene);
  attachFightGears(scene);
  attachProgress(scene);
  attachPurpose(scene);
  const cue = attachIdleCue(scene);
  setDebugHook('__phone1Cue', () => ({ showing: cue?.showing ?? false }));
  setDebugHook('__carnivalScene', scene);
  // The performance read-out, `__carnivalPerf()`: development and test-link builds only.
  if (import.meta.env.DEV || TEST_LINKS_ENABLED)
    void import('../../dev/carnivalPerf').then((m) => m.installCarnivalPerf(scene));
}
