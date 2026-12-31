/**
 * The cage exploding, where nobody can miss it: on the killing blow it leaves its corner and flies, growing,
 * to the middle of the stage with the friend inside, shakes while its bars glow gold and then white, and
 * bursts into pieces thrown at the player. The pieces are crops of the cage's own two pictures: no new art and
 * nothing traced per frame. Its light and splinters are `BlastLight`, the friend `FriendLane`.
 */

import type Phaser from 'phaser';

import { lifeFreed } from '../../../../r3d/look/life/lifeBus';
import { waterSound } from '../../../../audio/WaterSound';
import type { ArcStage } from '../../ArcStage';
import { CAGE_ASPECT } from '../../arc.data';
import { CAGE_BACK, CAGE_FRONT } from '../../win/winKeys';
import type { RewardMode } from '../rewardRules';
import { rewardSeam } from '../rewardSeam';
import { BlastLight } from './BlastLight';
import { BLAST, cagePose, piecePose, sinceBlast, type CageSpot } from './blastRules';
import { BIG_WIN_DEPTH } from './bigwinArt';
import { BIG_WIN } from './bigwinRules';

/** Columns and rows the back layer, then the front, is cut into; on a slow phone the front only. */
const CUTS = { full: [[2, 2], [5, 3]], lite: [[0, 0], [3, 2]] } as const; // prettier-ignore
const SHAKE = { ms: 280, by: 0.014 } as const;
const GOLD = 0xffc93c;
/** The cage's height where nothing says how big it is. */
const FALLBACK_H = 110;

interface Piece {
  readonly img: Phaser.GameObjects.Image;
  /** Its middle in the cage, -1 to 1 from the centre. */
  readonly gx: number;
  readonly gy: number;
}

export class CageCollapse {
  private readonly _layers: Phaser.GameObjects.Image[] = [];
  /** The front layer again, filled with one colour: the bars alight. */
  private readonly _hot: Phaser.GameObjects.Image | null;
  private readonly _pieces: Piece[] = [];
  private readonly _light: BlastLight;
  private _taken = false;
  private _burst = false;
  private _told = false;
  private _blown = false;
  /** Where the cage hung, its middle and height. */
  readonly at: CageSpot;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _arc: ArcStage | null,
    private readonly _stage: CageSpot,
    fallback: { readonly x: number; readonly y: number },
    private readonly _mode: RewardMode,
  ) {
    const box = _arc?.cageBox() ?? null;
    const c = _arc?.creaturePoint ?? fallback;
    this.at = { x: box?.x ?? c.x, y: box ? box.footY - box.h / 2 : c.y, h: box?.h ?? FALLBACK_H };
    const layer = (key: string, depth: number): Phaser.GameObjects.Image | null => {
      if (!_scene.textures.exists(key)) return null;
      return _scene.add.image(this.at.x, this.at.y, key).setDepth(depth).setVisible(false);
    };
    for (const img of [
      layer(CAGE_BACK, BIG_WIN_DEPTH.cageBack),
      layer(CAGE_FRONT, BIG_WIN_DEPTH.cageFront),
    ])
      if (img) this._layers.push(img);
    this._hot = layer(CAGE_FRONT, BIG_WIN_DEPTH.cageFront + 0.1);
    // Cut now, not in the frame it explodes.
    const cuts = _mode.lite ? CUTS.lite : CUTS.full;
    this._cut(CAGE_BACK, cuts[0]);
    this._cut(CAGE_FRONT, cuts[1]);
    this._light = new BlastLight(_scene, _stage, _mode);
  }

  private _cut(key: string, [cols, rows]: readonly [number, number]): void {
    if (!this._scene.textures.exists(key)) return;
    for (let i = 0; i < cols * rows; i++) {
      const [c, r] = [i % cols, Math.floor(i / cols)];
      const img = this._scene.add.image(0, 0, key).setDepth(BIG_WIN_DEPTH.pieces);
      const [w, h] = [img.width / cols, img.height / rows];
      const [ox, oy] = [(c + 0.5) / cols, (r + 0.5) / rows];
      // Turned about the piece's own middle.
      img
        .setOrigin(ox, oy)
        .setCrop(c * w, r * h, w, h)
        .setVisible(false);
      this._pieces.push({ img, gx: ox * 2 - 1, gy: oy * 2 - 1 });
    }
  }

  /** One frame at the win's time `t`. Returns true on the frame the villain bursts and the cage leaves its corner. */
  update(t: number): boolean {
    if (!this._taken) {
      // The stage's own cage gives way to this one where it hangs.
      this._taken = true;
      this._arc?.free(() => undefined, true);
    }
    if (!this._told && t >= BLAST.bigMs) {
      this._told = true;
      if (t < BLAST.atMs) rewardSeam.sound?.rattle?.(BLAST.atMs - t);
    }
    const blast = sinceBlast(t);
    if (blast >= 0 && !this._blown) this._blow(t);
    this._cage(t, blast < 0);
    this._fly(blast);
    this._light.update(t, blast);
    const burst = !this._burst && t >= BIG_WIN.burstMs;
    this._burst ||= burst;
    return burst;
  }

  private _cage(t: number, on: boolean): void {
    const p = cagePose(t, this.at, this._stage, this._mode.reduced);
    for (const img of this._layers)
      img
        .setVisible(on)
        .setPosition(p.x, p.y)
        .setRotation(p.rot)
        .setDisplaySize(p.h * CAGE_ASPECT, p.h);
    this._hot
      ?.setVisible(on && p.gold > 0)
      .setPosition(p.x, p.y)
      .setRotation(p.rot)
      .setDisplaySize(p.h * CAGE_ASPECT, p.h)
      .setTintFill(p.white > 0 ? 0xffffff : GOLD)
      .setAlpha(p.white > 0 ? 1 : 0.85 * p.gold);
  }

  private _fly(blast: number): void {
    const { x, y, h } = this._stage;
    for (const { img, gx, gy } of this._pieces) {
      const p = piecePose(gx, gy, Math.max(0, blast), h);
      const s = (h / img.height) * p.scale;
      img
        .setVisible(blast >= 0 && p.alpha > 0)
        .setPosition(x + (gx * h * CAGE_ASPECT) / 2 + p.dx, y + (gy * h) / 2 + p.dy)
        .setScale(((h * CAGE_ASPECT) / img.width) * p.scale, s)
        .setRotation(p.rot)
        .setAlpha(p.alpha);
    }
  }

  /** The explosion's one frame: the crash, the jolt, the buzz. A press that jumped far past it is not made to hear it. */
  private _blow(t: number): void {
    this._blown = true;
    if (t > BLAST.atMs + BLAST.piecesMs) return;
    waterSound.impact('metal', 0, 1);
    rewardSeam.sound?.crash?.(BLAST.landMs - t);
    rewardSeam.buzz?.crash?.();
    if (this._mode.jolts && !this._mode.lite)
      this._scene.cameras.main.shake(SHAKE.ms, SHAKE.by, true);
    lifeFreed(this._stage.x, this._stage.y);
  }

  destroy(): void {
    for (const o of [...this._layers, ...this._pieces.map((p) => p.img)]) o.destroy();
    this._hot?.destroy();
    this._light.destroy();
  }
}
