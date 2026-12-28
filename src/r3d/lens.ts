/** Points three.js's lens at the same picture Phaser's camera shows (needs no Phaser, so it is unit-tested). */

import type { PerspectiveCamera } from 'three';

import { MID, eyeDistance, fovAt, type CamView } from './project';

/** Sets `cam` to show the play plane exactly as Phaser's camera `v` does, from `dolly` farther back (unit-tested against both libraries). */
export function aimLens(
  cam: PerspectiveCamera,
  v: CamView,
  dolly: number,
  width: number,
  height: number,
): void {
  const d = eyeDistance(height) * (1 + dolly);
  cam.fov = fovAt(height, d);
  cam.aspect = width / height;
  cam.zoom = v.zoom;
  cam.position.set(v.midX - MID.x, MID.y - v.midY, d);
  cam.rotation.set(0, 0, v.roll);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
