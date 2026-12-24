/** The big buy button's baked shapes: the gold card with its Ink rim and shine, and the green price pill at its foot. */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR, shade } from '../../../../utils/colour';
import { CTA } from './cta.data';

export const CTA_ART = { card: 'cta_card', pill: 'cta_pill' } as const;

/** The pill's size at the baked card size. */
export function pillSize(): { w: number; h: number } {
  return { w: CTA.bakeW - 30, h: CTA.bakeH * CTA.pillShare };
}

/** Bakes both (idempotent). */
export function bakeCtaArt(scene: Phaser.Scene): void {
  const w = CTA.bakeW;
  const h = CTA.bakeH;
  const r = CTA.radius;
  const rim = CTA.rimPx;
  bakeGraphicsRect(scene, CTA_ART.card, w / 2 + rim, h / 2 + rim, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -w / 2 - rim / 2,
      -h / 2 - rim / 2,
      w + rim,
      h + rim,
      r + rim / 2,
    );
    g.fillStyle(shade(COLOUR.sunnyGold, 0.82), 1).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 18, r - 6);
    // A soft shine across the top left (single light source, upper left).
    g.fillStyle(COLOUR.cloud, 0.35).fillRoundedRect(-w / 2 + 14, -h / 2 + 12, w * 0.55, 16, 8);
    g.fillStyle(COLOUR.cloud, 0.25).fillCircle(w / 2 - 26, -h / 2 + 24, 7);
  });
  const p = pillSize();
  bakeGraphicsRect(scene, CTA_ART.pill, p.w / 2 + 5, p.h / 2 + 5, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -p.w / 2 - 4,
      -p.h / 2 - 4,
      p.w + 8,
      p.h + 8,
      p.h / 2 + 4,
    );
    g.fillStyle(shade(COLOUR.mintGreen, 0.8), 1).fillRoundedRect(
      -p.w / 2,
      -p.h / 2,
      p.w,
      p.h,
      p.h / 2,
    );
    g.fillStyle(COLOUR.mintGreen, 1).fillRoundedRect(-p.w / 2, -p.h / 2, p.w, p.h - 6, p.h / 2);
    g.fillStyle(COLOUR.cloud, 0.35).fillRoundedRect(-p.w / 2 + 16, -p.h / 2 + 6, p.w * 0.5, 8, 4);
  });
}
