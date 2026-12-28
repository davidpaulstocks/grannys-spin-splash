/** Makes every shader before the overlay is seen, and draws each once in a frame of its own, so no single frame of the game waits for them all. */

import { InstancedMesh, Mesh, type Camera, type Scene, type WebGLRenderer } from 'three';

/** Only what is on this layer is drawn while it warms up. */
const ALONE = 7;

const nextFrame = (): Promise<unknown> => new Promise((r) => requestAnimationFrame(r));

/** One mesh for each different shader in the scene. */
export function oneOfEach(scene: Scene): Mesh[] {
  const kinds = new Map<string, Mesh>();
  scene.traverse((o) => {
    if (!(o instanceof Mesh) || Array.isArray(o.material)) return;
    const m = o.material as {
      type: string;
      vertexColors: boolean;
      customProgramCacheKey(): string;
    };
    const key = [m.type, m.vertexColors, m.customProgramCacheKey(), o instanceof InstancedMesh];
    if (!kinds.has(key.join())) kinds.set(key.join(), o);
  });
  return [...kinds.values()];
}

/** `alive` says whether the overlay is still wanted; every light must be on every layer. */
export async function warmUp(
  gl: WebGLRenderer,
  scene: Scene,
  camera: Camera,
  alive: () => boolean,
): Promise<void> {
  await gl.compileAsync(scene, camera);
  for (const mesh of oneOfEach(scene)) {
    await nextFrame();
    if (!alive()) return;
    const was = { visible: mesh.visible, count: mesh instanceof InstancedMesh ? mesh.count : 0 };
    mesh.visible = true;
    if (mesh instanceof InstancedMesh) mesh.count = 1;
    mesh.layers.enable(ALONE);
    camera.layers.set(ALONE);
    gl.render(scene, camera);
    camera.layers.set(0);
    mesh.layers.disable(ALONE);
    mesh.visible = was.visible;
    if (mesh instanceof InstancedMesh) mesh.count = was.count;
  }
}
