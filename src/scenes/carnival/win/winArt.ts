/** The end-of-place moment's baked shapes (never per-frame Graphics): the map card, the big star of the burst, a small star, the band pip's plate, a mystery singer and the gloat's laugh mark. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { bakePlateAs } from '../../../ui/glass/glassPaint';
import { glassOn } from '../../../ui/glass/glassOn';
import { COLOUR } from '../../../utils/colour';

export const WIN_ART = {
  star: 'win-star',
  bigStar: 'win-star-big',
  mystery: 'win-mystery',
  laugh: 'win-laugh',
} as const;

/** The card's own key: it is baked at the size it is shown. */
export const cardKey = (w: number, h: number): string =>
  `win-card-${Math.round(w)}x${Math.round(h)}`;

export const CARD_LOOK = { rim: 12, radius: 26, outline: 5, shadow: 9 } as const;
export const STAR_R = 26;
/** The burst's big star, logical px from its middle to a point. */
export const BIG_STAR_R = 120;
/** The band pip's plate: its own key, baked at the size it is shown. */
export const pillKey = (w: number, h: number): string =>
  `win-pill-${Math.round(w)}x${Math.round(h)}`;
const PAPER = 0xf5f2e8;

function starPoints(r: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.46;
    pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr });
  }
  return pts;
}

/** Bakes the card for a picture `w` by `h` (idempotent): paper with an ink edge and a soft shadow, a rim wider than the picture. */
export function bakeCard(scene: Phaser.Scene, w: number, h: number): string {
  const key = cardKey(w, h);
  const c = CARD_LOOK;
  if (glassOn()) return bakePlateAs(scene, key, 'card', w + c.rim * 2, h + c.rim * 2, c.radius);
  const hw = w / 2 + c.rim;
  const hh = h / 2 + c.rim;
  bakeGraphicsRect(scene, key, hw + c.outline + c.shadow, hh + c.outline + c.shadow, (g) => {
    g.fillStyle(COLOUR.ink, 0.22);
    g.fillRoundedRect(
      -hw - c.outline + 4,
      -hh - c.outline + c.shadow,
      (hw + c.outline) * 2,
      (hh + c.outline) * 2,
      c.radius + c.outline,
    );
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(
      -hw - c.outline,
      -hh - c.outline,
      (hw + c.outline) * 2,
      (hh + c.outline) * 2,
      c.radius + c.outline,
    );
    g.fillStyle(PAPER, 1);
    g.fillRoundedRect(-hw, -hh, hw * 2, hh * 2, c.radius);
  });
  return key;
}

/** Bakes the band pip's plate, `w` by `h` (idempotent): a paper pill with an ink edge and a soft shadow. */
export function bakePill(scene: Phaser.Scene, w: number, h: number): string {
  const key = pillKey(w, h);
  if (glassOn()) return bakePlateAs(scene, key, 'card', w, h, h / 2);
  const c = CARD_LOOK;
  const hw = w / 2;
  const hh = h / 2;
  bakeGraphicsRect(scene, key, hw + c.outline + 4, hh + c.outline + 5, (g) => {
    g.fillStyle(COLOUR.ink, 0.22);
    g.fillRoundedRect(
      -hw - c.outline + 2,
      -hh - c.outline + 5,
      (hw + c.outline) * 2,
      (hh + c.outline) * 2,
      hh + c.outline,
    );
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(
      -hw - c.outline,
      -hh - c.outline,
      (hw + c.outline) * 2,
      (hh + c.outline) * 2,
      hh + c.outline,
    );
    g.fillStyle(PAPER, 1);
    g.fillRoundedRect(-hw, -hh, hw * 2, hh * 2, hh);
  });
  return key;
}

/** Bakes the small shapes (idempotent). */
export function bakeWinArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, WIN_ART.star, STAR_R + 6, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPoints(STAR_R + 5), true);
    g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(starPoints(STAR_R), true);
    g.fillStyle(0xfff1b0, 0.9).fillPoints(
      starPoints(STAR_R * 0.5).map((p) => ({ x: p.x - 3, y: p.y - 4 })),
      true,
    );
  });
  // The burst's star: soft gold with a bright heart, no ink edge (it flashes and fades behind the singer).
  bakeGraphics(scene, WIN_ART.bigStar, BIG_STAR_R + 4, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 0.55).fillPoints(starPoints(BIG_STAR_R), true);
    g.fillStyle(0xffe27a, 0.85).fillPoints(starPoints(BIG_STAR_R * 0.74), true);
    g.fillStyle(0xfff6d2, 0.95).fillPoints(starPoints(BIG_STAR_R * 0.42), true);
  });
  // A singer nobody has met yet: a plain head and shoulders, the same ink as the real silhouettes.
  bakeGraphicsRect(scene, WIN_ART.mystery, 36, 50, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, -22, 22);
    g.fillRoundedRect(-30, -4, 60, 54, 22);
  });
  // "Ha!": three short strokes fanning out, for the gloat.
  bakeGraphics(scene, WIN_ART.laugh, 30, (g) => {
    g.lineStyle(9, COLOUR.ink, 1);
    for (const a of [-0.55, 0, 0.55])
      g.lineBetween(Math.sin(a) * 8, -Math.cos(a) * 8, Math.sin(a) * 26, -Math.cos(a) * 26);
    g.lineStyle(5, PAPER, 1);
    for (const a of [-0.55, 0, 0.55])
      g.lineBetween(Math.sin(a) * 9, -Math.cos(a) * 9, Math.sin(a) * 25, -Math.cos(a) * 25);
  });
}
