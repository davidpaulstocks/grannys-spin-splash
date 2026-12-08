/**
 * The place's bandleader, standing beside the stage. While the place has never been restored it is
 * locked in a cage (`ShowCage`: the back layer, the leader standing on its floor, then the front
 * layer with three padlocks) and is a pale pencil sketch (made once, with the same sketch the
 * backdrop wears); each act completed cross-fades a third of its colour back, a padlock falls
 * open and the leader jumps for joy; when the show ends in a win the cage bursts and the leader
 * leaps in a big arc to the middle of the stage, where the introduction takes over, and then it
 * stands free and bobs on the beat. In a place already restored there is no cage: it is in colour
 * from the first frame and bobs. Two pictures, a colour one under a sketch one, so nothing is
 * redrawn per frame: only the sketch's alpha and the container's place change.
 */

import Phaser from 'phaser';

import { bandleaderFor } from '../../entities/bandleader/bandleader.data';
import { EASE } from '../../utils/tween';
import { widthAtHeight } from '../../utils/onDemandArt';
import {
  CAGE_JOY_HOP_MS,
  CAGE_JOY_HOP_PX,
  LEAP_MS,
  creatureFeet,
  creatureFitHeight,
  leapPoint,
  padlockForAct,
  type Pt,
} from './cageRules';
import { LEADER_FADE_MS, bobLift, colourShare, leaderSpot, wallBottomFor } from './leaderRules';
import { ShowCage } from './ShowCage';
import type { ShowFx } from './ShowFx';
import { ACT_COUNT } from './showRules';
import { addSketchTexture, type PictureSource } from './sketchTexture';

const DEPTH = 20;
const SKETCH_KEY_PREFIX = 'show-leader-sketch-';

/** Where the leader lands after its leap: the feet's point and the height it has by then. */
export interface LeapLanding {
  readonly feet: Pt;
  readonly height: number;
}

export class ShowLeader {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _sketch: Phaser.GameObjects.Image;
  private readonly _sketchKey: string;
  private readonly _cage: ShowCage | null;
  private readonly _home: Pt;
  private readonly _caged: Pt;
  private readonly _cagedScale: number;
  private readonly _x: number;
  private readonly _height: number;
  private readonly _footY: number;
  private readonly _fade = { v: 1 };
  private _bobbing: boolean;
  private _freed: boolean;
  private _breaking = false;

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
    this._home = { x: spot.x, y: spot.footY };
    const width = widthAtHeight(_scene, key, spot.height);
    const colour = _scene.add.image(0, 0, key).setOrigin(0.5, 1).setDisplaySize(width, spot.height);
    this._sketchKey = SKETCH_KEY_PREFIX + worldId;
    const source = _scene.textures.get(key).getSourceImage() as PictureSource;
    addSketchTexture(_scene, this._sketchKey, source, source.width, source.height, 'stretch');
    this._sketch = _scene.add
      .image(0, 0, this._sketchKey)
      .setOrigin(0.5, 1)
      .setDisplaySize(width, spot.height);
    this._cage = _restoredBefore
      ? null
      : new ShowCage(_scene, {
          x: spot.x,
          footY: spot.footY,
          width: spot.cageWidth,
          height: spot.cageHeight,
        });
    this._caged = creatureFeet(spot.x, spot.footY, spot.cageWidth, spot.cageHeight);
    this._cagedScale = this._cage
      ? creatureFitHeight(spot.cageWidth, spot.cageHeight, width / spot.height) / spot.height
      : 1;
    const start = this._cage ? this._caged : this._home;
    this._box = _scene.add
      .container(start.x, start.y, [colour, this._sketch])
      .setDepth(DEPTH)
      .setScale(this._cagedScale);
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

  /** Where it stands when free and how big (for the dev tools and the screenshots). */
  get spot(): { x: number; footY: number; height: number } {
    return { x: this._x, footY: this._footY, height: this._height };
  }

  /** True once it is out of its cage (or never was in one). */
  get freed(): boolean {
    return this._freed;
  }

