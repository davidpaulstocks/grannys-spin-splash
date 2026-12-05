/** The things a themed gun fires nose first: bananas, leaves, lances, fish, rockets, paper planes. */

import { COLOUR, shade } from '../../../../utils/colour';
import type { Thing } from './kit.types';
import { DETAIL_PX, INK, OUT, bar, disc, oval, poly, shine } from './kitParts';

/** A banana: a crescent with dark tips. */
export const crescent: Thing = ({ g, r, colour }) => {
  const STEPS = 7;
  const flat: number[] = [];
  for (let k = 0; k <= STEPS; k++) {
    const a = Math.PI * (0.55 + (0.9 * k) / STEPS);
    flat.push(Math.cos(a) * 1.3 + 0.45, Math.sin(a) * 1.3);
  }
  for (let k = STEPS; k >= 0; k--) {
    const a = Math.PI * (0.62 + (0.76 * k) / STEPS);
    flat.push(Math.cos(a) * 0.95 + 0.6, Math.sin(a) * 0.95);
  }
  poly(g, r, flat, colour);
  g.fillStyle(shade(colour, 0.5), 1);
  g.fillCircle((flat[0] as number) * r, (flat[1] as number) * r, r * 0.16);
};

/** A leaf with a midrib. */
export const leaf: Thing = ({ g, r, colour }) => {
  poly(g, r, [1.6, 0, 0.3, -0.7, -1.2, 0, 0.3, 0.7], colour);
  g.lineStyle(DETAIL_PX, shade(colour, 0.6), 1);
  g.lineBetween(-r * 1.1, 0, r * 1.4, 0);
};

/** A jousting lance: long, bright, striped. */
export const lance: Thing = ({ g, r, colour, accent }) => {
  poly(g, r, [3, 0, 0.4, -0.45, -1.2, -0.3, -1.2, 0.3, 0.4, 0.45], colour);
  g.lineStyle(DETAIL_PX + 0.6, accent, 1);
  for (const x of [-0.6, 0.2, 1]) g.lineBetween(x * r, -r * 0.3, (x + 0.35) * r, r * 0.3);
};

/** A horn or a tooth: a plain cone with a band at its root. */
export const horn: Thing = ({ g, r, colour, accent }) => {
  poly(g, r, [2, 0, -0.8, -0.75, -0.8, 0.75], colour);
  g.lineStyle(DETAIL_PX + 1.2, accent, 1);
  g.lineBetween(-r * 0.45, -r * 0.6, -r * 0.45, r * 0.6);
};

/** A cut jewel. */
export const gem: Thing = ({ g, r, colour }) => {
  poly(g, r, [1.2, 0, 0.5, -0.9, -0.6, -0.9, -1.2, 0, -0.6, 0.9, 0.5, 0.9], colour);
  g.lineStyle(DETAIL_PX, COLOUR.cloud, 0.75);
  g.lineBetween(-r * 0.6, -r * 0.9, -r * 0.2, 0);
  g.lineBetween(-r * 0.2, 0, -r * 0.6, r * 0.9);
  g.lineBetween(-r * 0.2, 0, r * 1.2, 0);
  shine(g, r);
};

/** A fish. */
export const fish: Thing = ({ g, r, colour, accent }) => {
  poly(g, r, [-0.7, 0, -1.7, -0.8, -1.7, 0.8], accent);
  oval(g, 0, 0, r * 1.1, r * 0.65, colour);
  g.fillStyle(COLOUR.cloud, 1);
  g.fillCircle(r * 0.55, -r * 0.15, r * 0.2);
  g.fillStyle(INK, 1);
  g.fillCircle(r * 0.6, -r * 0.15, r * 0.1);
};

/** A lightning bolt. */
export const bolt: Thing = ({ g, r, colour }) => {
  poly(g, r, [1.6, -0.2, 0.2, -0.2, 0.6, -1, -1.6, 0.3, -0.2, 0.3, -0.6, 1], colour);
};

/** A folded paper aeroplane. */
export const plane: Thing = ({ g, r, colour, accent }) => {
  poly(g, r, [1.8, 0, -1.2, -1, -0.6, 0, -1.2, 1], colour);
  g.fillStyle(accent, 1);
  g.fillTriangle(r * 1.8, 0, -r * 0.6, 0, -r * 1.2, r);
  g.lineStyle(DETAIL_PX, INK, 1);
  g.lineBetween(r * 1.8, 0, -r * 0.6, 0);
};

