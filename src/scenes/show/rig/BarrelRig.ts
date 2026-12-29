/**
 * The barrel view (owner, 2026-12-14: "looking down the barrel... over the shoulder"): a large picture
 * of Granny's two hands on the blaster from behind, standing at the bottom centre with the barrel
 * pointing up the wall. It turns toward the aim, kicks back on every blast, and its muzzle is where
 * the water leaves. Used in place of Granny and the side-on blaster where the place asks for it.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import {
  RIG_KICK_SETTLE,
  RIG_MIN_FORESHORTEN,
  RIG_MUZZLE_Y,
  keepIn,
  muzzlePoint,
  rigSlide,
  rigTuning,
  rigTurn,
  type RigKind,
} from './rigRules';
import { rigArtFor, type RigArt } from './rigArt';
import type { Pt } from '../../carnival/rig/bandArt';
import { FRAMES, approach, drawnWanted, releasedBlend } from '../../carnival/rig/frameRules';
import { LauncherFrames } from '../../carnival/rig/LauncherFrames';
import { launcherPose, WIDE_POSE_SHARE } from '../../carnival/rig/launcherRules';
import { rigBand, rigForks, type RigForks, type RigNow } from '../../carnival/rig/rigForks';
import { rigSpecFor, type RigSpec } from '../../carnival/rig/rigSpec';
import { tension } from '../../carnival/rig/slingFeelRules';
import { RigKnockState, handsPoint } from '../../carnival/jeopardy/RigKnockState';

// The engines' release effects register themselves with engineRelease.ts when the rig is loaded.
import '../../carnival/rig/EngineFx';

export { RIG_ART, rigArtFor } from './rigArt';
/** The one scene that shows painted launchers (the Carnival's key). */
const CARNIVAL_KEY = 'CarnivalScene';
const DEPTH = 40;
const RIG_FADED_ALPHA = 0.85;
const FADE_MARGIN_PX = 20;
const RIG_FORESHORTEN_REACH = 1.15;

export class BarrelRig {
  private readonly _image: Phaser.GameObjects.Image;
  private readonly _art: RigArt;
  /** A launcher painted as three frames with no band: its other two frames and its slack band (else null). */
  private readonly _frames: LauncherFrames | null;
  /** How far the drawn frame is in (0 to 1), when the last shot left, and the last frame's time. */
  private _drawn = 0;
  private _shotAt = -1e9;
  private _was = 0;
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
  /** Its engine's hop on release (px up) and tremble as it charges (radians). */
  private _hop = 0;
  private _tremble = 0;
  /** A hit on the hands and a knocked-out Granny's slump. */
  private readonly _hands = new RigKnockState();
  private readonly _now: () => number;
  private readonly _forks: RigSpec['forks'];
  /** What the launcher in hand asks of the rig: its pictures, its height, how the pull moves it. */
  private readonly _spec: RigSpec;

  constructor(scene: Phaser.Scene, kind: RigKind, gunId: string = kind) {
    this._now = () => scene.time.now;
    this._spec = rigSpecFor(gunId, kind, scene.scene.key === CARNIVAL_KEY);
    this._forks = this._spec.forks;
    this._art = this._spec.art;
    this._image = scene.add.image(0, 0, this._art.key).setOrigin(0.5, 1).setDepth(DEPTH);
    const states = this._spec.states;
    this._frames = states ? new LauncherFrames(scene, states, DEPTH) : null;
    this._place();
  }

  /** True when the pictures are loaded, so the rig can be used. */
  static ready(scene: Phaser.Scene, kind: RigKind, gunId: string = kind): boolean {
    return scene.textures.exists(rigArtFor(gunId, kind, scene.scene.key === CARNIVAL_KEY).key);
  }

  destroy(): void {
    this._image.destroy();
    this._frames?.destroy();
  }

  /** The rig's bottom-centre: just off the bottom edge so the sleeves run out of the screen. */
  private get _pivot(): { x: number; y: number } {
    return { x: view.centreX + this._slide, y: view.bottom - this._stand().lift };
  }

  /** How tall the launcher stands and how far up its pivot is, for the view as it is now. */
  private _stand(): { height: number; lift: number } {
    return this._spec.stand(view.portrait, view.height, rigTuning.boost);
  }

  private _fullHeight(): number {
    return this._stand().height;
  }

  /** The nearest the water may land to the rig: a barrel pointing at something closer is drawn shorter, down to this share of its height, and never aims back along itself. */
  floor(): { x: number; y: number; r: number } {
    const p = this._pivot;
    return { x: p.x, y: p.y, r: this._fullHeight() * RIG_MIN_FORESHORTEN * RIG_FORESHORTEN_REACH };
  }

  private _place(): void {
    const pose = launcherPose(this._shown, this._share, this._spec.pose);
    // A picture with room above its launcher is drawn that much taller, so the launcher itself keeps its size.
    const full = (this._fullHeight() * this._foreshorten) / (1 - (this._art.top ?? 0));
    const height = full * pose.squash * (1 + this._stretch) * (1 - this._hands.squash);
    const width = (this._image.width / this._image.height) * full * pose.widen;
    this._image.setDisplaySize(width / (1 + this._stretch * 0.5), height);
    const p = this._pivot;
    this._image.setPosition(p.x, p.y);
  }

