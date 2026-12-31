/**
 * The cage collapsing in its corner: the bolt of light from the villain reaches it and its painted layers,
 * cut into upright strips, tip outward and fall. Crops of the cage's own two pictures, so no new art and
 * nothing traced per frame.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../../../audio/WaterSound';
import type { ArcStage } from '../../ArcStage';
import { BIG_WIN_ART, BIG_WIN_DEPTH, BOLT_HALF } from './bigwinArt';
import { BIG_WIN, CAGE_SWELL, barPose, through } from './bigwinRules';

/** Strips of the back layer, then of the front; on a slow phone the front only. */
const STRIPS = { full: [3, 6], lite: [0, 4] } as const;

interface Bar {
  readonly img: Phaser.GameObjects.Image;
  readonly x: number;
  readonly y: number;
  readonly sx: number;
  readonly sy: number;
  readonly i: number;
  readonly n: number;
}

export class CageCollapse {
  private readonly _bolt: Phaser.GameObjects.Image;
  private readonly _bars: Bar[] = [];
  private _h = 0;
  private _mid = 0;
  private _down = false;
  /** Where the friend leaps from, and how tall it stood in there. */
  readonly at: { readonly x: number; readonly y: number; readonly h: number };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _arc: ArcStage | null,
    private readonly _from: { readonly x: number; readonly y: number },
    fallback: { readonly x: number; readonly y: number },
    private readonly _lite: boolean,
  ) {
    const box = _arc?.cageBox() ?? null;
    const c = _arc?.creaturePoint ?? fallback;
    this.at = { x: c.x, y: c.y, h: box ? box.h * 0.6 : 90 };
    this._bolt = _scene.add
      .image(_from.x, _from.y, BIG_WIN_ART.bolt)
      .setDepth(BIG_WIN_DEPTH.bolt)
      .setVisible(false);
  }

  /** The cage's own layers go and the strips stand in their place, in one frame. */
  private _collapse(): void {
    this._down = true;
    const box = this._arc?.cageBox();
    this._arc?.free(() => undefined);
    waterSound.impact('metal', 0, 1);
    if (!box) return;
    this._h = box.h * CAGE_SWELL.times;
    this._mid = box.x;
    const cy = box.footY - box.h / 2;
    const counts = this._lite ? STRIPS.lite : STRIPS.full;
    box.keys.forEach((key, layer) => {
      if (!this._scene.textures.exists(key)) return;
      const n = counts[layer] ?? 0;
      for (let i = 0; i < n; i++) {
        const img = this._scene.add.image(0, 0, key).setDepth(BIG_WIN_DEPTH.bars + layer * 0.1);
        const w = img.width / n;
        // Turned about the strip's own middle.
        img
          .setOrigin((i + 0.5) / n, 0.5)
          .setDisplaySize(box.w, box.h)
          .setCrop(i * w, 0, w, img.height);
        const x = ((i + 0.5) / n - 0.5) * box.w;
        this._bars.push({ img, x, y: cy, sx: img.scaleX, sy: img.scaleY, i, n });
      }
    });
  }

  /** One frame at the win's time `t`. Returns true on the frame the cage goes. */
  update(t: number): boolean {
    const since = t - BIG_WIN.burstMs;
    if (since < 0) return false;
    const fell = !this._down;
    if (fell) this._collapse();
    const k = through(t, BIG_WIN.burstMs, BIG_WIN.boltMs);
    const [dx, dy] = [this.at.x - this._from.x, this.at.y - this._from.y];
    const len = Math.max(1, Math.hypot(dx, dy));
    // Its tail follows its head: whole at once, then drawn into the cage.
    const tail = k * k;
    const px = this._bolt.width / (BOLT_HALF.w * 2);
    this._bolt
      .setVisible(k < 1)
      .setPosition(this._from.x + (dx * (1 + tail)) / 2, this._from.y + (dy * (1 + tail)) / 2)
      .setRotation(Math.atan2(dy, dx))
      .setScale((len * (1 - tail)) / (BOLT_HALF.w * 2 * px), (1.5 - k) / px);
    for (const b of this._bars) {
      const p = barPose(b.i, b.n, since, this._h);
      b.img
        .setPosition(this._mid + b.x * p.scale + p.dx, b.y + p.dy)
        .setScale(b.sx * p.scale, b.sy * p.scale)
        .setRotation(p.rot)
        .setAlpha(p.alpha)
        .setVisible(p.alpha > 0);
    }
    return fell;
  }

  destroy(): void {
    this._bolt.destroy();
    for (const b of this._bars) b.img.destroy();
  }
}
