/**
 * The launcher prize's pictures and the swap in Granny's hands: the next launchers' art is fetched
 * behind the play (so a prize never waits on the network), and a won launcher's rig replaces the one
 * she holds as soon as its picture is in.
 */

import type Phaser from 'phaser';

import { queueGunArt } from '../../../entities/gun/gunArtLoader';

import { RARITY_ORDER } from '../../../entities/gun/gun.types';
import { bakeGraphics } from '../../../utils/bake';
import { addPictureDecoded } from '../../../utils/decodeAhead';
import { queuePicture } from '../../../utils/onDemandArt';
import { BarrelRig, rigArtFor } from '../../show/rig/BarrelRig';
import { rigKindFor } from '../../show/rig/rigRules';
import { lookBakes } from '../projlook/bakeLook';
import { lookFor } from '../projlook/lookRules';
import type { ScenePieces } from '../sceneHosts';
import type { WarmJob } from '../warm/warmQueue';
import { runWarm } from '../warm/warmRun';
import { launcherDef, sideKey, sidePath } from '../launchers/launcherDefs';
import { artIdOf } from '../launchers/catalogRules';
import { PRIZE_GUN_ART_AHEAD } from './prizeArt.data';
import { newArtCard, newArtPlayExtras } from '../launchers/art/newArtRules';
import { wearsNewArt } from '../launchers/art/launcherLook';

/** The rays behind a launcher just bought: white, so they take its rarity's colour cleanly. */
export const LAUNCHER_RAYS = 'launcher-rays';
const RAYS_R = 215;
const RAYS = 14;
const RAY_HALF_RAD = 0.09;

/** Bakes the launcher's rays (idempotent). */
export function bakeLauncherRays(scene: Phaser.Scene): void {
  bakeGraphics(scene, LAUNCHER_RAYS, RAYS_R + 5, (g) => {
    for (let i = 0; i < RAYS; i++) {
      const a = (i / RAYS) * Math.PI * 2;
      g.fillStyle(0xffffff, 0.55).fillTriangle(
        0,
        0,
        Math.cos(a - RAY_HALF_RAD) * RAYS_R,
        Math.sin(a - RAY_HALF_RAD) * RAYS_R,
        Math.cos(a + RAY_HALF_RAD) * RAYS_R,
        Math.sin(a + RAY_HALF_RAD) * RAYS_R,
      );
    }
  });
}

/** Frames after a fetch before the launchers' bombs start baking (the fetch's own frame comes first). */
const LOOK_WARM_WAIT_FRAMES = 30;

/**
 * Fetches, off the game's thread, the launcher and side pictures of the blasters `ids`, and for one
 * with new art its other frames, its projectile and its card (what the prize, the bar and the rig show).
 */
export function fetchPrizeArt(scene: Phaser.Scene, ids: readonly string[]): void {
  if (!scene.sys.isActive()) return;
  let queued = false;
  const later = (key: string, path: string): void => {
    queuePicture(scene, key, path);
    queued = true;
  };
  for (const id of ids) {
    const gun = launcherDef(id);
    if (!gun) continue;
    const rig = rigArtFor(id, rigKindFor(gun.rarity), true);
    addPictureDecoded(scene, rig.key, rig.path, () => later(rig.key, rig.path));
    const side = sideKey(id);
    if (!wearsNewArt(id)) addPictureDecoded(scene, side, sidePath(id), () => later(side, sidePath(id)));
    // The picture the next world's first frame asks for, so its art gate has nothing to wait for.
    if (PRIZE_GUN_ART_AHEAD && queueGunArt(scene, [artIdOf(id)]) > 0) queued = true;
    const card = newArtCard(id);
    for (const p of card ? [...newArtPlayExtras(id), card] : [])
      addPictureDecoded(scene, p.key, p.path, () => later(p.key, p.path));
  }
  if (queued && !scene.load.isLoading()) scene.load.start();
  warmPrizeLooks(scene, ids);
}

/**
 * Bakes the bombs of the launchers `ids` a texture a frame, so the padlock that hands one over does
 * not bake its six textures in the frame it lands (25 to 30 ms on a desk slowed four times, 2026-12-23).
 */
function warmPrizeLooks(scene: Phaser.Scene, ids: readonly string[]): void {
  const jobs: WarmJob[] = [];
  for (const id of ids) {
    const gun = launcherDef(id);
    if (!gun) continue;
    const spec = lookFor({ ...gun, rarityRank: RARITY_ORDER.indexOf(gun.rarity) });
    lookBakes(scene, spec).forEach((run, i) => jobs.push({ name: `look ${id} ${i}`, run }));
  }
  if (jobs.length > 0) runWarm(scene, jobs, LOOK_WARM_WAIT_FRAMES);
}

/** Puts launcher `id`'s rig in Granny's hands if its picture is in; false means "try again next frame". */
export function swapRig(scene: Phaser.Scene, pieces: ScenePieces, id: string): boolean {
  const gun = launcherDef(id);
  if (!gun) return true;
  const kind = rigKindFor(gun.rarity);
  if (!BarrelRig.ready(scene, kind, id)) return false;
  pieces.rig()?.destroy();
  pieces.setRig(new BarrelRig(scene, kind, id), id);
  return true;
}
