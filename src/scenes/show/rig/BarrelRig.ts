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
import { LAUNCHER_FORKS } from '../../carnival/rig/launcherForks.data';
import {
  launcherArt,
  launcherForks,
  launcherPose,
  WIDE_POSE_SHARE,
} from '../../carnival/rig/launcherRules';
import { releaseKick, tension } from '../../carnival/rig/slingFeelRules';
import { KNOCK } from '../../carnival/jeopardy/damageFeel.data';
import { rigKnock, type KnockPose } from '../../carnival/jeopardy/damageFeelRules';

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
  /** The sling's pull as asked, as drawn (eased), and the last one let go of (with when). */
  private _pull = 0;
  private _shown = 0;
  private _let = { f: 0, at: -1e9 };
  private _snapAt = -1e9;
  /** Extra px back along the barrel and extra height this frame (the pull's pose and the release's lunge). */
  private _back = 0;
  private _stretch = 0;
  /** A hit on the hands (when, how hard, which way they tip), the pose it gives this frame, and how far a knocked-out Granny's hands have sunk. */
  private _knock = { at: -1e9, k: 0, side: 1 };
  private _hit: KnockPose | null = null;
  private _slump = 0;
  private _slumpTo = 0;
  private readonly _now: () => number;
  private readonly _forks: ReturnType<typeof launcherForks>;

  constructor(scene: Phaser.Scene, kind: RigKind, gunId: string = kind) {
    const carnival = scene.scene.key === CARNIVAL_KEY;
    this._now = () => scene.time.now;
    this._forks = carnival ? launcherForks(gunId, LAUNCHER_FORKS) : null;
    this._art = rigArtFor(gunId, kind, carnival);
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
    const pose = launcherPose(this._shown, this._share);
    const full = this._fullHeight() * this._foreshorten;
    const height = full * pose.squash * (1 + this._stretch) * (1 - (this._hit?.squash ?? 0));
    const width = (this._image.width / this._image.height) * full * pose.widen;
    this._image.setDisplaySize(width / (1 + this._stretch * 0.5), height);
    const p = this._pivot;
    this._image.setPosition(p.x, p.y);
  }

  /** One frame: turn toward the aim and let the kick settle. */
  update(aimX: number, aimY: number): void {
    this._slide = rigSlide(aimX - view.centreX);
    this._pose();
    this._hit = rigKnock(this._now() - this._knock.at, this._knock.k);
    this._slump += (this._slumpTo - this._slump) * KNOCK.slumpEase;
    const down = (this._hit?.downPx ?? 0) + this._slump * this._fullHeight() * KNOCK.slump;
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
    const back = this._back;
    // Near a full pull the frame shivers with the strain.
    const shiver = Math.sin(this._now() * 0.085) * 0.014 * tension(this._shown);
    this._image.setRotation(this._turn + shiver + (this._hit?.tiltRad ?? 0) * this._knock.side);
    // The kick pushes the picture back along its own barrel (down the screen as it turns); a hit shoves it straight down.
    this._image.setPosition(
      p.x - Math.sin(this._turn) * (this._kick + back),
      p.y + Math.cos(this._turn) * (this._kick + back) + down,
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
    if (fraction <= 0 && this._pull > 0) this._let = { f: this._pull, at: this._now() };
    this._pull = fraction;
  }

  private get _share(): number {
    return view.portrait ? 1 : WIDE_POSE_SHARE;
  }

  /** The pull as drawn (it eases to the pull asked) and, after a release, the lunge forward and its settling. */
  private _pose(): void {
    this._shown += (this._pull - this._shown) * (this._pull > this._shown ? 0.5 : 0.3);
    const k = releaseKick(
      this._now() - this._snapAt,
      this._let.f,
      launcherPose(this._let.f, this._share).backPx,
    );
    if (k) this._shown = 0;
    this._back = k ? k.backPx : launcherPose(this._shown, this._share).backPx;
    this._stretch = k ? k.stretch : 0;
  }

  /** A blast: the rig kicks back; a sling just let go lunges forward instead and settles. */
  kick(): void {
    const now = this._now();
    if (now - this._let.at < 60 && this._let.f > 0) this._snapAt = now;
    else if (now - this._snapAt > 200) this._kick = RIG_KICK_PX;
  }

  /** Something hit Granny's hands: they are shoved down, tip toward `side` (-1 left, 1 right) and wobble back. */
  knock(strength: number, side = 1): void {
    this._knock = { at: this._now(), k: strength, side: side < 0 ? -1 : 1 };
  }

  /** A knocked-out Granny's hands sink (true) until she is back (false). */
  setSlump(on: boolean): void {
    this._slumpTo = on ? 1 : 0;
  }

  /** Where Granny's hands are on screen: part of the way up the picture that shows above the bottom edge. */
  hands(): { x: number; y: number } {
    const p = this._pivot;
    const top = p.y - this._fullHeight();
    return { x: p.x, y: view.bottom - (view.bottom - top) * KNOCK.handsShare };
  }

  /** Where the band is tied (the fork or bow tips), on screen; null when the picture has none marked. */
  forks(): { l: { x: number; y: number }; r: { x: number; y: number } } | null {
    const f = this._forks;
    if (!f) return null;
    const at = (q: { x: number; y: number }): { x: number; y: number } =>
      muzzlePoint(
        this._pivot,
        this._image.displayWidth,
        this._image.displayHeight,
        q,
        this._image.rotation,
        this._kick + this._back,
      );
    return { l: at(f.l), r: at(f.r) };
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
