/**
 * opening/: the gust (docs/FINAL_STRATEGY.md, lane 11). A first-ever launch opens on the Garden in
 * full colour, then Sir Blowdry crosses and the picture turns to pencil behind him: a coloured copy
 * of the backdrop, cropped by the sweep, lies over lane 1's pencil layer. Input is never blocked;
 * any input (or water on him) finishes the sweep within `GUST_SKIP_MS`. Every other launch opens
 * faded at once. Driven by the frame's delta, no timer. Emits `openingDone` once.
 */

import Phaser from 'phaser';

import { drylingPicture } from '../../../entities/dryling/dryling.data';
import { loadedBackgroundKey } from '../../../entities/world/worldBackgrounds';
import { view } from '../../../utils/view';
import { OPENING, RESTORE_DEPTH } from '../restore.data';
import type { Landing, OpeningPort, RestoreContext } from '../restore.types';
import {
  GUST_BOB,
  GUST_BOSS_HEIGHT_PX,
  GUST_COPY_DEPTH,
  GUST_FLIGHT_SHARE,
  GUST_HIT_RADIUS_PX,
  GUST_MARGIN_PX,
  GUST_MOVE_PX,
} from './opening.data';
import {
  cropFromEdge,
  gustOver,
  hurrySkip,
  openingDue,
  skipAt,
  sweepProgress,
  sweepX,
  type GustSkip,
} from './openingRules';

export class Opening implements OpeningPort {
  private _running = false;
  private _elapsed = 0;
  private _skip: GustSkip | null = null;
  private _copy: Phaser.GameObjects.Image | null = null;
  private _boss: Phaser.GameObjects.Image | null = null;
  private _edge = Number.NEGATIVE_INFINITY;
  private _startPointer: { x: number; y: number } | null = null;

  private readonly _onInput = (): void => this.skip();
  private readonly _onMove = (pointer: Phaser.Input.Pointer): void => {
    const from = this._startPointer;
    if (!from) {
      this._startPointer = { x: pointer.x, y: pointer.y };
      return;
    }
    if (Math.hypot(pointer.x - from.x, pointer.y - from.y) >= GUST_MOVE_PX) this.skip();
  };
  private readonly _onLand = (landing: Landing): void => {
    if (this._running && landing.x > this._edge) {
      this._skip = hurrySkip(this._elapsed, this._skip ?? skipAt(this._elapsed, null));
    }
    const boss = this._boss;
    if (boss && Math.hypot(landing.x - boss.x, landing.y - boss.y) <= GUST_HIT_RADIUS_PX) {
      this.skip();
    }
  };

  constructor(private readonly _ctx: RestoreContext) {}

  get running(): boolean {
    return this._running;
  }

  start(): void {
    const { run, scene, world, bus, input } = this._ctx;
    const key = loadedBackgroundKey(scene, world.id);
    if (!openingDue(OPENING, run.firstEver, run.placeIndex) || !key) {
      bus.emit('openingDone');
      return;
    }
    this._running = true;
    this._copy = this._buildCopy(key);
    this._boss = this._buildBoss();
    const pointer = scene.input.activePointer;
    this._startPointer = { x: pointer.x, y: pointer.y };
    input.on('press', this._onInput);
    scene.input.on('pointerdown', this._onInput);
    scene.input.on('pointermove', this._onMove);
    scene.input.keyboard?.on('keydown', this._onInput);
    bus.on('land', this._onLand);
    this._apply(0);
  }

  update(_time: number, delta: number): void {
    if (!this._running) return;
    this._elapsed += delta;
    const progress = sweepProgress(this._elapsed, this._skip);
    this._apply(progress);
    if (gustOver(progress)) this._finish();
  }

  /** Any input: the sweep finishes from where it is within `GUST_SKIP_MS`. */
  skip(): void {
    if (!this._running) return;
    this._skip = skipAt(this._elapsed, this._skip);
  }

  destroy(): void {
    this._detach();
    this._running = false;
    this._copy?.destroy();
    this._boss?.destroy();
    this._copy = null;
    this._boss = null;
  }

  private _buildCopy(key: string): Phaser.GameObjects.Image {
    const image = this._ctx.scene.add
      .image(view.left + view.width / 2, view.top + view.height / 2, key)
      .setDepth(GUST_COPY_DEPTH);
    return image.setScale(Math.max(view.width / image.width, view.height / image.height));
  }

  private _buildBoss(): Phaser.GameObjects.Image | null {
    const { scene } = this._ctx;
    const key = drylingPicture('boss').key;
    if (!scene.textures.exists(key)) return null;
    const boss = scene.add.image(view.left, view.top, key).setDepth(RESTORE_DEPTH.dryling);
    return boss.setScale(GUST_BOSS_HEIGHT_PX / boss.height);
  }

  /** Crops the coloured copy to what the sweep has not reached and carries Sir Blowdry along its edge. */
  private _apply(progress: number): void {
    const edge = sweepX(progress, view.left, view.width, GUST_MARGIN_PX);
    this._edge = edge;
    const copy = this._copy;
    if (copy) {
      const left = copy.x - copy.displayWidth / 2;
      const crop = cropFromEdge(edge, left, copy.scaleX, copy.width, copy.height);
      copy.setCrop(crop.x, 0, crop.width, crop.height);
      copy.setPosition(copy.x, copy.y);
    }
    const boss = this._boss;
    if (boss) {
      const bob = Math.sin(this._elapsed * GUST_BOB.speed);
      boss.setPosition(edge, view.top + view.height * GUST_FLIGHT_SHARE + bob * GUST_BOB.px);
      boss.setRotation(GUST_BOB.lean * (0.5 + 0.5 * bob));
    }
  }

  private _finish(): void {
    this._running = false;
    this._detach();
    this._copy?.destroy();
    this._boss?.destroy();
    this._copy = null;
    this._boss = null;
    this._ctx.bus.emit('openingDone');
  }

  private _detach(): void {
    const { scene, bus, input } = this._ctx;
    input.off('press', this._onInput);
    scene.input.off('pointerdown', this._onInput);
    scene.input.off('pointermove', this._onMove);
    scene.input.keyboard?.off('keydown', this._onInput);
    bus.off('land', this._onLand);
  }
}
