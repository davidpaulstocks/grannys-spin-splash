/**
 * The barrel view (owner, 2026-12-14: "looking down the barrel... over the shoulder"): a large picture
 * of Granny's two hands on the blaster from behind, standing at the bottom centre with the barrel
 * pointing up the wall. It turns toward the aim, kicks back on every blast, and its muzzle is where
 * the water leaves. Used in place of Granny and the side-on blaster where the place asks for it.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import {
  RIG_HEIGHT_SHARE,
  RIG_HEIGHT_SHARE_UPRIGHT,
  RIG_KICK_PX,
  RIG_KICK_SETTLE,
  rigLift,
  RIG_MUZZLE_Y,
  muzzlePoint,
  rigSlide,
  rigTuning,
  rigTurn,
  type RigKind,
} from './rigRules';

import { LAUNCHER_ART } from '../../carnival/rig/launcherArt.data';
import { launcherArt, launcherPose } from '../../carnival/rig/launcherRules';

import { RIG_MUZZLE_X } from './rigMuzzles.data';

/** The picture for a blaster: its own if painted, else the generic one for its rarity. */
export function rigArtFor(
  gunId: string,
  kind: RigKind,
  launcher = false,
): { key: string; path: string; muzzleX: number } {
  const painted = launcher ? launcherArt(gunId, LAUNCHER_ART) : null;
  if (painted) return painted;
  const own = RIG_MUZZLE_X[gunId];
  if (own !== undefined && gunId !== kind) {
    return { key: `rig_${gunId}`, path: `sprites/rig/${gunId}.webp`, muzzleX: own };
  }
  return RIG_ART[kind];
}

export const RIG_ART: Readonly<Record<RigKind, { key: string; path: string; muzzleX: number }>> = {
  pistol: { key: 'rig_pistol', path: 'sprites/rig/pistol.webp', muzzleX: 0.514 },
  soaker: { key: 'rig_soaker', path: 'sprites/rig/soaker.webp', muzzleX: 0.509 },
  cannon: { key: 'rig_cannon', path: 'sprites/rig/cannon.webp', muzzleX: 0.523 },
};
/** The one scene that shows painted launchers (the Carnival's key). */
const CARNIVAL_KEY = 'CarnivalScene';
/** The muzzle is at the very top of each picture. */
const MUZZLE_Y = RIG_MUZZLE_Y;
const DEPTH = 40;
/** How see-through the rig goes over an instrument. */
const RIG_FADED_ALPHA = 0.55;
/** The aim counts as over the rig this near its sides, px. */
const FADE_MARGIN_PX = 20;
/** A barrel aimed at something near is drawn shorter (perspective), to this share of its height at the least. */
const RIG_MIN_FORESHORTEN = 0.55;
/** Full length when the aim is this many rig-heights away. */
const RIG_FORESHORTEN_REACH = 1.15;

export class BarrelRig {
  private readonly _image: Phaser.GameObjects.Image;
  private readonly _art: { key: string; path: string; muzzleX: number };
  private _turn = 0;
  private _slide = 0;
  private _kick = 0;
  private _alpha = 1;
  private _blink = 1;
  private _foreshorten = 1;
  private _pull = 0;

  constructor(scene: Phaser.Scene, kind: RigKind, gunId: string = kind) {
    this._art = rigArtFor(gunId, kind, scene.scene.key === CARNIVAL_KEY);
    this._image = scene.add.image(0, 0, this._art.key).setOrigin(0.5, 1).setDepth(DEPTH);
    this._place();
  }

  /** True when the pictures are loaded, so the rig can be used. */
  static ready(scene: Phaser.Scene, kind: RigKind, gunId: string = kind): boolean {
    return scene.textures.exists(rigArtFor(gunId, kind, scene.scene.key === CARNIVAL_KEY).key);
  }

  destroy(): void {
    this._image.destroy();
  }

  /** The rig's bottom-centre: just off the bottom edge so the sleeves run out of the screen. */
  private get _pivot(): { x: number; y: number } {
    return { x: view.centreX + this._slide, y: view.bottom - rigLift(view.portrait) };
  }

  private _fullHeight(): number {
    return (
      view.height * (view.portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE) * rigTuning.boost
    );
  }

  /** The nearest the water may land to the rig: a barrel pointing at something closer is drawn shorter, down to this share of its height, and never aims back along itself. */
  floor(): { x: number; y: number; r: number } {
    const p = this._pivot;
    return { x: p.x, y: p.y, r: this._fullHeight() * RIG_MIN_FORESHORTEN * RIG_FORESHORTEN_REACH };
  }

  private _place(): void {
    const height = this._fullHeight() * this._foreshorten * launcherPose(this._pull).squash;
    this._image.setDisplaySize((this._image.width / this._image.height) * height, height);
    const p = this._pivot;
    this._image.setPosition(p.x, p.y);
  }

  /** One frame: turn toward the aim and let the kick settle. */
  update(aimX: number, aimY: number): void {
    this._slide = rigSlide(aimX - view.centreX);
    const q = this._pivot;
    const dist = Math.hypot(aimX - q.x, q.y - aimY);
    this._foreshorten = Math.max(
      RIG_MIN_FORESHORTEN,
      Math.min(1, dist / (this._fullHeight() * RIG_FORESHORTEN_REACH)),
    );
    this._place();
    const p = this._pivot;
    this._turn = rigTurn(aimX - p.x, p.y - aimY);
    this._kick *= RIG_KICK_SETTLE;
    const back = launcherPose(this._pull).backPx;
    this._image.setRotation(this._turn);
    // The kick pushes the picture back along its own barrel (down the screen as it turns).
    this._image.setPosition(
      p.x - Math.sin(this._turn) * (this._kick + back),
      p.y + Math.cos(this._turn) * (this._kick + back),
    );
    this._fade(aimX, aimY);
  }

  /** Fades a little while the aim is over the picture itself, so the instrument under it can be seen. */
  private _fade(aimX: number, aimY: number): void {
    const b = this._image.getBounds();
    const over =
      aimX > b.left - FADE_MARGIN_PX &&
      aimX < b.right + FADE_MARGIN_PX &&
      aimY > b.top &&
      aimY < b.bottom;
    this._alpha += ((over ? RIG_FADED_ALPHA : 1) - this._alpha) * 0.25;
    this._image.setAlpha(this._alpha * this._blink);
  }

  /** Fades the whole rig to `k` of its alpha (a blink while Granny is in mercy); 1 puts it back. */
  setBlink(k: number): void {
    this._blink = k;
  }

  /** The sling is drawn back this far (0 to 1): the picture sinks toward the hands. */
  setPull(fraction: number): void {
    this._pull = fraction;
  }

  /** A blast: the rig kicks back. */
  kick(): void {
    this._kick = RIG_KICK_PX;
  }

  /** Where the water leaves: the muzzle at the barrel's far end. */
  muzzle(): { x: number; y: number } {
    const p = this._pivot;
    return muzzlePoint(
      p,
      this._image.displayWidth,
      this._image.displayHeight,
      { x: this._art.muzzleX, y: MUZZLE_Y },
      this._turn,
      this._kick,
    );
  }
}
