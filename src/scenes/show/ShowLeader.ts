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

import {
  bandleaderFor,
  leaderPictureKey,
  type BandleaderDef,
} from '../../entities/bandleader/bandleader.data';
import { headOf, slumpBox } from './leaderSlump';
import { widthAtHeight } from '../../utils/onDemandArt';
import { creatureFeet, creatureFitHeight, padlockForAct, type Pt } from './cageRules';
import { LEADER_FADE_MS, bobLift, colourShare, leaderSpot, wallBottomFor } from './leaderRules';
import type { LeaderSpot } from './leaderRules';
import { ShowCage, type CageShatterInfo, type PadlockPicture } from './ShowCage';
import { BIG_RATTLE_DEG, LEADER_STAGE } from './climax/climax.data';
import { bowBox, joyHop, landBox, leapBox, runBox } from './leaderMoves';
import { ACT_COUNT } from './showRules';
import { addSketchTexture, type PictureSource } from './sketchTexture';

const DEPTH = 20;
const SKETCH_KEY_PREFIX = 'show-leader-sketch-';

export class ShowLeader {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _sketch: Phaser.GameObjects.Image;
  private readonly _colour: Phaser.GameObjects.Image;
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
  private _staged = false;
  private _dancing = false;
  /** Where its feet are while it stands free (its place, or the stage spot after a leap). */
  private _stand: Pt;

