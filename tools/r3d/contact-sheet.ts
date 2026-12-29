/** The page behind contact-sheet.html: never shipped. */

import { DirectionalLight, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from 'three';

import { drawRadius } from '../../src/scenes/carnival/projlook/lookRules';
import { Launcher3d } from '../../src/r3d/launcher/Launcher3d';
import { toOwn, type Loosed, type RigSnap } from '../../src/r3d/launcher/launcherPose';
import { loadModelFor } from '../../src/r3d/models/loadModel';
import { shotOf } from '../../src/r3d/models/launcherShots.data';
import { eyeDistance, MID, toSpace } from '../../src/r3d/project';
import { projectileFor } from '../../src/r3d/projectiles/projectileFor';
import { BAND, LENS, TOON } from '../../src/r3d/r3d.data';
import pictures from './models/pictures.json';

const ask = new URLSearchParams(location.search);
const VIEW = { width: 1280, height: 720 };
/** The part of the game's screen each picture shows, and how big it is drawn. */
const CROP = { x: 640 - 135, y: 720 - 372, w: 270, h: 372 };
const SHOWN = { w: 240, h: 330 };
const PIVOT = { x: MID.x, y: 740 };
const MUZZLE = { x: MID.x, y: 470 };
/** How far the muzzle is up from the pivot: the launcher now drawn's own share of the picture, as in the game. */
let reach = 270;
const d = eyeDistance(VIEW.height);

const gl = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
gl.outputColorSpace = SRGBColorSpace;
gl.setClearColor(0, 0);
gl.setPixelRatio(1.5);

function snap(pull: number, turned: number, ms: number): RigSnap {
  return {
    pivot: PIVOT,
    muzzle: { x: MUZZLE.x + Math.sin(turned) * reach, y: PIVOT.y - Math.cos(turned) * reach },
    turn: turned,
    side: turned / 0.6,
    pull,
    stretch: 0,
    pouch: pull > 0 ? { x: MID.x, y: PIVOT.y - reach + 30 + pull * 165 } : null,
    nowMs: ms,
    held: drawRadius(1) * (BAND.balloonFrom + (BAND.balloonTo - BAND.balloonFrom) * pull),
  };
}

async function row(id: string): Promise<void> {
  const pic = (pictures as Record<string, { file: string; muzzle: number; archetype: string; rung: number }>)[id];
  if (!pic) throw new Error(`no such launcher: ${id}`);
  reach = 300 * (1 - pic.muzzle / 480);
  const box = document.createElement('div');
  box.innerHTML = `<b>${pic.rung} ${id} (${pic.archetype})</b><img src="/${pic.file}" />`;
  document.body.append(box);
  const scene = new Scene();
  const sun = new DirectionalLight(0xffffff, Math.PI);
  sun.position.set(TOON.light.x, TOON.light.y, TOON.light.z);
  scene.add(sun);
  const cam = new PerspectiveCamera(LENS.fovDeg, VIEW.width / VIEW.height, 1, 6000);
  cam.position.z = d;
  const m = await loadModelFor(id);
  const body = m && {
    geometry: m.body,
    ink: m.ink,
    tip: m.ties?.right ?? null,
    seat: m.seat,
    parts: m.parts,
    hold: m.hold,
  };
  const launcher = new Launcher3d(scene, body, true);
  const own = m?.ammo ? { shape: m.ammo, ...shotOf(id) } : undefined;
  const shots = projectileFor(pic.archetype as never, own).create(scene, false);
  const shoot = (s: RigSnap, loosed: Loosed | null, x = 0): void => {
    const p = launcher.pose(s, loosed, VIEW);
    shots.begin(1 / 60, VIEW);
    if (!loosed) shots.shot({ id: 0, at: p.balloon, r: s.held ?? 0, dir: p.opens, held: true });
    shots.end();
    cam.setViewOffset(VIEW.width, VIEW.height, CROP.x + x, CROP.y, CROP.w, CROP.h);
    photo();
  };
  const photo = (w = SHOWN.w): void => {
    gl.setSize(w, SHOWN.h);
    gl.render(scene, cam);
    const c = document.createElement('canvas');
    c.width = gl.domElement.width;
    c.height = gl.domElement.height;
    c.style.width = `${w}px`;
    c.getContext('2d')?.drawImage(gl.domElement, 0, 0);
    box.append(c);
  };
  shoot(snap(0, 0, 0), null);
  if (ask.has('turn')) shoot(snap(0, 0.5, 300), null, 60);
  const full = snap(1, 0, 700);
  shoot(full, null);
  const from = toOwn(launcher.pose(full, null, VIEW), launcher.pose(full, null, VIEW).pouch);
  shoot({ ...snap(0, 0, 760), stretch: 0.1 }, { ms: 105, from });
  // Its shot alone, close to, a quarter turned as if in flight.
  scene.children.filter((o) => o !== sun).forEach((o) => (o.visible = false));
  shots.begin(1 / 60, VIEW);
  const at = toSpace({ x: MID.x, y: MID.y }, 0, d);
  shots.shot({ id: 9, at, r: 40, dir: { x: 0.35, y: 1, z: 0.5 } });
  shots.end();
  scene.traverse((o) => {
    if ('isInstancedMesh' in o) o.visible = true;
  });
  cam.setViewOffset(VIEW.width, VIEW.height, MID.x - 70, MID.y - 96, 140, 192);
  photo();
  launcher.destroy();
  shots.destroy();
}

for (const id of (ask.get('ids') ?? 'shark_soaker').split(',')) await row(id);
document.body.dataset.ready = '1';
