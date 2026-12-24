/**
 * The sticker's flair while it holds: a quick shine sweeping across it once (a soft white streak, kept
 * inside the badge by `shineSweep`) and two sparkles that twinkle at its shoulders. Both are baked
 * once; nothing is drawn in a frame. Left out on a slow phone (`LOW_POWER`).
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../../utils/bake';
import { shineSweep } from '../../../../ui/sticker/stickerShapes';
import { sparkle } from '../../../../ui/sticker/stickerStyle';
import { STICKER } from './stickers.data';

const STREAK = { key: 'sticker-shine', halfW: 9, halfH: 50 } as const;
const SPARK = { key: 'sticker-spark', half: 16 } as const;
/** Where the sparkles sit, a share of the sticker's height from its middle, and their phase. */
const SPARKS = [
  { x: 0.5, y: -0.42, phase: 0 },
  { x: -0.52, y: 0.2, phase: 1.9 },
] as const;

export class StickerFlair {
  private readonly _streak: Phaser.GameObjects.Image | null;
  private readonly _sparks: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene, depth: number) {
    if (LOW_POWER) {
      this._streak = null;
      return;
    }
    bakeGraphicsRect(scene, STREAK.key, STREAK.halfW, STREAK.halfH, (g) => {
      for (let i = 0; i < 4; i++) {
        const w = STREAK.halfW * (1 - i * 0.22);
        g.fillStyle(0xffffff, 0.22 + i * 0.18).fillEllipse(
          0,
          0,
          w * 2,
          STREAK.halfH * 2 * (1 - i * 0.1),
        );
      }
    });
    bakeGraphics(scene, SPARK.key, SPARK.half, (g) => sparkle(g, 0, 0, SPARK.half - 5));
    this._streak = scene.add
      .image(0, 0, STREAK.key)
      .setDepth(depth)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    for (const _ of SPARKS)
      this._sparks.push(scene.add.image(0, 0, SPARK.key).setDepth(depth).setVisible(false));
  }

  /**
   * Lays the flair for a sticker `h` px tall at (x, y), turned `rot`, `holdMs` into its hold (negative:
   * not holding yet), `r` the badge's radius in px for the shine (0: no shine), at `alpha`.
   */
  lay(
    x: number,
    y: number,
    h: number,
    rot: number,
    holdMs: number,
    r: number,
    alpha: number,
  ): void {
    if (!this._streak) return;
    const holding = holdMs >= 0 && alpha > 0.01;
    const k = (holdMs - STICKER.shineAtMs) / STICKER.shineMs;
    const sw = shineSweep(k, r);
    const shine = holding && r > 0 && k > 0 && k < 1 && sw.len > 4;
    const a = rot + Math.PI / 4;
    this._streak
      .setVisible(shine)
      .setPosition(x + Math.cos(a) * sw.d, y + Math.sin(a) * sw.d)
      .setRotation(a)
      .setScale(BAKED_SCALE * (h / 150) * 1.2, (BAKED_SCALE * sw.len) / (STREAK.halfH * 2))
      .setAlpha(0.7 * sw.alpha * alpha);
    this._sparks.forEach((s, i) => {
      const p = SPARKS[i] ?? SPARKS[0];
      const tw = Math.max(0, Math.sin(holdMs / 140 + p.phase));
      s.setVisible(holding && tw > 0.05)
        .setPosition(x + p.x * h, y + p.y * h)
        .setScale(BAKED_SCALE * (h / 150) * (0.5 + 0.7 * tw))
        .setRotation(holdMs / 400)
        .setAlpha(alpha);
    });
  }

  hide(): void {
    this._streak?.setVisible(false);
    for (const s of this._sparks) s.setVisible(false);
  }

  destroy(): void {
    this._streak?.destroy();
    for (const s of this._sparks) s.destroy();
  }
}
