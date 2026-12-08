/**
 * The place's bandleader, standing beside the stage. While the place has never been restored it is a
 * pale pencil sketch (made once, with the same sketch the backdrop wears); each act completed
 * cross-fades a third of its colour back; when the third is done it pops into full colour with a
 * hop and a burst, and it bobs on the beat. In a place already restored it is in colour from the
 * first frame and bobs. Two pictures, a colour one under a sketch one, so nothing is redrawn per
 * frame: only the sketch's alpha and the container's position change.
 */

import Phaser from 'phaser';

import { bandleaderFor } from '../../entities/bandleader/bandleader.data';
import { EASE } from '../../utils/tween';
import { widthAtHeight } from '../../utils/onDemandArt';
import {
  LEADER_FADE_MS,
  LEADER_FREED_HOP_MS,
  LEADER_FREED_HOP_PX,
  LEADER_FREED_POP,
  bobLift,
  colourShare,
  leaderSpot,
  wallBottomFor,
} from './leaderRules';
import type { ShowFx } from './ShowFx';
import { addSketchTexture, type PictureSource } from './sketchTexture';

const DEPTH = 20;
const SKETCH_KEY_PREFIX = 'show-leader-sketch-';

export class ShowLeader {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _sketch: Phaser.GameObjects.Image;
  private readonly _sketchKey: string;
  private readonly _footY: number;
  private readonly _x: number;
  private readonly _height: number;
  private readonly _fade = { v: 1 };
  private _bobbing: boolean;
  private _freed: boolean;

  private constructor(
    private readonly _scene: Phaser.Scene,
    worldId: string,
    private readonly _restoredBefore: boolean,
    key: string,
  ) {
    const spot = leaderSpot(wallBottomFor(worldId));
    this._footY = spot.footY;
    this._x = spot.x;
    this._height = spot.height;
    const width = widthAtHeight(_scene, key, spot.height);
    const colour = _scene.add.image(0, 0, key).setOrigin(0.5, 1).setDisplaySize(width, spot.height);
    this._sketchKey = SKETCH_KEY_PREFIX + worldId;
    const source = _scene.textures.get(key).getSourceImage() as PictureSource;
    addSketchTexture(_scene, this._sketchKey, source, source.width, source.height, 'stretch');
    this._sketch = _scene.add
      .image(0, 0, this._sketchKey)
      .setOrigin(0.5, 1)
      .setDisplaySize(width, spot.height);
    this._box = _scene.add.container(spot.x, spot.footY, [colour, this._sketch]).setDepth(DEPTH);
    this._freed = _restoredBefore;
    this._bobbing = _restoredBefore;
    this._fade.v = 1 - colourShare(0, _restoredBefore);
    this._sketch.setAlpha(this._fade.v);
  }

  /** Builds the leader of `worldId`'s place, or null when its picture has not been loaded. */
  static create(scene: Phaser.Scene, worldId: string, restoredBefore: boolean): ShowLeader | null {
    const def = bandleaderFor(worldId);
    if (!def || !scene.textures.exists(def.spriteKey)) return null;
    return new ShowLeader(scene, worldId, restoredBefore, def.spriteKey);
  }

  /** Where it stands and how big (for the dev tools and the screenshots). */
  get spot(): { x: number; footY: number; height: number } {
    return { x: this._x, footY: this._footY, height: this._height };
  }

  /** True once its colour is all back. */
  get freed(): boolean {
    return this._freed;
  }

  /** How much of the sketch still shows, 0 (all colour) to 1. */
  get sketchAlpha(): number {
    return this._sketch.alpha;
  }

  /** `done` acts are complete: that share of its colour is back (a place not yet restored only; the third act uses `free`). */
  setActs(done: number): void {
    if (this._restoredBefore || this._freed) return;
    const target = 1 - colourShare(Math.min(done, 2), false);
    this._fadeTo(target);
  }

  /** The place is restored: full colour, a hop and a burst. */
  free(fx: ShowFx): void {
    if (this._freed) return;
    this._freed = true;
    this._bobbing = true;
    this._fadeTo(0);
    const scene = this._scene;
    this._box.setScale(1);
    scene.tweens.add({
      targets: this._box,
      scale: LEADER_FREED_POP,
      duration: LEADER_FREED_HOP_MS / 2,
      yoyo: true,
      ease: EASE.bouncy,
    });
    const hop = { v: 0 };
    scene.tweens.add({
      targets: hop,
      v: 1,
      duration: LEADER_FREED_HOP_MS,
      onUpdate: () => this._box.setY(this._footY - Math.sin(hop.v * Math.PI) * LEADER_FREED_HOP_PX),
      onComplete: () => this._box.setY(this._footY),
    });
    fx.burstAt(this._x, this._footY - this._height / 2, this._height * 0.7);
  }

  /** The place dried out: a leader that was never freed goes back to the sketch. */
  dryOut(): void {
    if (this._restoredBefore || this._freed) return;
    this._fadeTo(1);
  }

  /** One frame: the bob on the beat. */
  update(beatPhase: number): void {
    if (!this._bobbing || this._scene.tweens.isTweening(this._box)) return;
    this._box.setY(this._footY - bobLift(beatPhase));
  }

  destroy(): void {
    this._scene.tweens.killTweensOf(this._box);
    this._scene.tweens.killTweensOf(this._fade);
    this._box.destroy();
    if (this._scene.textures.exists(this._sketchKey)) this._scene.textures.remove(this._sketchKey);
  }

  private _fadeTo(target: number): void {
    this._scene.tweens.killTweensOf(this._fade);
    this._scene.tweens.add({
      targets: this._fade,
      v: target,
      duration: LEADER_FADE_MS,
      onUpdate: () => this._sketch.setAlpha(this._fade.v),
    });
  }
}
