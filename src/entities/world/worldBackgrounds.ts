/**
 * World backdrops (CLAUDE.md §5.7 / WORLD_BACKGROUND_BRIEF.md). Real
 * illustrated art (WORLD_BG_ASSETS below) takes priority once delivered;
 * the procedural drawers (backdropDrawings.ts) stay as the fallback for a
 * world with no art yet.
 *
 * Loaded on demand since 2026-11-30: at start-up only the small picture of
 * every world (`<id>_thumb.webp`, for tiles) and the backdrop of the world
 * the player is in are loaded. Any other backdrop is fetched the first time
 * it is drawn, with the small picture standing in, soft, until it arrives.
 */

import type Phaser from 'phaser';

import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import { keepPlaced, view } from '../../utils/view';
import { BACKGROUND_DRAWERS } from './backdropDrawings';
import { LATER_WORLDS } from './laterWorlds.data';

/**
 * worldId → texture key + file path for every world's illustrated backdrop
 * (WORLD_BACKGROUND_BRIEF.md), painted or not. Only the worlds named in
 * WORLD_BG_READY are loaded; the rest are drawn in code below.
 */
interface PictureAsset {
  readonly key: string;
  readonly path: string;
}

const WORLD_BG_ASSETS: Readonly<Record<string, PictureAsset>> = {
  garden: { key: 'world_garden_bg', path: 'sprites/worlds/garden_bg.webp' },
  workshop: { key: 'world_workshop_bg', path: 'sprites/worlds/workshop_bg.webp' },
  kitchen: { key: 'world_kitchen_bg', path: 'sprites/worlds/kitchen_bg.webp' },
  funfair: { key: 'world_funfair_bg', path: 'sprites/worlds/funfair_bg.webp' },
  disco: { key: 'world_disco_bg', path: 'sprites/worlds/disco_bg.webp' },
  ship: { key: 'world_ship_bg', path: 'sprites/worlds/ship_bg.webp' },
  jungle: { key: 'world_jungle_bg', path: 'sprites/worlds/jungle_bg.webp' },
  castle: { key: 'world_castle_bg', path: 'sprites/worlds/castle_bg.webp' },
  ...Object.fromEntries(
    LATER_WORLDS.map((row) => [
      row.id,
      { key: `world_${row.id}_bg`, path: `sprites/worlds/${row.id}_bg.webp` },
    ]),
  ),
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
  'jungle',
  'castle',
  ...LATER_WORLDS.map((row) => row.id),
]);

/** Worlds whose tall painting (for a phone held upright) is in `public/sprites/worlds/<id>_bg_tall.webp`. */
const WORLD_BG_TALL_READY: ReadonlySet<string> = new Set([
  'garden',
  'workshop',
  'kitchen',
  'funfair',
  'disco',
  'ship',
  'jungle',
  'castle',
  ...LATER_WORLDS.map((row) => row.id),
]);

/** The colour a world's tile on Home shows until its painting arrives. */
const STAND_IN_TILE_FILL: Readonly<Record<string, number>> = {
  ship: 0x6fb6d9,
};

/** The flat colour for a world's venue tile while it has no painting, if the world has its own. */
export function standInTileFill(worldId: string): number | undefined {
  return STAND_IN_TILE_FILL[worldId];
}

/** Worlds that show another picture for this page (the Garden, a still of its 3D stage). */
const DRESSED = new Map<string, { readonly wide: PictureAsset; readonly tall: PictureAsset }>();

/** Gives a world other pictures, wide and tall, for as long as the page lives: call it before the world is loaded. */
export function dressWorld(worldId: string, wide: PictureAsset, tall: PictureAsset): void {
  DRESSED.set(worldId, { wide, tall });
}

function readyAsset(worldId: string): PictureAsset | undefined {
  const dressed = DRESSED.get(worldId);
  if (dressed) return dressed.wide;
  return WORLD_BG_READY.has(worldId) ? WORLD_BG_ASSETS[worldId] : undefined;
}

/**
 * The tall painting of a world, for a phone held upright (900x1600, cut from the owner's 9:16
 * repaint of the same scene; every one is smaller than its wide painting). Loaded in place of the
 * wide one when the game starts upright, and fetched the first time it is needed if the phone is
 * turned later; until it arrives the wide painting is shown, cropped.
 */
