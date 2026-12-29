/** The page behind model-viewer.html: a workbench for the 3D launchers and shots, never shipped. */

import {
  DirectionalLight,
  Group,
  Mesh,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import type { LauncherId } from '../../src/scenes/carnival/launchers/launcher.types';
import { MODEL_IDS, type ModelId } from '../../src/r3d/models/launcherModels.data';
import { loadModelFor } from '../../src/r3d/models/loadModel';
import { PROJECTILE_BY_LAUNCHER } from '../../src/r3d/projectiles/projectile.data';
import type { ProjectileBatch } from '../../src/r3d/projectiles/ProjectileBatch';
import { projectileFor } from '../../src/r3d/projectiles/projectileFor';
import { LEAN, LENS, TOON } from '../../src/r3d/r3d.data';
import { inkShare, outlineMaterial, toonMaterial, toonUniforms } from '../../src/r3d/toon';

const ask = new URLSearchParams(location.search);
const canvas = document.querySelector('canvas') as HTMLCanvasElement;
const art = document.querySelector('#art') as HTMLImageElement;
const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
gl.outputColorSpace = SRGBColorSpace;
gl.setClearColor(0, 0);
const scene = new Scene();
const sun = new DirectionalLight(0xffffff, Math.PI);
sun.position.set(TOON.light.x, TOON.light.y, TOON.light.z);
scene.add(sun);

const done = (): void => {
  document.body.dataset.ready = '1';
};

/** The launcher as the game draws it, `tall` own units filling `high` px. */
async function launcher(id: ModelId, px: { width: number; height: number }): Promise<Group> {
  const model = await loadModelFor(id);
  if (!model) throw new Error(`no model ${id}`);
  const u = toonUniforms();
  inkShare(u, TOON.outlinePx * 0.8, px);
  const g = new Group();
  g.add(new Mesh(model.body, toonMaterial(u, {})), new Mesh(model.ink, outlineMaterial(u, {})));
  return g;
}

async function showModel(id: ModelId): Promise<void> {
  const [w, h, tall] = [300, 460, 1.62];
  const eye = tall / 2 / Math.tan((LENS.fovDeg / 2) * (Math.PI / 180));
  const cam = new PerspectiveCamera(LENS.fovDeg, w / h, 0.05, 50);
  art.src = `/sprites/launchers/rig/${id}_a.webp`;
  await art.decode();
  const g = await launcher(id, { width: w, height: h });
  const stand = new Group();
  // The paper plane's nose goes past its muzzle, so every model hangs by its own middle.
  g.position.y = id === 'paper_plane_launcher' ? -0.82 : -0.57;
  const scale = id === 'paper_plane_launcher' ? 0.72 : 1;
  stand.scale.setScalar(scale);
  stand.add(g);
  scene.add(stand);
  if (ask.has('sheet')) {
    document.body.classList.add('sheet');
    const views = [
      [LEAN.rest, 0],
      [0, 0],
      [0, Math.PI / 2],
      [LEAN.rest * 0.6, -0.75],
      [0, Math.PI],
    ] as const;
    gl.setSize(w * views.length, h);
    gl.setScissorTest(true);
    cam.position.set(0, 0, eye);
    views.forEach(([lean, yaw], i) => {
      stand.rotation.set(lean, 0, 0);
      g.rotation.y = yaw;
      gl.setViewport(i * w, 0, w, h);
      gl.setScissor(i * w, 0, w, h);
      gl.render(scene, cam);
    });
    done();
    return;
  }
  gl.setSize(w * 1.6, h * 1.6);
  cam.updateProjectionMatrix();
  cam.position.set(0, 0.3, eye);
  const orbit = new OrbitControls(cam, canvas);
  gl.setAnimationLoop(() => {
    orbit.update();
    gl.render(scene, cam);
  });
  done();
}

/** Eight lanes: each shot flies up its lane, lands at the top and flies again. */
function showShots(): void {
  document.body.classList.add('shots');
  const kinds = Object.keys(PROJECTILE_BY_LAUNCHER).slice(0, 8) as LauncherId[];
  const [w, h, lane, r] = [1500, 460, 1500 / 8, 34];
  const d = h / 2 / Math.tan((LENS.fovDeg / 2) * (Math.PI / 180));
  const cam = new PerspectiveCamera(LENS.fovDeg, w / h, 10, 4000);
  cam.position.z = d;
  gl.setSize(w, h);
  const batches: ProjectileBatch[] = kinds.map((k) => projectileFor(k).create(scene, false));
  let t = 0;
  let trip = -1;
  // The lanes at the sides lean in the lens; the game's shots do too.
  const FLIGHT = 0.62;
  const REST = 0.5;
  const step = (dt: number): void => {
    t += dt;
    const now = Math.floor(t / (FLIGHT + REST));
    const p = (t - now * (FLIGHT + REST)) / FLIGHT;
    batches.forEach((b, i) => {
      const x = (i + 0.5) * lane - w / 2;
      b.begin(dt, { width: w, height: h });
      const at = (k: number) => ({ x: x - 34 + 68 * k, y: -170 + 320 * k, z: 60 * (1 - k) });
      if (p < 1) b.shot({ id: now, at: at(p), r, dir: { x: 68, y: 320, z: -60 }, stretch: 1.06 });
      else if (trip !== now) b.land(now, at(1), r);
      b.end();
    });
    if (p >= 1) trip = now;
    gl.render(scene, cam);
  };
  if (ask.has('still')) {
    const until = Number(ask.get('still')) || 0.4;
    while (t < until) step(1 / 60);
    done();
    return;
  }
  let last = performance.now();
  gl.setAnimationLoop((now) => {
    step(Math.min(0.05, (now - last) / 1000));
    last = now;
  });
  done();
}

const nav = document.querySelector('nav') as HTMLElement;
for (const id of MODEL_IDS)
  nav.insertAdjacentHTML('beforeend', `<a href="${location.pathname}?id=${id}">${id}</a>`);
nav.insertAdjacentHTML('beforeend', `<a href="${location.pathname}?shots=1">shots</a>`);
if (ask.has('shots')) showShots();
else await showModel((ask.get('id') ?? 'shark_soaker') as ModelId);
