/** The characters and oddments a themed gun fires: stars, hearts, ghosts, jellyfish, pins, crowns, beetles, flowers. */

import { COLOUR, shade } from '../../../../utils/colour';
import { fillStar5 } from '../drawKit';
import type { Thing } from './kit.types';
import { DETAIL_PX, INK, OUT, TURN, disc, oval, poly, shine } from './kitParts';

/** A five-pointed star. */
export const star: Thing = ({ g, r, colour }) => {
  fillStar5(g, 0, 0, r * 1.2 + OUT * 1.6, 0, INK, 1);
  fillStar5(g, 0, 0, r * 1.2, 0, colour, 1);
  g.fillStyle(COLOUR.cloud, 0.7);
  g.fillCircle(-r * 0.15, -r * 0.2, r * 0.2);
};

/** A heart. */
export const heart: Thing = ({ g, r, colour }) => {
  for (const [grow, tone] of [
    [OUT, INK],
    [0, colour],
  ] as const) {
    g.fillStyle(tone, 1);
    g.fillCircle(-r * 0.5, -r * 0.3, r * 0.6 + grow);
    g.fillCircle(r * 0.5, -r * 0.3, r * 0.6 + grow);
    g.fillTriangle(-r * 1.05 - grow, 0, r * 1.05 + grow, 0, 0, r * 1.15 + grow);
  }
  shine(g, r);
};

/** A little ghost with a scalloped hem. */
export const ghost: Thing = ({ g, r, colour, accent }) => {
  const HEM = [-0.6, 0, 0.6];
  for (const [grow, tone] of [
    [OUT, INK],
    [0, colour],
  ] as const) {
    g.fillStyle(tone, 1);
    g.fillCircle(0, -r * 0.25, r * 0.9 + grow);
    g.fillRect(-r * 0.9 - grow, -r * 0.25, r * 1.8 + grow * 2, r * 0.95);
    for (const x of HEM) g.fillCircle(x * r, r * 0.7, r * 0.3 + grow);
  }
  g.fillStyle(INK, 1);
  g.fillEllipse(-r * 0.3, -r * 0.3, r * 0.26, r * 0.4);
  g.fillEllipse(r * 0.3, -r * 0.3, r * 0.26, r * 0.4);
  g.fillStyle(accent, 1);
  g.fillCircle(0, r * 0.15, r * 0.16);
};

/** A jellyfish: a glossy bell trailing three wavy arms. */
export const jelly: Thing = ({ g, r, colour, seq, time }) => {
  const ARMS = 3;
  const BENDS = 4;
  const WAVE_SPEED = 0.01;
  g.lineStyle(DETAIL_PX + 2, shade(colour, 0.8), 1);
  for (let k = 0; k < ARMS; k++) {
    const y = (k - 1) * r * 0.45;
    g.beginPath();
    g.moveTo(-r * 0.5, y);
    for (let b = 1; b <= BENDS; b++) {
      const sway = Math.sin(time * WAVE_SPEED + seq + b + k) * r * 0.25;
      g.lineTo(-r * (0.5 + b * 0.45), y + sway);
    }
    g.strokePath();
  }
  oval(g, 0, 0, r * 0.95, r * 0.85, colour);
  g.fillStyle(shade(colour, 1.2), 1);
  g.fillEllipse(r * 0.15, 0, r * 1.1, r * 1.1);
  shine(g, r);
};

/** A bowling pin with two stripes round its neck. */
export const pin: Thing = ({ g, r, colour, accent }) => {
  oval(g, -r * 0.3, 0, r, r * 0.62, colour);
  disc(g, r * 0.95, 0, r * 0.38, colour);
  g.fillStyle(colour, 1);
  g.fillRect(r * 0.3, -r * 0.3, r * 0.5, r * 0.6);
  g.fillStyle(accent, 1);
  g.fillRect(r * 0.38, -r * 0.3, r * 0.12, r * 0.6);
  g.fillRect(r * 0.58, -r * 0.3, r * 0.12, r * 0.6);
};

/** A crown with three jewels. */
export const crown: Thing = ({ g, r, colour, accent }) => {
  poly(g, r, [-1, 0.6, -1, -0.3, -0.5, 0.15, 0, -0.8, 0.5, 0.15, 1, -0.3, 1, 0.6], colour);
  g.fillStyle(accent, 1);
  for (const x of [-0.55, 0, 0.55]) g.fillCircle(x * r, r * 0.3, r * 0.14);
};

/** A scarab beetle: a jewelled back, a head and six legs. */
export const beetle: Thing = ({ g, r, colour, accent }) => {
  g.lineStyle(DETAIL_PX + 0.6, INK, 1);
  for (const x of [-0.5, 0, 0.5]) {
    g.lineBetween(x * r, -r * 0.5, (x + 0.25) * r, -r * 1.05);
    g.lineBetween(x * r, r * 0.5, (x + 0.25) * r, r * 1.05);
  }
  disc(g, r * 0.95, 0, r * 0.38, shade(colour, 0.7));
  oval(g, 0, 0, r, r * 0.7, colour);
  g.lineStyle(DETAIL_PX, INK, 1);
  g.lineBetween(-r, 0, r * 0.6, 0);
  g.fillStyle(accent, 1);
  g.fillCircle(-r * 0.3, -r * 0.3, r * 0.15);
  g.fillCircle(-r * 0.3, r * 0.3, r * 0.15);
};

/** A flower of five petals. */
export const flower: Thing = ({ g, r, colour, accent }) => {
  const PETALS = 5;
  for (const [grow, tone] of [
    [OUT, INK],
    [0, colour],
  ] as const) {
    g.fillStyle(tone, 1);
    for (let k = 0; k < PETALS; k++) {
      const a = (k / PETALS) * TURN;
      g.fillCircle(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, r * 0.48 + grow);
    }
  }
  g.fillStyle(accent, 1);
  g.fillCircle(0, 0, r * 0.38);
};
