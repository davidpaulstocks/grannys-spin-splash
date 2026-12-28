/** The page behind creature-viewer.html: a workbench, never shipped. */

import { DirectionalLight, PerspectiveCamera, Scene, WebGLRenderer } from 'three';

import { CAST_IN_GOLD, CreatureBatch } from '../../src/r3d/creatures/CreatureBatch';
import {
  CREATURES,
  type CreatureId,
  type CreatureKind,
  type Face,
} from '../../src/r3d/creatures/cast.data';
import { loadCreature } from '../../src/r3d/creatures/loadCreatures';
import { LENS, TOON } from '../../src/r3d/r3d.data';

const ask = new URLSearchParams(location.search);
const px = Number(ask.get('px')) || 200;
const ids = (ask.get('ids')?.split(',') ?? Object.keys(CREATURES)) as CreatureId[];
const VIEWS: readonly { yaw: number; pitch?: number; hit?: boolean; size?: number; face?: Face }[] =
  [
    { yaw: 0 },
    { yaw: 0.75 },
    { yaw: -0.75 },
    { yaw: 1.57 },
    { yaw: 3.14 },
    { yaw: 0.4, pitch: -0.5, hit: true },
    { yaw: 0.35, size: 80 },
  ];
const faces = ask.get('faces')?.split(',') as Face[] | undefined;
const [w, h] = [px * (VIEWS.length + 1), px * ids.length];
const canvas = document.querySelector('canvas') as HTMLCanvasElement;
const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
gl.setClearColor(0, 0);
gl.setPixelRatio(devicePixelRatio);
gl.setSize(w, h);
const scene = new Scene();
const sun = new DirectionalLight(0xffffff, Math.PI);
sun.position.set(TOON.light.x, TOON.light.y, TOON.light.z);
scene.add(sun);
const eye = (h / 2 / Math.tan((LENS.fovDeg / 2) * (Math.PI / 180))) * 4;
const cam = new PerspectiveCamera((Math.atan(h / 2 / eye) * 360) / Math.PI, w / h, 10, eye * 2);
cam.position.z = eye;

for (const [row, id] of ids.entries()) {
  const art = new Image(px * 0.9, px * 0.9);
  art.src = id.startsWith('singer_')
    ? `sprites/bandleaders/${id.slice(7)}.webp`
    : id === 'crow_bar'
      ? 'sprites/visitors/crow_bar_idle.webp'
      : id === 'bm_balloon'
        ? 'sprites/carnival/standins/balloon.webp'
        : `sprites/visitors/${id}.webp`;
  art.style.objectFit = 'contain';
  art.style.top = `${row * px + px * 0.05}px`;
  document.body.append(art);
  const shape = await loadCreature(id);
  if (!shape) continue;
  const batch = new CreatureBatch(CREATURES[id], shape, scene, !ask.has('flat'));
  batch.begin({ width: w, height: h }, 3.2);
  VIEWS.forEach((v, i) => {
    const kind: CreatureKind = CREATURES[id];
    const face = faces?.[i % faces.length] ?? (v.hit ? 'hit' : 'ok');
    const own = kind.poses?.[face] ?? {};
    const size = v.size ?? px * 0.86;
    batch.add({
      at: { x: (i + 1.5) * px - w / 2, y: h / 2 - (row + 0.5) * px, z: 0 },
      wide: size,
      tall: size,
      deep: size,
      yaw: v.yaw,
      pitch: (v.pitch ?? 0.06) + (own.pitch ?? 0),
      roll: 0,
      swing: (own.raise ?? 0) + (i % 2 ? 0.7 : -0.7),
      face,
      solid: 1,
      tint: ask.has('gold') ? CAST_IN_GOLD : v.hit ? kind.wet : [1, 1, 1],
    });
  });
  batch.end();
}
gl.render(scene, cam);
document.body.dataset.ready = '1';
