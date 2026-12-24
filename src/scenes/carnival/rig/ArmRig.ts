/**
 * A two-part rig in play (the strategy's E10; the trebuchets): the machine's body and its arm as
 * separate pictures, the arm following the pull about its pivot instead of whole frames crossing.
 * Turned (the giraffe): as the pull grows the far arm (painted at rest, up and away) turns toward
 * where the near arm lies and the near arm (painted drawn, down toward the viewer) turns in from
 * where the far one lies, crossing over between them. Tilted (the Castle Crasher, whose arm comes
 * straight at the viewer): each arm picture sits in a container turned to its own axis, so the
 * container's scale shrinks or stretches it along that axis; the far arm sinks into the pivot and the
 * near one grows out of it. On release the arm whips back past rest and settles. The body lies
 * exactly where the rig's rest frame does (it is that frame without its arm) and so moves with it.
 * Three images (two in containers when tilted), no drawing each frame. The pictures are fetched when
 * the rig is made; until all three are in, the rig's frames cross as before (`LauncherFrames`).
 * Rules: `armSwingRules.ts`.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import {
  armAxis,
  armPose,
  armSeat,
  crossingSwing,
  swingAt,
  tiltTarget,
  type ArmMotion,
  type ArmParts,
  type ArmPicturePose,
  type Box,
} from './armSwingRules';
import type { RigPic, Seat } from './frameRules';

type Img = Phaser.GameObjects.Image;

/** The canvas point `at` (shares) on screen, for a rig picture laid as `base` (origin at its bottom-centre). */
function onScreen(base: Img, at: Seat): { x: number; y: number } {
  const lx = (at[0] - 0.5) * base.displayWidth;
  const ly = (at[1] - 1) * base.displayHeight;
  const c = Math.cos(base.rotation);
  const s = Math.sin(base.rotation);
  return { x: base.x + lx * c - ly * s, y: base.y + lx * s + ly * c };
}

export class ArmRig {
  /** Body, far arm, near arm: made the first frame all three pictures are in. */
  private _imgs: [Img, Img, Img] | null = null;
  /** Tilted: the far and near arms' containers, each turned to its arm's axis. */
  private _boxes: [Phaser.GameObjects.Container, Phaser.GameObjects.Container] | null = null;
  private _s = 0;
  /** A tilted arm during a pull: which side of the crossing it is on, and when and from where it last crossed. */
  private _near = false;
  private _crossAt = -1e9;
  private _crossFrom = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _arm: ArmParts,
    private readonly _pics: readonly [RigPic, RigPic, RigPic],
    private readonly _depth: number,
  ) {
    const missing = _pics.filter((p) => !_scene.textures.exists(p.key));
    for (const p of missing) _scene.load.image(p.key, p.path);
    if (missing.length > 0 && !_scene.load.isLoading()) _scene.load.start();
  }

  /** True once the body and both arm pictures are in. */
  get ready(): boolean {
    return this._pics.every((p) => this._scene.textures.exists(p.key));
  }

  /** The arm's grow against its rest length now (the near arm is painted larger: it is nearer). */
  get grow(): number {
    return armPose(this._arm, Math.max(0, this._s)).far.scale;
  }

  /** The three images, made once; a tilted arm's two inside their containers. */
  private _make(): [Img, Img, Img] {
    const imgs = [0, 1, 2].map((i) =>
      this._scene.add.image(0, 0, this._pics[i]?.key ?? '').setDepth(this._depth + i),
    ) as [Img, Img, Img];
    if (this._arm.mode === 'tilt')
      this._boxes = [1, 2].map((i) =>
        this._scene.add.container(0, 0, [imgs[i] as Img]).setDepth(this._depth + i),
      ) as [Phaser.GameObjects.Container, Phaser.GameObjects.Container];
    return imgs;
  }

  /** One frame: lays the body over the rig's rest frame `base` and the arm at the swing `m` asks, at `alpha`. */
  sync(base: Img, m: ArmMotion, alpha: number): void {
    if (!this.ready) return;
    const imgs = (this._imgs ??= this._make());
    this._s = this._swing(m);
    const [body, far, near] = imgs;
    body
      .setOrigin(base.originX, base.originY)
      .setPosition(base.x, base.y)
      .setRotation(base.rotation)
      .setDisplaySize(base.displayWidth, base.displayHeight)
      .setAlpha(alpha)
      .setVisible(alpha > 0.01);
    const pose = armPose(this._arm, this._s);
    const pivot = onScreen(base, this._arm.pivot);
    const lay = (img: Img, box: Box, p: ArmPicturePose, i: 0 | 1): void => {
      const [x0, y0, x1, y1] = box;
      const a = alpha * p.alpha;
      const holder = this._boxes?.[i];
      holder?.setVisible(a > 0.01);
      img.setVisible(holder ? true : a > 0.01);
      if (a <= 0.01) return;
      const k = holder ? 1 : p.scale;
      img
        .setOrigin((this._arm.pivot[0] - x0) / (x1 - x0), (this._arm.pivot[1] - y0) / (y1 - y0))
        .setDisplaySize((x1 - x0) * base.displayWidth * k, (y1 - y0) * base.displayHeight * k);
      if (!holder) {
        img
          .setPosition(pivot.x, pivot.y)
          .setRotation(base.rotation + p.turn)
          .setAlpha(a);
        return;
      }
      // Tilted: the picture is turned back by its axis inside a container turned forward by it, so
      // the container's x scale runs along the arm.
      const axis = armAxis(this._arm, i);
      img.setPosition(0, 0).setRotation(-axis);
      holder
        .setPosition(pivot.x, pivot.y)
        .setRotation(base.rotation + axis + p.turn)
        .setScale(p.len ?? 1, p.wide ?? 1)
        .setAlpha(a);
    };
    lay(far, this._arm.armFar, pose.far, 0);
    lay(near, this._arm.armNear, pose.near, 1);
  }

  /** The swing this frame: a tilted arm under a pull crosses over quickly instead of resting end-on. */
  private _swing(m: ArmMotion): number {
    if (this._arm.mode !== 'tilt' || m.pull <= 0) {
      this._near = false;
      return swingAt(this._arm, m, !LOW_POWER);
    }
    const now = this._scene.time.now;
    const t = tiltTarget(m.pull, this._near);
    if (t.near !== this._near)
      [this._near, this._crossAt, this._crossFrom] = [t.near, now, this._s];
    return crossingSwing(this._crossFrom, t.s, now - this._crossAt);
  }

  /** Where the shot sits now, as shares of the rig picture: in the cup as the arm carries it. */
  seat(): Seat {
    return armSeat(this._arm, this._s);
  }

  /** Hides the body and the arm (the rig's frames are on show instead). */
  hide(): void {
    for (const img of this._imgs ?? []) img.setVisible(false);
    for (const c of this._boxes ?? []) c.setVisible(false);
  }

  /** Takes the body and the arm away with the rig. */
  destroy(): void {
    for (const c of this._boxes ?? []) c.destroy();
    for (const img of this._imgs ?? []) img.destroy();
  }
}
