/**
 * The peek: a round window about 260 px across that pops up beside a landmark that is still locked,
 * showing that world's own picture, with the padlock on its rim and the world's name under it. It
 * is a look ahead, to make the player want to get there: it closes after a few seconds or at the
 * next tap, and is shown briefly when a show has just unlocked a place. The picture is baked once
 * from the world's small thumbnail (loaded at start-up for every world).
 */

import type Phaser from 'phaser';

import { worldThumbKey } from '../../entities/world/worldBackgrounds';
import { WORLD_DEFS } from '../../entities/world/world.data';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import type { MapModel } from './mapModel';
import { PEEK_SIZE, peekSpot } from './mapMarks';
import type { Point } from './mapRules';
import { LOCK_KEY } from './placeArt';

/** The window's size, logical px. */
/** How long a peek stays open when nobody taps, ms. */
export const PEEK_MS = 3000;
const PIX = 2;
const RIM_PX = 8;
const OUTLINE_PX = 5;
const POP_MS = 300;
const NAME_GAP_PX = 22;
/** The padlock sits on the rim, this many degrees round from the top (right), and is this much bigger than 1. */
const LOCK_ANGLE = -Math.PI / 4;
/** The baked round picture of a world for its peek: the thumbnail cropped to a circle with a Cloud rim and an Ink outline. */
function ensurePeekTexture(scene: Phaser.Scene, worldId: string): string {
  const key = `map-peek-${worldId}`;
  const thumb = worldThumbKey(scene, worldId);
  if (scene.textures.exists(key) || typeof document === 'undefined') return key;
  const size = PEEK_SIZE * PIX;
  const texture = scene.textures.createCanvas(key, size, size);
  const ctx = texture?.getContext();
  if (!texture || !ctx) return key;
  const r = size / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(r, r, r - (OUTLINE_PX + RIM_PX) * PIX, 0, Math.PI * 2);
  ctx.clip();
  if (thumb) {
    const source = scene.textures.get(thumb).getSourceImage() as CanvasImageSource & {
      width: number;
      height: number;
    };
    const cover = Math.max(size / source.width, size / source.height);
    ctx.drawImage(
      source,
      (size - source.width * cover) / 2,
      (size - source.height * cover) / 2,
      source.width * cover,
      source.height * cover,
    );
  } else {
    ctx.fillStyle = COLOUR_HEX.softSlate;
    ctx.fillRect(0, 0, size, size);
  }
  ctx.restore();
  ctx.lineWidth = RIM_PX * PIX;
  ctx.strokeStyle = COLOUR_HEX.cloud;
  ctx.beginPath();
  ctx.arc(r, r, r - (OUTLINE_PX + RIM_PX / 2) * PIX, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = OUTLINE_PX * PIX;
  ctx.strokeStyle = COLOUR_HEX.ink;
  ctx.beginPath();
  ctx.arc(r, r, r - (OUTLINE_PX * PIX) / 2, 0, Math.PI * 2);
  ctx.stroke();
  texture.refresh();
  return key;
}

export class MapPeek {
  private _holder: Phaser.GameObjects.Container | null = null;
  private _timer: Phaser.Time.TimerEvent | null = null;
  private readonly _keys = new Set<string>();

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _parent: Phaser.GameObjects.Container,
    private readonly _model: MapModel,
  ) {}

  /** True while a peek is showing. */
  get isOpen(): boolean {
    return this._holder !== null;
  }

  /** Opens the peek for a world's landmark, for `ms` (or until closed). */
  open(worldId: string, place: Point, ms: number = PEEK_MS): void {
    this.close();
    const spot = peekSpot(this._model, place);
    const key = ensurePeekTexture(this._scene, worldId);
    this._keys.add(key);
    const picture = this._scene.add.image(0, 0, key).setScale(1 / PIX);
    const name = this._scene.add
      .text(
        0,
        PEEK_SIZE / 2 + NAME_GAP_PX,
        WORLD_DEFS.find((w) => w.id === worldId)?.name ?? '',
        textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5);
    const lock = this._scene.add
      .image(
        Math.cos(LOCK_ANGLE) * (PEEK_SIZE / 2 - RIM_PX),
        Math.sin(LOCK_ANGLE) * (PEEK_SIZE / 2 - RIM_PX),
        LOCK_KEY,
      )
      .setScale(BAKED_SCALE);
    this._holder = this._scene.add.container(spot.x, spot.y, [picture, lock, name]).setScale(0);
    this._parent.add(this._holder);
    this._scene.tweens.add({ targets: this._holder, scale: 1, duration: POP_MS, ease: 'Back.Out' });
    this._timer = this._scene.time.delayedCall(ms, () => this.close());
  }

  /** Closes the peek. */
  close(): void {
    this._timer?.remove();
    this._timer = null;
    if (!this._holder) return;
    this._scene.tweens.killTweensOf(this._holder);
    this._holder.destroy();
    this._holder = null;
  }

  destroy(): void {
    this.close();
    for (const key of this._keys)
      if (this._scene.textures.exists(key)) this._scene.textures.remove(key);
    this._keys.clear();
  }
}
