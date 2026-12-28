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
import { R3D_ON, r3dWanted } from '../../r3d/r3dFlag';
import { dioramaWanted } from '../../r3d/diorama/dioramaFlag';
import { setDebugHook } from '../../utils/debugHook';

export function announceReady(scene: Phaser.Scene): void {
  carnivalStarted(
    String((scene.scene.settings.data as { placeId?: string } | undefined)?.placeId ?? 'garden'),
  );
  hideLoadingScreen();
  quietIdleScenes(scene.game);
  warmCarnival(scene);
  resumeAfterTurn(scene);
  releaseOtherWorlds(scene, String((scene as unknown as { _placeId?: string })._placeId ?? ''));
  restartOnTurn(scene);
  quietWhileHidden(scene);
  installCarnivalPause(scene);
  attachWin(scene);
  attachProgress(scene);
  attachPurpose(scene);
  setDebugHook('__carnivalScene', scene);
  // The performance read-out, `__carnivalPerf()`: development and test-link builds only.
  if (import.meta.env.DEV || TEST_LINKS_ENABLED)
    void import('../../dev/carnivalPerf').then((m) => m.installCarnivalPerf(scene));
  // The 3D launcher (`?r3d=1`): nothing of it, three.js included, is fetched without it.
  const stage = dioramaWanted((scene as unknown as { _placeId?: string })._placeId);
  if ((R3D_ON || TEST_LINKS_ENABLED) && (r3dWanted() || stage))
    void import('../../r3d/carnival/R3dCarnivalHost')
      .then((m) => m.attachR3d(scene))
      // The stage behind it (`?diorama=1`), after it, so both draw from the camera it has just moved.
      .then(() => (stage ? import('../../r3d/diorama/DioramaHost') : null))
      .then((m) => m?.attachDiorama(scene));
}