/** A water drop with a tail. */
export const drop: Thing = ({ g, r, colour }) => {
  g.fillStyle(INK, 1);
  g.fillTriangle(0, -r - OUT, 0, r + OUT, -r * 2 - OUT, 0);
  disc(g, 0, 0, r, colour);
  g.fillStyle(colour, 1);
  g.fillTriangle(0, -r, 0, r, -r * 2, 0);
  shine(g, r);
};

/** A lick of flame, brighter inside. */
export const flame: Thing = ({ g, r, colour, accent }) => {
  const shape = [1.1, 0, 0.3, -0.75, -0.6, -0.5, -2, 0, -0.6, 0.5, 0.3, 0.75];
  poly(g, r, shape, colour);
  g.fillStyle(accent, 1);
  g.fillEllipse(r * 0.1, 0, r * 1.1, r * 0.7);
};

/** A torpedo: a capsule with a band and tail fins. */
export const torpedo: Thing = ({ g, r, colour, accent }) => {
  poly(g, r, [-1.2, 0, -1.9, -0.7, -1.9, 0.7], accent);
  oval(g, 0, 0, r * 1.6, r * 0.6, colour);
  g.fillStyle(accent, 1);
  g.fillRect(-r * 0.25, -r * 0.6, r * 0.5, r * 1.2);
  shine(g, r);
};

/** A toy rocket with fins, a porthole and a flame behind it. */
export const rocket: Thing = ({ g, r, colour, accent }) => {
  g.fillStyle(COLOUR.sunnyGold, 1);
  g.fillTriangle(-r * 1.3, -r * 0.3, -r * 1.3, r * 0.3, -r * 2.4, 0);
  poly(g, r, [-0.6, 0, -1.6, -0.95, -1.4, 0, -1.6, 0.95], accent);
  oval(g, 0, 0, r * 1.5, r * 0.6, colour);
  g.fillStyle(accent, 1);
  g.fillEllipse(r * 1.1, 0, r * 0.8, r * 0.8);
  disc(g, r * 0.1, 0, r * 0.26, COLOUR.cloud);
};

/** A coffee bean. */
export const bean: Thing = ({ g, r, colour }) => {
  oval(g, 0, 0, r * 1.1, r * 0.72, colour);
  g.lineStyle(DETAIL_PX + 0.6, shade(colour, 0.5), 1);
  g.lineBetween(-r * 0.8, r * 0.1, r * 0.8, -r * 0.1);
};

/** A staple. */
export const staple: Thing = ({ g, r, colour }) => {
  bar(g, r, [-0.9, 0.7, -0.9, -0.5, 0.9, -0.5, 0.9, 0.7], r * 0.5, colour);
};

/** An anchor, flukes forward. */
export const anchor: Thing = ({ g, r, colour, accent }) => {
  const FLUKE_ANGLE = 1.15;
  for (const [width, tone] of [
    [r * 0.3 + OUT * 2, INK],
    [r * 0.3, colour],
  ] as const) {
    g.lineStyle(width, tone, 1);
    g.lineBetween(-r * 1.2, 0, r, 0);
    g.lineBetween(-r * 0.8, -r * 0.6, -r * 0.8, r * 0.6);
    g.beginPath();
    g.arc(r * 0.1, 0, r * 0.95, -FLUKE_ANGLE, FLUKE_ANGLE);
    g.strokePath();
  }
  disc(g, -r * 1.4, 0, r * 0.22, accent);
};

/** A sound wave or a wake: two arcs opening forward. */
export const wave: Thing = ({ g, r, colour, accent }) => {
  const SPREAD = 0.75;
  for (const [reach, tone] of [
    [1.6, colour],
    [1, accent],
  ] as const) {
    for (const [extra, ink] of [
      [OUT * 2, INK],
      [0, tone],
    ] as const) {
      g.lineStyle(r * 0.32 + extra, ink, 1);
      g.beginPath();
      g.arc(-r, 0, r * reach, -SPREAD, SPREAD);
      g.strokePath();
    }
  }
};
