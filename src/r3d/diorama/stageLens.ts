/** Points the stage's camera: from a raised, sliding eye it still fills the play plane exactly as Phaser's camera shows it (needs no Phaser, so it is unit-tested). */

import type { PerspectiveCamera } from 'three';

import { MID, type CamView } from '../project';
import { windowFor, type Slide, type Stage } from './dioramaRules';

const NEAR = 20;
const FAR = 12000;

export function aimStage(
  cam: PerspectiveCamera,
  s: Stage,
  v: CamView,
  dolly: number,
  slide: Slide,
): void {
  const d = s.d * (1 + dolly);
  const ex = slide.x * s.d;
  const ey = s.eyeY + slide.y * s.d;
  cam.position.set(v.midX - MID.x + ex, MID.y - v.midY + ey, d);
  cam.rotation.set(0, 0, v.roll);
  cam.updateMatrixWorld();
  const w = windowFor(ex, ey, d, s.width / 2 / v.zoom, s.height / 2 / v.zoom, v.roll, NEAR);
  cam.projectionMatrix.makePerspective(w.left, w.right, w.top, w.bottom, NEAR, FAR);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}
