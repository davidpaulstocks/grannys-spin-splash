/** The round things a themed gun fires: balls of every kind, fruit, wheels, rings and puffs. */

import { COLOUR, shade } from '../../../../utils/colour';
import { hash01 } from '../drawKit';
import type { Thing } from './kit.types';
import { DETAIL_PX, INK, OUT, TURN, disc, oval, poly, shine } from './kitParts';

/** A plain glossy ball: snowballs, cannonballs, lights. */
export const ball: Thing = ({ g, r, colour }) => {
  disc(g, 0, 0, r, colour);
  shine(g, r);
};

/** A football: cream with dark patches. */
export const football: Thing = ({ g, r }) => {
  const PATCHES = 5;
  disc(g, 0, 0, r, COLOUR.cloud);
  g.fillStyle(INK, 1);
  g.fillCircle(0, 0, r * 0.3);
  for (let k = 0; k < PATCHES; k++) {
    const a = (k / PATCHES) * TURN;
    g.fillCircle(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, r * 0.2);
  }
};

/** A beach ball in six wedges of the gun's two colours and cream. */
export const beachball: Thing = ({ g, r, colour, accent }) => {
  const WEDGES = 6;
  const tones = [colour, COLOUR.cloud, accent];
  g.fillStyle(INK, 1);
  g.fillCircle(0, 0, r + OUT);
  for (let k = 0; k < WEDGES; k++) {
    g.fillStyle(tones[k % tones.length] as number, 1);
    g.beginPath();
    g.slice(0, 0, r, (k / WEDGES) * TURN, ((k + 1) / WEDGES) * TURN);
    g.fillPath();
  }
  g.fillStyle(COLOUR.cloud, 1);
  g.fillCircle(0, 0, r * 0.2);
};

/** A cricket ball: glossy, with a stitched seam. */
export const seamball: Thing = ({ g, r, colour, accent }) => {
  disc(g, 0, 0, r, colour);
  g.lineStyle(DETAIL_PX, accent, 1);
  g.beginPath();
  g.arc(-r * 1.3, 0, r * 1.25, -0.6, 0.6);
  g.strokePath();
  g.beginPath();
  g.arc(r * 1.3, 0, r * 1.25, Math.PI - 0.6, Math.PI + 0.6);
  g.strokePath();
  shine(g, r);
};

/** A bowling ball with its three finger holes. */
export const holeball: Thing = ({ g, r, colour }) => {
  disc(g, 0, 0, r, colour);
  shine(g, r);
  g.fillStyle(INK, 1);
  g.fillCircle(r * 0.2, -r * 0.3, r * 0.14);
  g.fillCircle(r * 0.5, -r * 0.02, r * 0.14);
  g.fillCircle(r * 0.18, r * 0.08, r * 0.14);
};

/** A little jack-o'-lantern. */
export const pumpkin: Thing = ({ g, r, colour, accent }) => {
  g.fillStyle(accent, 1);
  g.fillRect(-r * 0.14, -r * 1.3, r * 0.28, r * 0.5);
  oval(g, 0, 0, r * 1.15, r, shade(colour, 0.85));
  g.fillStyle(colour, 1);
  g.fillEllipse(0, 0, r * 1.3, r * 2);
  g.fillStyle(INK, 1);
  g.fillTriangle(-r * 0.5, -r * 0.1, -r * 0.2, -r * 0.1, -r * 0.35, -r * 0.45);
  g.fillTriangle(r * 0.5, -r * 0.1, r * 0.2, -r * 0.1, r * 0.35, -r * 0.45);
  g.fillEllipse(0, r * 0.4, r * 0.9, r * 0.28);
};

/** A round cactus with a flower on top. */
export const cactus: Thing = ({ g, r, colour, accent }) => {
  const SPINES = 8;
  g.lineStyle(DETAIL_PX, INK, 1);
  for (let k = 0; k < SPINES; k++) {
    const a = (k / SPINES) * TURN;
    g.lineBetween(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45);
  }
  disc(g, 0, 0, r, colour);
  g.lineStyle(DETAIL_PX, shade(colour, 0.7), 1);
  g.lineBetween(0, -r * 0.8, 0, r * 0.8);
  disc(g, 0, -r * 0.95, r * 0.3, accent);
};

/** A space rock with glowing cracks. */
export const rock: Thing = ({ g, r, colour, accent, seq }) => {
  const CORNERS = 8;
  const flat: number[] = [];
  for (let k = 0; k < CORNERS; k++) {
    const a = (k / CORNERS) * TURN;
    const reach = 0.8 + 0.3 * hash01(seq, k);
    flat.push(Math.cos(a) * reach, Math.sin(a) * reach);
  }
  poly(g, r, flat, colour);
  g.lineStyle(DETAIL_PX + 1, accent, 1);
  g.lineBetween(-r * 0.5, -r * 0.2, 0, r * 0.1);
  g.lineBetween(0, r * 0.1, r * 0.4, -r * 0.3);
  g.lineBetween(0, r * 0.1, r * 0.1, r * 0.55);
};

