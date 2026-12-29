/** A flat picture standing on the stage: its own material, a little of the haze's colour when far back. */

import { Color, Mesh, MeshBasicMaterial, PlaneGeometry, type Scene, type Texture } from 'three';

import { PALETTE } from './life.data';

const PLANE = new PlaneGeometry(1, 1);
const hazeColour = new Color(PALETTE.haze);

export function sprite(scene: Scene, t: Texture, zs: number, order = 5, opacity = 1): Mesh {
  const m = new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity });
  // Things farther back sit in the air: a little of the haze's colour.
  m.color.lerp(hazeColour, Math.min(0.3, -zs * 0.4));
  const mesh = new Mesh(PLANE, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  scene.add(mesh);
  return mesh;
}
