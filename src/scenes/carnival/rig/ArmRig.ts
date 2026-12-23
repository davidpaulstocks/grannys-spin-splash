/**
 * A two-part rig in play (the strategy's E10; the trebuchets): the machine's body and its arm as
 * separate pictures, the arm following the pull about its pivot instead of whole frames crossing.
 * As the pull grows the far arm (painted at rest, up and away) turns toward where the near arm lies
 * and the near arm (painted drawn, down toward the viewer) turns in from where the far one lies,
 * crossing over between them; on release the arm whips back past rest and settles. The body lies
 * exactly where the rig's rest frame does (it is that frame without its arm) and so moves with it.
 * Three images, no drawing each frame. The pictures are fetched when the rig is made; until all
 * three are in, the rig's frames cross as before (`LauncherFrames`). Rules: `armSwingRules.ts`.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { armPose, armSeat, swingAt, type ArmMotion, type ArmParts } from './armSwingRules';
import type { RigPic, Seat } from './frameRules';

/** The canvas point `at` (shares) on screen, for a rig picture laid as `base` (origin at its bottom-centre). */
function onScreen(base: Phaser.GameObjects.Image, at: Seat): { x: number; y: number } {
  const lx = (at[0] - 0.5) * base.displayWidth;
  const ly = (at[1] - 1) * base.displayHeight;
  const c = Math.cos(base.rotation);
  const s = Math.sin(base.rotation);
  return { x: base.x + lx * c - ly * s, y: base.y + lx * s + ly * c };
}

export class ArmRig {
  /** Body, far arm, near arm: made the first frame all three pictures are in. */
  private _imgs:
    | [Phaser.GameObjects.Image, Phaser.GameObjects.Image, Phaser.GameObjects.Image]
    | null = null;
  private _s = 0;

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

  /** One frame: lays the body over the rig's rest frame `base` and the arm at the swing `m` asks, at `alpha`. */
  sync(base: Phaser.GameObjects.Image, m: ArmMotion, alpha: number): void {
    if (!this.ready) return;
    const imgs = (this._imgs ??= [0, 1, 2].map((i) =>
      this._scene.add.image(0, 0, this._pics[i]?.key ?? '').setDepth(this._depth + i),
    ) as [Phaser.GameObjects.Image, Phaser.GameObjects.Image, Phaser.GameObjects.Image]);
    this._s = swingAt(this._arm, m, !LOW_POWER);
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
    const lay = (
      img: Phaser.GameObjects.Image,
      box: ArmParts['armFar'],
      p: typeof pose.far,
    ): void => {
      const [x0, y0, x1, y1] = box;
      const a = alpha * p.alpha;
      img.setVisible(a > 0.01);
      if (a <= 0.01) return;
      img
        .setOrigin((this._arm.pivot[0] - x0) / (x1 - x0), (this._arm.pivot[1] - y0) / (y1 - y0))
        .setDisplaySize(
          (x1 - x0) * base.displayWidth * p.scale,
          (y1 - y0) * base.displayHeight * p.scale,
        )
        .setPosition(pivot.x, pivot.y)
        .setRotation(base.rotation + p.turn)
        .setAlpha(a);
    };
    lay(far, this._arm.armFar, pose.far);
    lay(near, this._arm.armNear, pose.near);
  }

  /** Where the shot sits now, as shares of the rig picture: in the cup as the arm carries it. */
  seat(): Seat {
    return armSeat(this._arm, this._s);
  }

  /** Hides the body and the arm (the rig's frames are on show instead). */
  hide(): void {
    for (const img of this._imgs ?? []) img.setVisible(false);
  }

  /** Takes the body and the arm away with the rig. */
  destroy(): void {
    for (const img of this._imgs ?? []) img.destroy();
  }
}
