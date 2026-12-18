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

type Fit = ((camera: Phaser.Cameras.Scene2D.Camera) => void) | null;

/** The fit a scene had before its first open reveal, and how many reveals are open (they can overlap). */
const BORROWED = new WeakMap<Phaser.Scene, { before: Fit; open: number }>();

/** Frames `scene`'s camera for the reveal and returns the call that hands it back (once the last open reveal has). */
export function borrowCameraForReveal(scene: Phaser.Scene): () => void {
  const held = BORROWED.get(scene) ?? { before: sceneCameraFit(scene), open: 0 };
  held.open += 1;
  BORROWED.set(scene, held);
  const before = held.before;
  setSceneCameraFit(scene, (camera) => {
    const frame = revealFrame();
    if (frame.zoom === 1) {
      before?.(camera);
      return;
    }
    camera.setZoom(RENDER_SCALE * frame.zoom);
    camera.centerOn(view.centreX, view.centreY);
  });
  let handedBack = false;
  return () => {
    if (handedBack) return;
    handedBack = true;
    held.open -= 1;
    if (held.open > 0) return;
    BORROWED.delete(scene);
    setSceneCameraFit(scene, before);
  };
}
