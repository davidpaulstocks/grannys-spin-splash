/**
 * The award ribbon a sticker now rides on (the owner, 2026-12-25: "the stickers that are meant to be
 * reward stickers feel like things you can hit, like objects in the game"). A sticker no longer springs
 * up in the play field beside the creatures: it slides down from the top edge on a flat gold ribbon with
 * folded tails, over the top strip of the HUD, the picture as a rosette at the ribbon's left end and its
 * word on the right, then flies to where its progress lives (or slides back up). It is never pressable and
 * never in the play field, so nothing a throw tests can touch it. The ribbon is baked once per size; the
 * spot and the layout are pure (`tests/unit/stickerBanner.test.ts`).
 */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { BANNER } from './stickerBannerRules';

/** Its gold, its darker fold, and the cream stripe along it. */
const GOLD = COLOUR.sunnyGold;
const FOLD = 0xd99a1e;

/** The baked ribbon's key for a band `w` by `h`. */
export function bannerKey(w: number, h: number): string {
  return `sticker-ribbon-${Math.round(w)}x${Math.round(h)}`;
}

/** Bakes the ribbon for a band `w` by `h` (idempotent); returns its key. */
export function bakeBanner(scene: Phaser.Scene, w: number, h: number): string {
  const key = bannerKey(w, h);
  if (scene.textures.exists(key)) return key;
  const tail = h * BANNER.tailShare;
  const halfW = w / 2 + tail;
  bakeGraphicsRect(scene, key, halfW, h / 2 + 4, (g) => {
    const t = h * 0.18; // the tails sit this much lower than the band
    // The folded tails behind the band's ends, each with a notch.
    for (const side of [-1, 1]) {
      const inner = side * (w / 2 - tail * 0.4);
      const outer = side * (w / 2 + tail);
      const pts = [
        { x: inner, y: -h / 2 + t },
        { x: outer, y: -h / 2 + t },
        { x: outer - side * tail * 0.45, y: t },
        { x: outer, y: h / 2 + t - 2 },
        { x: inner, y: h / 2 + t - 2 },
      ];
      g.fillStyle(COLOUR.ink, 1).fillPoints(
        pts.map((p) => ({ x: p.x + side * 2, y: p.y + 2 })) as Phaser.Types.Math.Vector2Like[],
        true,
      );
      g.fillStyle(FOLD, 1).fillPoints(pts as Phaser.Types.Math.Vector2Like[], true);
    }
    // The band: an Ink edge, the gold, a cream stripe along it.
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 12);
    g.fillStyle(GOLD, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    g.lineStyle(3, COLOUR.cloud, 0.9).strokeRoundedRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 7);
    g.fillStyle(0xffffff, 0.3).fillRoundedRect(-w / 2 + 10, -h / 2 + 4, w - 20, h * 0.18, 4);
  });
  return key;
}