  /** One frame: turn toward the aim and let the kick settle. */
  update(aimX: number, aimY: number): void {
    const m = this._spec.motion;
    this._slide = rigSlide(aimX - view.centreX) * m.slide;
    this._pose();
    const down = this._hands.step(this._now(), this._fullHeight());
    const q = this._pivot;
    const dist = Math.hypot(aimX - q.x, q.y - aimY);
    this._foreshorten = Math.max(
      m.foreshorten,
      Math.min(1, dist / (this._fullHeight() * RIG_FORESHORTEN_REACH)),
    );
    this._place();
    this._turn = rigTurn(aimX - q.x, q.y - aimY, m.turn, m.maxTurn);
    // A hard aim to the side would lay it off the screen: it is moved in until its arms show.
    this._slide += keepIn(this.muzzle().x, view.left, view.right, this._image.displayWidth);
    this._place();
    const p = this._pivot;
    this._kick *= RIG_KICK_SETTLE;
    const back = this._back;
    // Near a full pull the frame shivers with the strain.
    const shiver = Math.sin(this._now() * 0.085) * 0.014 * tension(this._shown);
    this._image.setRotation(this._turn + shiver + this._hands.tilt + this._tremble);
    // The kick pushes the picture back along its own barrel (down the screen as it turns); a hit shoves it straight down.
    this._image.setPosition(
      p.x - Math.sin(this._turn) * (this._kick + back),
      p.y + Math.cos(this._turn) * (this._kick + back) + down - this._hop,
    );
    this._fade(aimX, aimY);
    this._showFrames();
  }

  /** A launcher painted in frames: the drawn and released frames cross over the rest frame, and its band hangs slack. */
  private _showFrames(): void {
    const fr = this._frames;
    if (!fr) return;
    const alpha = this._alpha * this._blink;
    const since = this._now() - this._shotAt;
    // A two-part rig's arm follows the pull as drawn, then whips back from the pull this shot let go of.
    const arm = {
      pull: this._shown,
      since,
      letGo: this._snapAt === this._shotAt ? this._let.f : 0,
    };
    fr.sync(this._image, this._drawn, releasedBlend(since), alpha, arm);
    const b = rigBand(this._rigNow());
    if (b) fr.restBand([b.l, b.r], b.rest, b.angle, alpha);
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

  /** The sling is held drawn. */
  get pulled(): boolean {
    return this._pull > 0;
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
    // A big machine lunges less on release (its pose's `kick`): only a jolt for a giant. Its engine
    // (under the `eng` arm) moves it its own way, and shows its charge (`spec.release`, `spec.charge`).
    const k = this._spec.release(
      this._now() - this._snapAt,
      this._let.f * this._spec.pose.kick,
      launcherPose(this._let.f, this._share, this._spec.pose).backPx,
    );
    if (k) this._shown = 0;
    const c = this._spec.charge(this._shown, this._now());
    const back = launcherPose(this._shown, this._share, this._spec.pose).backPx + c.back;
    [this._back, this._stretch, this._hop] = k
      ? [k.backPx, k.stretch, k.hopPx ?? 0]
      : [back, c.stretch, 0];
    this._tremble = c.rot;
    // The drawn frame flexes in as the pull passes its mark and is gone the moment the band is let go.
    const now = this._now();
    const want = drawnWanted(this._shown, this._drawn) ? 1 : 0;
    this._drawn = k ? 0 : approach(this._drawn, want, now - this._was, FRAMES.drawnFadeMs);
    this._was = now;
  }

  /** How long the shot just let go of waits in the cup, ms (a two-part rig's arm swinging back to rest; else 0). */
  shotHold(): number {
    return this._frames?.shotHold(this._now() - this._let.at < 60 ? this._let.f : 0) ?? 0;
  }

  /** A blast: the rig kicks back; a sling just let go lunges forward instead and settles. */
  kick(): void {
    const now = this._now();
    this._shotAt = now;
    if (now - this._let.at < 60 && this._let.f > 0) this._snapAt = now;
    else if (now - this._snapAt > 200) this._kick = this._spec.tapKickPx;
  }

  /** Something hit Granny's hands: shoved down, tip toward `side` (-1 left, 1 right), wobble back. */
  knock(strength: number, side = 1): void {
    this._hands.knock(this._now(), strength, side);
  }

  /** A knocked-out Granny's hands sink (true) until she is back (false). */
  setSlump(on: boolean): void {
    this._hands.setSlump(on);
  }

  /** Where Granny's hands are on screen: part of the way up the picture that shows above the bottom edge. */
  hands(): { x: number; y: number } {
    return handsPoint(this._pivot, this._fullHeight());
  }

  /** The rig as it stands this frame, for its band and its shot's seat (`rigForks.ts`). */
  private _rigNow(): RigNow {
    const push = this._kick + this._back;
    const [frames, forks, image, pivot] = [this._frames, this._forks, this._image, this._pivot];
    return {
      frames,
      forks,
      image,
      pivot,
      push,
      muzzle: this.muzzle(),
      heightPx: this._fullHeight(),
    };
  }

  /** Where the band is tied and where the shot sits, on screen (`rigForks`). */
  forks(): RigForks | null {
    return rigForks(this._rigNow());
  }

  /** Where the water leaves: the muzzle at the barrel's far end, or the seat of a launcher's new art (in its cup, riding the pull). */
  muzzle(): Pt {
    const top = this._art.top ?? 0;
    const releasing = this._now() - this._let.at < 60 && this._let.f > 0;
    const at = this._frames?.muzzle(releasing) ?? {
      x: this._art.muzzleX,
      y: top + RIG_MUZZLE_Y * (1 - top),
    };
    return muzzlePoint(
      this._pivot,
      this._image.displayWidth,
      this._image.displayHeight,
      at,
      this._turn,
      this._kick + (this._frames?.bandless ? this._back : 0),
    );
  }
}