function tallAsset(worldId: string): PictureAsset | undefined {
  const dressed = DRESSED.get(worldId);
  if (dressed) return dressed.tall;
  if (!WORLD_BG_TALL_READY.has(worldId)) return undefined;
  return { key: `world_${worldId}_bg_tall`, path: `sprites/worlds/${worldId}_bg_tall.webp` };
}

/** The painting that fits the way the screen is held now, then the other one: wide then tall sideways, tall then wide upright. */
function assetsInOrder(worldId: string): PictureAsset[] {
  const wide = readyAsset(worldId);
  const tall = tallAsset(worldId);
  const order = view.portrait ? [tall, wide] : [wide, tall];
  return order.filter((a): a is PictureAsset => a !== undefined);
}

/** The painting a world's show needs first for the way the screen is held (`portrait`): its tall one upright, its wide one sideways; undefined for a world drawn in code. For prefetching. */
export function backdropPicture(worldId: string, portrait: boolean): PictureAsset | undefined {
  const wide = readyAsset(worldId);
  const tall = tallAsset(worldId);
  return portrait ? (tall ?? wide) : (wide ?? tall);
}

/** The small picture of a world (320x180, `npm run thumbs`), which every painted world ships. */
function thumbAsset(worldId: string): PictureAsset | undefined {
  if (!WORLD_BG_READY.has(worldId)) return undefined;
  return { key: `world_${worldId}_thumb`, path: `sprites/worlds/${worldId}_thumb.webp` };
}

/** Loads a world's small picture: every world's, at start-up. */
export function preloadWorldThumb(scene: Phaser.Scene, worldId: string): void {
  const asset = thumbAsset(worldId);
  if (asset && !scene.textures.exists(asset.key)) scene.load.image(asset.key, asset.path);
}

/** The texture key of a world's small picture, if it is loaded. */
export function worldThumbKey(scene: Phaser.Scene, worldId: string): string | undefined {
  const key = thumbAsset(worldId)?.key;
  return key !== undefined && scene.textures.exists(key) ? key : undefined;
}

/** A wide picture of a world that can be shown now: its wide painting if that is loaded, else its small picture. */
export function widePictureKey(scene: Phaser.Scene, worldId: string): string | undefined {
  const wide = readyAsset(worldId)?.key;
  if (wide !== undefined && scene.textures.exists(wide)) return wide;
  return worldThumbKey(scene, worldId);
}

/** Fetches a picture that is not loaded yet and calls `onReady` when it is (at once if it already is). */
function fetchPicture(scene: Phaser.Scene, asset: PictureAsset, onReady: () => void): void {
  if (scene.textures.exists(asset.key)) {
    onReady();
    return;
  }
  scene.load.image(asset.key, asset.path);
  scene.load.once(`filecomplete-image-${asset.key}`, onReady);
  scene.load.start();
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

/** The backdrop a scene has drawn last (so a second call for the same world does nothing while it stands). */
const DRAWN = new WeakMap<Phaser.Scene, { worldId: string; image: Phaser.GameObjects.Image }>();

/**
 * Renders the named world's backdrop: the painting that fits the way the screen is held. If it is
 * not loaded yet (another world's, or the phone was turned), what there is stands in while it is
 * fetched and swapped in: the other painting cropped, else the world's small picture, soft, else
 * the procedural drawing. A world with no art gets the procedural drawing.
 */
export function drawWorldBackground(
  scene: Phaser.Scene,
  worldId: string,
  fit: BackdropFit = STANDARD_FIT,
): void {
  const prev = DRAWN.get(scene);
  // Drawn already (a scene may draw its backdrop early, while its pictures load): never twice.
  if (prev && prev.worldId === worldId && prev.image.active) return;
  const wanted = assetsInOrder(worldId)[0];
  if (!wanted) {
    BACKGROUND_DRAWERS[worldId]?.(scene);
    return;
  }
  const standIn = loadedBackgroundKey(scene, worldId) ?? worldThumbKey(scene, worldId);
  const image = standIn ? drawIllustratedBackground(scene, standIn, fit) : null;
  if (image) DRAWN.set(scene, { worldId, image });
  if (!image) BACKGROUND_DRAWERS[worldId]?.(scene);
  if (standIn === wanted.key) return;
  fetchPicture(scene, wanted, () => {
    if (!image) {
      if (scene.sys.isActive()) drawIllustratedBackground(scene, wanted.key, fit);
      return;
    }
    if (!image.active) return;
    image.setTexture(wanted.key);
    image.setScale(coverScale(image, fit));
  });
}
