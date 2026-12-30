/** The goal bar on glass: a dark glass track, a lit fill, line padlocks and the friend's face behind glass. Same keys and sizes as `goalbarArt.ts`. */

import type Phaser from 'phaser';

import { LOOKS } from '../../../ui/glass/glass.data';
import { bakeCanvas, bakePlateAs, paintGlass, roundPath } from '../../../ui/glass/glassPaint';
import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { GOALBAR as G } from './goalbar.data';

export function glassBar(
  scene: Phaser.Scene,
  keys: { back: string; fill: string },
  w: number,
  h: number,
): void {
  bakePlateAs(scene, keys.back, 'dark', w + 8, h + 8, h);
  bakeCanvas(scene, keys.fill, w, h, (c) => {
    const path = (inset: number): void =>
      roundPath(c, -w / 2 + inset, -h / 2 + inset, w - inset * 2, h - inset * 2, h / 2 - inset);
    path(0);
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, '#FFE08A');
    g.addColorStop(0.45, '#FFC93C');
    g.addColorStop(1, '#F5AE2A');
    c.fillStyle = g;
    c.fill();
    paintGlass(c, path, h, {
      ...LOOKS.light,
      top: 0,
      bottom: 0,
      sheen: 0.35,
      edge: [0.8, 0.1, 0.1],
    });
  });
}

/** A padlock of one colour on an Ink bed, so it reads on the empty track and on the gold. */
function lock(g: Phaser.GameObjects.Graphics, u: number, open: boolean): void {
  const body = open ? COLOUR.mintGreen : COLOUR.cloud;
  const arc = (width: number, colour: number): void => {
    g.lineStyle(width * u, colour, 1);
    g.beginPath();
    g.arc((open ? -7 : 0) * u, -5 * u, 7.5 * u, Math.PI, 0, false);
    g.strokePath();
  };
  arc(7.5, COLOUR.ink);
  g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-13 * u, -6 * u, 26 * u, 21 * u, 6 * u);
  arc(3.5, body);
  g.fillStyle(body, 1).fillRoundedRect(-11 * u, -4 * u, 22 * u, 17 * u, 4.5 * u);
  g.fillStyle(COLOUR.ink, 1).fillCircle(0, 4.5 * u, 2.6 * u);
}

export function glassParts(
  scene: Phaser.Scene,
  keys: { lockShut: string; lockOpen: string; disc: string; bars: string },
  lockPx: number,
  faceD: number,
): void {
  const half = lockPx / 2 + 4;
  for (const open of [false, true])
    bakeGraphicsRect(scene, open ? keys.lockOpen : keys.lockShut, half, half, (g) =>
      lock(g, lockPx / 40, open),
    );
  bakePlateAs(scene, keys.disc, 'light', faceD + 4, faceD + 4, faceD);
  // The cage's bars: thinner, Cloud on Ink, inside the disc's own edge.
  bakeGraphics(scene, keys.bars, faceD / 2 + G.outline, (g) => {
    const r = faceD / 2 - 1;
    for (const [width, colour] of [
      [4.5, COLOUR.ink],
      [1.5, 0xaeb3cc],
    ] as const) {
      g.lineStyle(width, colour, 1);
      for (let i = -1; i <= 1; i++) {
        const x = i * r * 0.5;
        const y = Math.sqrt(r * r - x * x);
        g.lineBetween(x, -y, x, y);
      }
    }
  });
}
