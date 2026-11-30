/**
 * World backdrops (CLAUDE.md §5.7 / WORLD_BACKGROUND_BRIEF.md). Real
 * illustrated art (WORLD_BG_ASSETS below) takes priority once delivered;
 * the procedural drawers below it (muted, low-saturation, never animated)
 * stay as the fallback for any world that doesn't have art yet.
 */

import Phaser from 'phaser';

import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import { keepPlaced, view } from '../../utils/view';
import { BACKGROUND_DRAWERS } from './backdropDrawings';

/*
 * Removed 2026-09-12: a soft cream scrim used to be painted over the wall
 * band to keep dim spinners legible against busy illustrated art. It
 * worked, but it read as exactly what it was — a lighter rectangle pasted
 * over the painting, with visible straight edges cutting through the
 * scene. Direct user feedback ("match scene style carefully so they feel
 * native not add on") made that trade the wrong way round. Legibility now
 * comes from the spinners themselves instead: thick Ink outlines and a
 * contact shadow per spinner (spinnerRenderers.ts), which is how the
 * backgrounds' own hand-drawn objects hold up against their backdrops.
 */

/**
 * worldId → texture key + file path for every world's illustrated backdrop
 * (WORLD_BACKGROUND_BRIEF.md), painted or not. Only the worlds named in
 * WORLD_BG_READY are loaded; the rest are drawn in code below.
 */
const WORLD_BG_ASSETS: Readonly<Record<string, { key: string; path: string }>> = {
  garden: { key: 'world_garden_bg', path: 'sprites/worlds/garden_bg.webp' },
  workshop: { key: 'world_workshop_bg', path: 'sprites/worlds/workshop_bg.webp' },
  kitchen: { key: 'world_kitchen_bg', path: 'sprites/worlds/kitchen_bg.webp' },
  funfair: { key: 'world_funfair_bg', path: 'sprites/worlds/funfair_bg.webp' },
  disco: { key: 'world_disco_bg', path: 'sprites/worlds/disco_bg.webp' },
  ship: { key: 'world_ship_bg', path: 'sprites/worlds/ship_bg.webp' },
};

/**
 * Worlds whose painting has been delivered and shipped. To switch a new
 * painting on: put `public/sprites/worlds/<id>_bg.webp` in place and add the
 * world's id here (for the Pirate Ship, 'ship'). Nothing else changes.
 */
const WORLD_BG_READY: ReadonlySet<string> = new Set([
  'garden',
  'workshop',
  'kitchen',
  'funfair',
  'disco',
  'ship',
]);

/** Worlds whose tall painting (for a phone held upright) is in `public/sprites/worlds/<id>_bg_tall.webp`. */
const WORLD_BG_TALL_READY: ReadonlySet<string> = new Set([
  'garden',
  'workshop',
  'kitchen',
  'funfair',
  'disco',
  'ship',
]);

/** The colour a world's tile on Home shows until its painting arrives. */
const STAND_IN_TILE_FILL: Readonly<Record<string, number>> = {
  ship: 0x6fb6d9,
};

/** The flat colour for a world's venue tile while it has no painting, if the world has its own. */
export function standInTileFill(worldId: string): number | undefined {
  return STAND_IN_TILE_FILL[worldId];
}

function readyAsset(worldId: string): { key: string; path: string } | undefined {
  return WORLD_BG_READY.has(worldId) ? WORLD_BG_ASSETS[worldId] : undefined;
}

/**
 * The tall painting of a world, for a phone held upright (900x1600, cut from the owner's 9:16
 * repaint of the same scene; every one is smaller than its wide painting). Loaded in place of the
 * wide one when the game starts upright, and fetched the first time it is needed if the phone is
 * turned later; until it arrives the wide painting is shown, cropped.
 */
function tallAsset(worldId: string): { key: string; path: string } | undefined {
  if (!WORLD_BG_TALL_READY.has(worldId)) return undefined;
  return { key: `world_${worldId}_bg_tall`, path: `sprites/worlds/${worldId}_bg_tall.webp` };
}

/** The painting that fits the way the screen is held now, then the other one: wide then tall sideways, tall then wide upright. */
function assetsInOrder(worldId: string): { key: string; path: string }[] {
  const wide = readyAsset(worldId);
  const tall = tallAsset(worldId);
  const order = view.portrait ? [tall, wide] : [wide, tall];
  return order.filter((a): a is { key: string; path: string } => a !== undefined);
}

/** Loads the world's painting for the way the screen is held now, if real art exists for it (the procedural fallback needs no asset). */
export function preloadWorldBackground(scene: Phaser.Scene, worldId: string): void {
  const asset = assetsInOrder(worldId)[0];
  if (asset && !scene.textures.exists(asset.key)) {
    scene.load.image(asset.key, asset.path);
  }
}

/** The texture key of a painting of this world that is loaded (the one that fits the screen first), if any: for tiles and swatches. */
export function worldBackgroundKey(worldId: string): string | undefined {
  // Outside a scene there is no texture manager to ask, so this names the preferred painting;
  // callers check that it is loaded, and `loadedBackgroundKey` picks one that is.
  return assetsInOrder(worldId)[0]?.key;
}

/** As `worldBackgroundKey`, but only a painting that is loaded in `scene` (whichever way up it was painted). */
export function loadedBackgroundKey(scene: Phaser.Scene, worldId: string): string | undefined {
  return assetsInOrder(worldId).find((a) => scene.textures.exists(a.key))?.key;
}

/**
 * How a scene's camera shows the backdrop: centred on y `centreY` at `zoom` (1 and the design
 * box's middle for every scene but the upright results screen, which shows its design smaller).
 */
export interface BackdropFit {
  readonly centreY: number;
  readonly zoom: number;
}
const STANDARD_FIT: BackdropFit = { centreY: GAME_HEIGHT / 2, zoom: 1 };

/** The scale at which the picture covers the screen with no distortion. */
function coverScale(image: Phaser.GameObjects.Image, fit: BackdropFit): number {
  return Math.max(view.width / image.width, view.height / image.height) / fit.zoom;
}

/** Draws an already-loaded illustrated background, scaled to cover the screen with no distortion (may crop). */
function drawIllustratedBackground(
  scene: Phaser.Scene,
  textureKey: string,
  fit: BackdropFit,
): Phaser.GameObjects.Image {
  const image = scene.add.image(GAME_WIDTH / 2, fit.centreY, textureKey).setDepth(-100);
  // Cover whatever the screen shows: all of the picture on 16:9, a little cropped on a longer phone.
  keepPlaced(scene, () => image.setScale(coverScale(image, fit)));
  return image;
}

/**
 * Renders the named world's backdrop: the painting that fits the way the screen is held; if only
 * the other one is loaded (the phone was turned since the game started), that one cropped, while
 * the right one is fetched and swapped in; and the procedural placeholder for a world with no art.
 */
export function drawWorldBackground(
  scene: Phaser.Scene,
  worldId: string,
  fit: BackdropFit = STANDARD_FIT,
): void {
  const wanted = assetsInOrder(worldId)[0];
  const loaded = loadedBackgroundKey(scene, worldId);
  if (!wanted || !loaded) {
    BACKGROUND_DRAWERS[worldId]?.(scene);
    return;
  }
  const image = drawIllustratedBackground(scene, loaded, fit);
  if (loaded === wanted.key) return;
  scene.load.image(wanted.key, wanted.path);
  scene.load.once(`filecomplete-image-${wanted.key}`, () => {
    if (!image.active) return;
    image.setTexture(wanted.key);
    image.setScale(coverScale(image, fit));
  });
  scene.load.start();
}
