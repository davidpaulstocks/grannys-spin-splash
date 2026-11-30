/**
 * The reveal's camera on a phone held upright. The film is laid out for a
 * wide screen, so upright the scene's camera shows it smaller (`revealFrame`)
 * for as long as the reveal is open, then goes back to what the scene had:
 * the standard fit, or the scene's own (the results screen has one).
 */

import type Phaser from 'phaser';

import { RENDER_SCALE, sceneCameraFit, setSceneCameraFit } from '../../config';
import { view } from '../../utils/view';
import { revealFrame } from './revealTiming';

/** Frames `scene`'s camera for the reveal and returns the call that hands it back. */
export function borrowCameraForReveal(scene: Phaser.Scene): () => void {
  const before = sceneCameraFit(scene);
  setSceneCameraFit(scene, (camera) => {
    const frame = revealFrame();
    if (frame.zoom === 1) {
      before?.(camera);
      return;
    }
    camera.setZoom(RENDER_SCALE * frame.zoom);
    camera.centerOn(view.centreX, view.centreY);
  });
  return () => setSceneCameraFit(scene, before);
}
