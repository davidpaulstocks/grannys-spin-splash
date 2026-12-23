/** The end-of-place moment's baked shapes (never per-frame Graphics): the map card, a star, a counter pill, a ground shadow, a mystery singer and the gloat's laugh mark. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

export const WIN_ART = {
  star: 'win-star',
  starOff: 'win-star-off',
  ground: 'win-ground',
  mystery: 'win-mystery',
  laugh: 'win-laugh',
} as const;

/** The card's own key: it is baked at the size it is shown. */
export const cardKey = (w: number, h: number): string =>
  `win-card-${Math.round(w)}x${Math.round(h)}`;

export const CARD_LOOK = { rim: 12, radius: 26, outline: 5, shadow: 9 } as const;
export const STAR_R = 26;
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
  bakeGraphics(scene, WIN_ART.starOff, STAR_R + 6, (g) => {
    g.fillStyle(COLOUR.ink, 0.55).fillPoints(starPoints(STAR_R + 5), true);
    g.fillStyle(COLOUR.softSlate, 0.9).fillPoints(starPoints(STAR_R), true);
  });
  bakeGraphicsRect(scene, WIN_ART.ground, 50, 14, (g) => {
    g.fillStyle(COLOUR.ink, 0.1).fillEllipse(0, 0, 100, 28);
    g.fillStyle(COLOUR.ink, 0.16).fillEllipse(0, 0, 76, 19);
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
