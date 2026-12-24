/**
 * The drawn and released frames of a launcher painted in three, and its slack band. The rest frame is the
 * rig's own picture; these lie exactly over it (one canvas, the hands never move) and the rig crosses
 * between them. They are fetched when the rig is made and simply not shown until they are in. A launcher
 * of the new art with no band (a spring, a catapult) has no slack band: its shot rides in its cup, whose
 * place between the frames `muzzle` gives. A two-part rig (a trebuchet) shows its body and its swinging
 * arm instead of the frames once those pictures are in (`ArmRig`). A giant's tiny Granny stands on it here too.
 */

import type Phaser from 'phaser';

import { CUP_FILL } from '../launchers/art/newArtLook.data';
import { ArmRig } from './ArmRig';
import { LOW_POWER } from '../../../config';
import { armRestMs, type ArmMotion } from './armSwingRules';
import type { Pt } from './bandArt';
import {
  blendTies,
  frameAlphas,
  launcherFrame,
  type FrameId,
  type LauncherStates,
  type Seat,
  type Ties,
} from './frameRules';
import { RestBand } from './RestBand';
import { TinyGranny } from './TinyGranny';

export type { LauncherStates } from './frameRules';

/** The frames above the rest frame, in the order they stack. */
const UPPER: readonly FrameId[] = ['b', 'c'];

export class LauncherFrames {
  private readonly _upper: (Phaser.GameObjects.Image | null)[] = [null, null];
  private readonly _rest: RestBand;
  private readonly _pic: (frame: FrameId) => { key: string; path: string };
  /** A giant's tiny Granny, made the first frame its states name her. */
  private _granny: TinyGranny | null = null;
  private _drawn = 0;
  private _released = 0;
  /** A two-part rig's body and arm, and whether it is on show this frame (its pictures are in). */
  private readonly _arm: ArmRig | null;
  private _armLive = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _states: LauncherStates,
    private readonly _depth: number,
  ) {
    this._rest = new RestBand(_scene);
    this._pic = _states.pic ?? ((f) => launcherFrame(_states.gunId, f));
    const want = (_states.upper ?? UPPER).map((f) => this._pic(f));
    const missing = want.filter((f) => !_scene.textures.exists(f.key));
    for (const f of missing) _scene.load.image(f.key, f.path);
    if (missing.length > 0 && !_scene.load.isLoading()) _scene.load.start();
    const parts = _states.parts;
    this._arm = parts ? new ArmRig(_scene, parts.arm, parts.pics, _depth) : null;
  }

  /** The upper frame `i` (0 drawn, 1 released), made the first time its picture is in. */
  private _frame(i: 0 | 1): Phaser.GameObjects.Image | null {
    const f = UPPER[i] as FrameId;
    if (!(this._states.upper ?? UPPER).includes(f)) return null;
    const key = this._pic(f).key;
    if (!this._upper[i] && this._scene.textures.exists(key))
      this._upper[i] = this._scene.add.image(0, 0, key).setDepth(this._depth + 1 + i);
    return this._upper[i] ?? null;
  }

  /**
   * One frame: lays the upper frames over the rest frame `base` and shares `alpha` between the three
   * for blends `drawn` and `released` (0 to 1; a frame not yet fetched counts as 0). A two-part rig
   * whose pictures are in shows its body and arm at the swing `arm` asks instead.
   */
  sync(
    base: Phaser.GameObjects.Image,
    drawn: number,
    released: number,
    alpha: number,
    arm?: ArmMotion,
  ): void {
    const b = this._frame(0);
    const c = this._frame(1);
    this._drawn = b ? drawn : 0;
    this._released = c ? released : 0;
    this._armLive = !!(this._arm?.ready && arm);
    if (this._armLive && arm) {
      base.setAlpha(0);
      b?.setVisible(false);
      c?.setVisible(false);
      this._arm?.sync(base, arm, alpha);
      return this._standGranny(base, alpha);
    }
    this._arm?.hide();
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
    this._standGranny(base, alpha);
  }

  private _standGranny(base: Phaser.GameObjects.Image, alpha: number): void {
    const g = this._states.granny;
    if (g) this._granny ??= new TinyGranny(this._scene, g.at, g.share, this._depth + 3);
    this._granny?.sync(base, this._states.top, alpha);
  }

  /**
   * The most a seated shot's longest side may span, px, for the rig laid as `base`: `CUP_FILL` of its
   * cup's width (an arm's cup grows as it nears); undefined when the cup is not measured.
   */
  seatMax(base: Phaser.GameObjects.Image): number | undefined {
    const cup = this._states.cup;
    if (cup === undefined) return undefined;
    const grow = this._armLive ? (this._arm?.grow ?? 1) : 1;
    return cup * base.displayWidth * CUP_FILL * grow;
  }

  /** A launcher with no band to draw (its shot sits in its cup, nozzle or muzzle). */
  get bandless(): boolean {
    return this._states.ties === null;
  }

  /** How long a shot let go of from pull `letGo` waits in the cup (ms): a two-part rig's arm swinging back to rest; 0 otherwise. */
  shotHold(letGo: number): number {
    const parts = this._states.parts;
    return parts && this._arm?.ready ? armRestMs(parts.arm, letGo, !LOW_POWER) : 0;
  }

  /** The gap between the band's ties at rest, as a share of the picture's width (undefined: no band). */
  get restTieGap(): number | undefined {
    const t = this._states.ties?.[0];
    return t ? Math.abs(t[2] - t[0]) : undefined;
  }

  /** A launcher of the new art (its states name its own pictures). */
  get newArt(): boolean {
    return this._states.pic !== undefined;
  }

  /** Where the band is tied now, as shares of the picture: between the frames as they cross (null: no band). */
  ties(): Ties | null {
    const t = this._states.ties;
    return t ? blendTies(t[0], t[1], t[2], this._drawn, this._released) : null;
  }

  /**
   * Where the shot leaves the picture now, as shares of it, for the frame on show; null keeps the rig's
   * own muzzle. `releasing` (a pull let go of this moment): the released frame's seat, the frame the
   * eye sees next (a catapult's cup is back up, a spring's cup has risen), not the drawn one.
   */
  muzzle(releasing = false): { x: number; y: number } | null {
    const at: Seat | undefined = this._armLive
      ? this._arm?.seat()
      : releasing
        ? this._states.muzzle?.(0, 1)
        : this._states.muzzle?.(this._drawn, this._released);
    return at ? { x: at[0], y: at[1] } : null;
  }

  /** The slack band from the ties to its pouch at `rest`, the launcher pointing along `angle`. */
  restBand(ties: readonly [Pt, Pt], rest: Pt, angle: number, alpha: number): void {
    this._rest.draw(ties, rest, angle, alpha);
  }

  /** Takes the upper frames, the slack band, a two-part rig's body and arm and a giant's tiny Granny away with the rig. */
  destroy(): void {
    for (const i of this._upper) i?.destroy();
    this._rest.destroy();
    this._arm?.destroy();
    this._granny?.destroy();
  }
}