/** A coconut: brown, hairy, with its three eyes. */
export const coconut: Thing = ({ g, r, colour }) => {
  disc(g, 0, 0, r, colour);
  g.fillStyle(shade(colour, 0.45), 1);
  g.fillCircle(r * 0.35, -r * 0.2, r * 0.13);
  g.fillCircle(r * 0.55, r * 0.15, r * 0.13);
  g.fillCircle(r * 0.2, r * 0.25, r * 0.13);
  shine(g, r);
};

/** A tyre with a bright hub. */
export const wheel: Thing = ({ g, r, colour, accent }) => {
  const SPOKES = 3;
  g.fillStyle(INK, 1);
  g.fillCircle(0, 0, r + OUT);
  g.fillStyle(colour, 1);
  g.fillCircle(0, 0, r * 0.62);
  g.lineStyle(DETAIL_PX + 0.5, INK, 1);
  for (let k = 0; k < SPOKES; k++) {
    const a = (k / SPOKES) * Math.PI;
    g.lineBetween(
      -Math.cos(a) * r * 0.6,
      -Math.sin(a) * r * 0.6,
      Math.cos(a) * r * 0.6,
      Math.sin(a) * r * 0.6,
    );
  }
  g.fillStyle(accent, 1);
  g.fillCircle(0, 0, r * 0.22);
};

/** A loop: a lasso ring, a hoop of light. */
export const ring: Thing = ({ g, r, colour }) => {
  g.lineStyle(r * 0.42 + OUT * 2, INK, 1);
  g.strokeCircle(0, 0, r);
  g.lineStyle(r * 0.42, colour, 1);
  g.strokeCircle(0, 0, r);
};

/** A swirl of light seen edge on: three nested hoops in the gun's two colours. */
export const vortex: Thing = ({ g, r, colour, accent }) => {
  const HOOPS = 3;
  for (let k = 0; k < HOOPS; k++) {
    const size = 1 - k * 0.28;
    g.lineStyle(r * 0.24, k % 2 === 0 ? colour : accent, 1 - k * 0.2);
    g.strokeEllipse(0, 0, r * 1.1 * size, r * 2.2 * size);
  }
};

/** A flying saucer with a glass dome and three lights. */
export const saucer: Thing = ({ g, r, colour, accent }) => {
  disc(g, 0, -r * 0.3, r * 0.6, accent);
  oval(g, 0, 0, r * 1.5, r * 0.5, colour);
  g.fillStyle(COLOUR.cloud, 1);
  for (const x of [-0.8, 0, 0.8]) g.fillCircle(x * r, r * 0.08, r * 0.14);
};

/** A puff of steam or cloud. */
export const cloud: Thing = ({ g, r, colour }) => {
  const puffs: readonly (readonly [number, number, number])[] = [
    [-0.65, 0.2, 0.55],
    [0, -0.25, 0.8],
    [0.7, 0.2, 0.5],
  ];
  g.fillStyle(shade(colour, 0.65), 1);
  for (const [x, y, size] of puffs) g.fillCircle(x * r, y * r, size * r + OUT);
  g.fillStyle(colour, 1);
  for (const [x, y, size] of puffs) g.fillCircle(x * r, y * r, size * r);
};

/** A snowflake: three crossing arms. */
export const snowflake: Thing = ({ g, r, colour }) => {
  const ARMS = 3;
  for (const [width, tone] of [
    [DETAIL_PX + OUT, INK],
    [DETAIL_PX + 0.6, colour],
  ] as const) {
    g.lineStyle(width, tone, 1);
    for (let k = 0; k < ARMS; k++) {
      const a = (k / ARMS) * Math.PI;
      g.lineBetween(-Math.cos(a) * r, -Math.sin(a) * r, Math.cos(a) * r, Math.sin(a) * r);
    }
  }
};

/** An ice cube. */
export const cube: Thing = ({ g, r, colour }) => {
  poly(g, r, [-0.8, -0.8, 0.8, -0.8, 0.8, 0.8, -0.8, 0.8], colour);
  g.lineStyle(DETAIL_PX, COLOUR.cloud, 0.8);
  g.lineBetween(-r * 0.45, -r * 0.45, r * 0.1, -r * 0.45);
  g.lineBetween(-r * 0.45, -r * 0.45, -r * 0.45, r * 0.1);
};
