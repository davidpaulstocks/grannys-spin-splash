/**
 * Everything the 3D needs for a world's first frame, made while the loading screen is still up: the
 * models and pictures fetched, both canvases set up, every shape built, every shader made and every
 * picture sent to the graphics chip. The scene then takes it all up as it is, so nothing is made while
 * someone is playing. Reached only by dynamic import (`scenes/carnival/warm/backstageGate.ts`).
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../config';
import type { LauncherId } from '../scenes/carnival/launchers/launcher.types';
import { playBottom } from '../scenes/carnival/playArea';
import { view } from '../utils/view';
import { Bomb3d } from './bomb/Bomb3d';
import { BombsInAir } from './carnival/bombsInAir';
import { Wardrobe } from './carnival/Wardrobe';
import { creaturesAsked } from './creatures/creaturesFlag';
import { CreatureStock, prefetchFirstScreen } from './creatures/CreatureStock';
import { stageFor } from './diorama/dioramaRules';
import { enterPlace } from './worlds/placeStages';
import { stageArt } from './diorama/stageArt';
import { StageLayer } from './diorama/StageLayer';
import { aimStage } from './diorama/stageLens';
import { keepLayer } from './keptLayer';
import { Launcher3d } from './launcher/Launcher3d';
import { loadModelFor } from './models/loadModel';
import { lightPlace, painted } from './paint/paintUniforms';
import { MID, eyeDistance } from './project';
import { R3dLayer } from './R3dLayer';
import { planNow } from './quality/tierNow';
import { deviceSays, sharpWanted } from './sharpness';

export { fetchStageCode } from './worlds/placeStages';
export { prefetchPlace } from './worlds/prefetchPlace';

export interface Wanted {
  readonly placeId: string;
  readonly gun: { readonly gunId: string; readonly id: LauncherId } | null;
  readonly stage: boolean;
}

/** A stage standing ready for the scene to take. */
export interface ReadyStage {
  /** The place it was made for. */
  readonly place: string;
  readonly layer: StageLayer;
  readonly stock: CreatureStock | null;
}

let ready: ReadyStage | null = null;

/** The stage made ready behind the loading screen, once (null: there is none, make one). */
export function takeStage(place: string): ReadyStage | null {
  const r = ready;
  if (r && r.place !== place) return null;
  ready = null;
  if (!r?.layer.lost) return r;
  r.layer.destroy(); // the page was away and lost it: the scene makes its own
  return null;
}

/** The page may show its loading screen moving between two of these. */
const breathe = (): Promise<unknown> => new Promise((r) => requestAnimationFrame(r));

async function launcherReady(game: Phaser.Game, w: Wanted): Promise<void> {
  if (!w.gun) return;
  await loadModelFor(w.gun.gunId);
  lightPlace(w.placeId);
  const layer = new R3dLayer(game.canvas, () => undefined);
  await breathe();
  const launcher = new Launcher3d(layer.scene, null, layer.sharp && painted());
  const bombs = new Bomb3d(layer.scene);
  const wardrobe = new Wardrobe(layer.scene, launcher, new BombsInAir(bombs));
  await breathe();
  wardrobe.wear(w.gun);
  await breathe();
  await layer.warm();
  keepLayer(layer, () => [launcher, bombs, wardrobe].forEach((o) => o.destroy()));
}

async function stageReady(game: Phaser.Game, place: string): Promise<void> {
  enterPlace(place);
  const sharp = planNow().sharp && sharpWanted(LOW_POWER, deviceSays());
  const bodies = planNow().bodies && creaturesAsked();
  // The first screen's models download while the stage's pictures do, not after them (WP4).
  if (bodies) prefetchFirstScreen(place);
  const art = await stageArt(place);
  const layer = new StageLayer(game.canvas, art, sharp, () => undefined, bodies, place);
  await breathe();
  const s = stageFor(view.width, view.height, eyeDistance(view.height), MID.y - playBottom());
  layer.build(s);
  layer.fit();
  const seen = { midX: MID.x, midY: MID.y, zoom: 1, roll: 0 };
  aimStage(layer.camera, s, seen, 0, { x: 0, y: 0 });
  await breathe();
  const stock = bodies ? new CreatureStock(layer.world, sharp, place) : null;
  await stock?.ready;
  while (stock?.standNext()) await breathe();
  // One of each, too small to see, so its shader, its points and its colours are all on the chip.
  stock?.batches.forEach((b) => b.rehearse());
  await layer.warm();
  await breathe();
  layer.render(0);
  ready = { place, layer, stock };
}

/** Settles when all of it is ready; whatever fails is left for the scene to try in its own time. */
export async function makeReady(game: Phaser.Game, w: Wanted): Promise<void> {
  const parts = [launcherReady(game, w), ...(w.stage ? [stageReady(game, w.placeId)] : [])];
  for (const r of await Promise.allSettled(parts))
    if (r.status === 'rejected') console.warn('[r3d] not ready ahead:', r.reason);
}
