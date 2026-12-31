/** Paints the Cricket Pitch's pictures on canvases at load (nothing is downloaded): the afternoon sky, the mown green, the sheet of things and the small friends. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, Texture } from 'three';

import { ball, INK, oval, poly, seeded, stroke, type Ctx } from '../toyshop/toyDraw';
import * as P from './cricketProps';
import * as T from './cricketTrees';
import { BOXES, GREEN, SHEET, type CricketProp } from './cricket.data';

export const SKY_PX = 512;

function canvasOf(w: number, h: number): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d canvas');
  return { c, g };
}

function textureOf(c: HTMLCanvasElement, repeat: boolean, flipY = false): Texture {
  const t = new Texture(c);
  t.colorSpace = NoColorSpace;
  t.flipY = flipY;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;
const DRAWS: Readonly<Record<CricketProp, Draw>> = {
  oak: T.oak,
  elm: T.elm,
  poplar: T.poplar,
  woods: T.woods,
  bush: T.bush,
  fence: T.fence,
  clock: T.clock,
  pav_front: P.pavFront,
  pav_side: P.pavSide,
  pav_roof: P.pavRoof,
  canopy: P.canopy,
  scoreboard: P.scoreboard,
  bunting: P.bunting,
  deckchair_a: (c, x, y, w, h) => P.deckchair(c, x, y, w, h, '#5b9fd8'),
  deckchair_b: (c, x, y, w, h) => P.deckchair(c, x, y, w, h, '#f27ba6'),
  tea: P.tea,
  roller: P.roller,
  basket: P.basket,
  bats: P.bats,
};
/** Strips and walls that must meet their neighbours edge to edge are painted to the box's very sides. */
const EDGE: ReadonlySet<CricketProp> = new Set(['woods', 'fence', 'pav_front', 'pav_side', 'pav_roof', 'canopy']);

/** Every thing, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeSheet(scale: number): Texture {
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as CricketProp[]) {
    const [x, y, w, h] = BOXES[id];
    const pad = EDGE.has(id) ? 0 : 6;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    DRAWS[id](g, x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  }
  return textureOf(c, false);
}

/** One tile of the green: a light and a dark band of cut grass, with the mower's nap and a daisy here and there. */
export function bakeGrass(scale: number): Texture {
  const t = GREEN.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  const r = seeded(17);
  for (const [i, col] of (['#b6dc80', '#8fc872'] as const).entries()) {
    g.fillStyle = col;
    g.fillRect((i * t) / 2, 0, t / 2, t);
  }
  for (let i = 0; i < 900; i++) {
    const x = r() * t;
    const y = r() * t;
    g.strokeStyle = r() < 0.5 ? 'rgba(250,255,190,0.25)' : 'rgba(60,120,60,0.17)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 3, y - 4 - r() * 6);
    g.stroke();
  }
  for (let i = 0; i < 5; i++) {
    g.fillStyle = 'rgba(255,255,245,0.85)';
    g.beginPath();
    g.arc(12 + r() * (t - 24), 12 + r() * (t - 24), 1.9, 0, Math.PI * 2);
    g.fill();
  }
  return textureOf(c, true);
}

/** The sky of a fine afternoon: soft blue going peach over the trees, fat lit clouds. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const sky = g.createLinearGradient(0, 0, 0, SKY_PX);
  sky.addColorStop(0, '#5fb4ee');
  sky.addColorStop(0.2, '#93d0f4');
  sky.addColorStop(0.36, '#cdeaf6');
  sky.addColorStop(0.46, '#fdeedd');
  sky.addColorStop(1, '#fdf1e0');
  g.fillStyle = sky;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const puff = (cx: number, cy: number, w: number): void => {
    for (const [dy, col] of [[7, 'rgba(236,196,176,0.75)'], [0, 'rgba(255,250,236,0.96)']] as const) {
      g.fillStyle = col;
      for (const [k, q] of [[-0.42, 0.13], [-0.2, 0.2], [0.04, 0.27], [0.27, 0.19], [0.46, 0.11]] as const) {
        g.beginPath();
        g.ellipse(cx + k * w, cy - q * w * 0.35 + dy, q * w, q * w * 0.62, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  };
  puff(120, 88, 84);
  puff(330, 60, 120);
  puff(440, 128, 74);
  puff(216, 150, 60);
  puff(40, 156, 66);
  return textureOf(c, false);
}

/** The small friends: a duck in side view with its feet one way or the other, and a butterfly with its wings open or shut. */
export function bakeFriend(what: 'duck' | 'duckling' | 'butterfly', step: 0 | 1): Texture {
  const { c, g } = canvasOf(96, 96);
  if (what === 'butterfly') {
    const open = step ? 0.45 : 1;
    for (const d of [-1, 1]) {
      oval(g, 48 + d * 20 * open, 36, 19 * open, 20, '#fffdf4', 3);
      oval(g, 48 + d * 15 * open, 60, 13 * open, 13, '#ffe9b0', 3);
    }
    stroke(g, [[48, 24], [48, 68]], INK, 5, false);
    return textureOf(c, false, true);
  }
  const baby = what === 'duckling';
  const body = baby ? '#ffd95a' : '#f6efe0';
  const swing = step ? 9 : -9;
  stroke(g, [[44, 70], [44 + swing, 88]], '#ff9a3d', 6);
  stroke(g, [[54, 70], [54 - swing, 88]], '#ff9a3d', 6);
  poly(g, [[8, 44], [30, 50], [24, 66]], body);
  oval(g, 46, 58, 29, 20, body);
  oval(g, 40, 57, 15, 10, baby ? '#f5bf3a' : '#dccfb8', 2.6);
  stroke(g, [[64, 50], [68, 34]], body, 17);
  ball(g, 68, 28, 14, body);
  poly(g, [[80, 24], [94, 30], [80, 34]], '#ff9a3d', 3);
  g.fillStyle = INK;
  g.beginPath();
  g.arc(72, 25, 2.8, 0, Math.PI * 2);
  g.fill();
  if (!baby) stroke(g, [[59, 42], [73, 44]], '#5b9fd8', 6, false);
  return textureOf(c, false, true);
}