  /** True while it is locked in the cage. */
  get caged(): boolean {
    return this._cage !== null && !this._freed;
  }

  /** How many padlocks are still on the cage (0 when there is none). */
  get padlocksOn(): number {
    return this._cage?.locked ?? 0;
  }

  /** How much of the sketch still shows, 0 (all colour) to 1. */
  get sketchAlpha(): number {
    return this._sketch.alpha;
  }

  /** The show opens: the cage rattles and the padlocks glint in turn; `onEach(i)` fires as each does (the HUD's star pulses). */
  opening(onEach: (i: number) => void): void {
    if (!this.caged) return;
    this._cage?.rattle();
    this._cage?.glintAll(onEach);
  }

  /** `done` acts are complete: that share of its colour is back (a place not yet restored only). */
  setActs(done: number): void {
    if (this._restoredBefore || this._freed) return;
    this._fadeTo(1 - colourShare(Math.min(done, ACT_COUNT), false));
  }

  /**
   * Act `act` (0-based) is won: a spark flies from `from` (its star) to its padlock, which opens
   * and falls; the cage shakes and the leader jumps for joy; a share of its colour returns.
   */
  actWon(act: number, from: Pt): void {
    if (!this.caged || !this._cage) return;
    this.setActs(act + 1);
    this._cage.openPadlock(padlockForAct(act), from, () => this._joy());
  }

  /**
   * The show was won: the cage bursts, the leader leaps in a big arc to `landing` (where the
   * introduction takes over) and `onLanded` is called; then it stands free beside Granny. With no
   * cage, `onLanded` is called at once.
   */
  breakOut(fx: ShowFx, landing: LeapLanding, onLanded: () => void): void {
    if (!this.caged || !this._cage || this._breaking) {
      onLanded();
      return;
    }
    this._breaking = true;
    this._fadeTo(0);
    this._cage.burst(fx);
    const from = { ...this._caged };
    const t = { v: 0 };
    const toScale = landing.height / this._height;
    this._scene.tweens.add({
      targets: t,
      v: 1,
      duration: LEAP_MS,
      ease: 'Sine.InOut',
      onUpdate: () => {
        const p = leapPoint(from, landing.feet, t.v);
        this._box.setPosition(p.x, p.y);
        this._box.setScale(this._cagedScale + (toScale - this._cagedScale) * t.v);
      },
      onComplete: () => {
        this._land();
        onLanded();
      },
    });
  }

  /** The place dried out: a leader that was never freed goes back to the sketch. */
  dryOut(): void {
    if (this._restoredBefore || this._freed) return;
    this._fadeTo(1);
  }

  /** One frame: the bob on the beat (free), or the cage's shake on it once every padlock has gone. */
  update(beatPhase: number): void {
    if (this.caged) {
      this._cage?.beatShake(beatPhase);
      return;
    }
    if (!this._bobbing || this._scene.tweens.isTweening(this._box)) return;
    this._box.setY(this._footY - bobLift(beatPhase));
  }

  destroy(): void {
    this._scene.tweens.killTweensOf(this._box);
    this._scene.tweens.killTweensOf(this._fade);
    this._cage?.destroy();
    this._box.destroy();
    if (this._scene.textures.exists(this._sketchKey)) this._scene.textures.remove(this._sketchKey);
  }

  /** Back beside Granny, free and full size (the leap ended under the introduction's dimming). */
  private _land(): void {
    this._freed = true;
    this._bobbing = true;
    this._box.setScale(1).setPosition(this._home.x, this._home.y);
  }

  /** A hop for joy inside the cage. */
  private _joy(): void {
    if (this._freed) return;
    this._scene.tweens.killTweensOf(this._box);
    this._box.setY(this._caged.y);
    this._scene.tweens.add({
      targets: this._box,
      y: this._caged.y - CAGE_JOY_HOP_PX,
      duration: CAGE_JOY_HOP_MS,
      yoyo: true,
      ease: EASE.standardOut,
    });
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
