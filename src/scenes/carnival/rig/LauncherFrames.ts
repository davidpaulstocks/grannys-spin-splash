/**
 * The drawn and released frames of a launcher painted in three, and its slack band. The rest frame is the
 * rig's own picture; these lie exactly over it (one canvas, the hands never move) and the rig crosses
 * between them. They are fetched when the rig is made and simply not shown until they are in.
 */

import type Phaser from 'phaser';

import type { Pt } from './bandArt';
import { blendTies, frameAlphas, launcherFrame, type Ties } from './frameRules';
import { RestBand } from './RestBand';

/** A launcher painted as three frames: where each frame's band is tied, and the room above the rest frame. */
export interface LauncherStates {
  readonly gunId: string;
  /** Room above the rest frame's own top, as a share of the picture's height. */
  readonly top: number;
  readonly ties: readonly [Ties, Ties, Ties];
}

export class LauncherFrames {
  private readonly _upper: (Phaser.GameObjects.Image | null)[] = [null, null];
  private readonly _rest: RestBand;
  private _drawn = 0;
  private _released = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _states: LauncherStates,
    private readonly _depth: number,
  ) {
    this._rest = new RestBand(_scene);
    const want = (['b', 'c'] as const).map((f) => launcherFrame(_states.gunId, f));
    const missing = want.filter((f) => !_scene.textures.exists(f.key));
    for (const f of missing) _scene.load.image(f.key, f.path);
    if (missing.length > 0 && !_scene.load.isLoading()) _scene.load.start();
  }

  /** The upper frame `i` (0 drawn, 1 released), made the first time its picture is in. */
  private _frame(i: 0 | 1): Phaser.GameObjects.Image | null {
    const key = launcherFrame(this._states.gunId, i === 0 ? 'b' : 'c').key;
    if (!this._upper[i] && this._scene.textures.exists(key))
      this._upper[i] = this._scene.add.image(0, 0, key).setDepth(this._depth + 1 + i);
    return this._upper[i] ?? null;
  }

  /**
   * One frame: lays the upper frames over the rest frame `base` and shares `alpha` between the three
   * for blends `drawn` and `released` (0 to 1; a frame not yet fetched counts as 0).
   */
  sync(base: Phaser.GameObjects.Image, drawn: number, released: number, alpha: number): void {
    const b = this._frame(0);
    const c = this._frame(1);
    this._drawn = b ? drawn : 0;
    this._released = c ? released : 0;
    const k = frameAlphas(this._drawn, this._released);
    base.setAlpha(alpha * k[0]);
    [b, c].forEach((img, i) => {
      const a = k[i + 1] ?? 0;
      img?.setVisible(a > 0.01);
      if (!img || a <= 0.01) return;
      img
        .setOrigin(base.originX, base.originY)
        .setPosition(base.x, base.y)
        .setRotation(base.rotation)
        .setDisplaySize(base.displayWidth, base.displayHeight)
        .setAlpha(alpha * a);
    });
  }

  /** Where the band is tied now, as shares of the picture: between the frames as they cross. */
  ties(): Ties {
    const t = this._states.ties;
    return blendTies(t[0], t[1], t[2], this._drawn, this._released);
  }

  /** The slack band from the ties to its pouch at `rest`, the launcher pointing along `angle`. */
  restBand(ties: readonly [Pt, Pt], rest: Pt, angle: number, alpha: number): void {
    this._rest.draw(ties, rest, angle, alpha);
  }

  destroy(): void {
    for (const i of this._upper) i?.destroy();
    this._rest.destroy();
  }
}