  private constructor(
    private readonly _scene: Phaser.Scene,
    worldId: string,
    private readonly _restoredBefore: boolean,
    private readonly _def: BandleaderDef,
    where?: LeaderSpot,
  ) {
    const spot = where ?? leaderSpot(wallBottomFor(worldId));
    this._footY = spot.footY;
    this._x = spot.x;
    this._height = spot.height;
    this._home = { x: spot.x, y: spot.footY };
    this._stand = this._home;
    const caged = !_restoredBefore;
    const loaded = (k: string): boolean => _scene.textures.exists(k);
    const key = leaderPictureKey(_def, caged, loaded) ?? _def.spriteKey;
    const width = widthAtHeight(_scene, key, spot.height);
    this._colour = _scene.add.image(0, 0, key).setOrigin(0.5, 1).setDisplaySize(width, spot.height);
    const colour = this._colour;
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

  /** Builds the leader of `worldId`'s place (null if its picture is not loaded); `where` replaces the show's spot. */
  static create(
    scene: Phaser.Scene,
    id: string,
    restoredBefore: boolean,
    where?: LeaderSpot,
  ): ShowLeader | null {
    const def = bandleaderFor(id);
    const key = def && leaderPictureKey(def, !restoredBefore, (k) => scene.textures.exists(k));
    return def && key ? new ShowLeader(scene, id, restoredBefore, def, where) : null;
  }

  /** Where it stands when free and how big (for the dev tools and the screenshots). */
  get spot(): { x: number; footY: number; height: number } {
    return { x: this._x, footY: this._footY, height: this._height };
  }

  /** True once it is out of its cage (or never was in one). */
  get freed(): boolean {
    return this._freed;
  }

  /** Locked in the cage. */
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

  /** Act `act` is won: some colour returns and its padlock comes off to break (null if none). */
  takePadlock(act: number): PadlockPicture | null {
    if (!this.caged || !this._cage) return null;
    this.setActs(act + 1);
    return this._cage.takePadlock(padlockForAct(act));
  }

  /** A padlock has just broken: the cage rattles hard, the leader hops for joy and the locks left glint in turn. */
  lockBroken(onEach: (i: number) => void): void {
    this._cage?.rattle(4, BIG_RATTLE_DEG);
    this.hop();
    this._cage?.glintAll(onEach);
  }

  /** The cage shatters into pieces (`spawn` is told what to break); the leader is free from this moment. */
  shatterCage(spawn: (info: CageShatterInfo) => void): void {
    if (!this._cage || this._freed) return;
    this._freed = true;
    this._wearHappy();
    this._fadeTo(0);
    this._cage.shatter(spawn);
  }

  /** Leaps in a big arc to the stage spot beside Granny (`grannyX`; or `landAt` when given), lands (`onLand`) and bobs on the beat. */
  leapToStage(grannyX: number, onLand: (feet: Pt) => void, landAt?: Pt): void {
    if (this._staged) return;
    this._staged = true;
    this._freed = true;
    this._wearHappy();
    this._fadeTo(0);
    this._scene.tweens.killTweensOf(this._box);
    const side = this._x < grannyX ? -1 : 1;
    const feet = landAt ?? { x: grannyX + side * LEADER_STAGE.offsetX, y: this._footY };
    leapBox(this._scene, this._box, feet, LEADER_STAGE.heightGain, () => this._land(feet, onLand));
  }

  get staged(): boolean {
    return this._staged;
  }

  /** Dances harder in the Frenzy. */
  setDancing(on: boolean): void {
    this._dancing = on;
  }

  /** Runs to `feet`, shrinks to `heightPx`, hides (now a figure in the rescued row), then `onArrive`. */
  runTo(feet: Pt, heightPx: number, ms: number, onArrive: () => void): void {
    if (!this._staged) return;
    this._bobbing = false;
    this._scene.tweens.killTweensOf(this._box);
    runBox(this._scene, this._box, feet, heightPx / this._height, ms, () => {
      this._box.setVisible(false);
      onArrive();
    });
  }

  /** Last seconds: a caged leader shakes its cage in panic. */
  panic(times: number, degrees: number): void {
    if (this.caged) this._cage?.rattle(times, degrees);
  }

  /** Draws the leader and its cage at `depth` (the Colour-In Tour's layer; the show keeps its own). */
  setDepth(depth: number): void {
    this._box.setDepth(depth + 0.1);
    this._cage?.setDepth(depth);
  }

  /** Every padlock is off: the cage's doors swing open (it stays up until `shatterCage`). */
  openCage(): void {
    this._cage?.openDoors();
  }

  /** Show lost: the cage clangs, the creature slumps; returns the point over its head. */
  slump(): Pt {
    this._cage?.rattle(1, 9);
    slumpBox(this._scene, this._box);
    return headOf(this._box, this._height);
  }

  /** The final bow. */
  bow(): void {
    if (!this._staged) return;
    this._scene.tweens.killTweensOf(this._box);
    bowBox(this._scene, this._box, this._stand.y);
  }

  /** The place dried out: a leader that was never freed goes back to the sketch. */
  dryOut(): void {
    if (this._restoredBefore || this._freed) return;
    this._fadeTo(1);
  }

  /** One frame: the bob on the beat (free; bigger while dancing), or the cage's shake on it once every padlock has gone. */
  update(beatPhase: number): void {
    if (this.caged) {
      this._cage?.beatShake(beatPhase);
      return;
    }
    if (!this._bobbing || this._scene.tweens.isTweening(this._box)) return;
    const gain = this._dancing ? LEADER_STAGE.danceGain : 1;
    this._box.setY(this._stand.y - bobLift(beatPhase) * gain);
    this._box.setAngle(
      this._dancing ? Math.sin(beatPhase * Math.PI * 2) * LEADER_STAGE.danceSwayDeg : 0,
    );
  }

  destroy(): void {
    this._scene.tweens.killTweensOf(this._box);
    this._scene.tweens.killTweensOf(this._fade);
    this._cage?.destroy();
    this._box.destroy();
    if (this._scene.textures.exists(this._sketchKey)) this._scene.textures.remove(this._sketchKey);
  }

  /** The landing: a bounce and a ring, then it stands on the stage spot. */
  private _land(feet: Pt, onLand: (feet: Pt) => void): void {
    this._bobbing = true;
    this._stand = feet;
    landBox(this._scene, this._box, feet);
    onLand(feet);
  }

  /** A hop for joy inside the cage, bigger than a plain one (the Colour-In Tour hops at each musician's return). */
  hop(): void {
    if (this._freed) return;
    joyHop(this._scene, this._box, this._caged.y);
  }

  /** Freed: the sad picture gives way to the happy one (the same one when no sad picture was loaded). */
  private _wearHappy(): void {
    const key = this._def.spriteKey;
    if (!this._scene.textures.exists(key)) return;
    this._colour
      .setTexture(key)
      .setDisplaySize(widthAtHeight(this._scene, key, this._height), this._height);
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
