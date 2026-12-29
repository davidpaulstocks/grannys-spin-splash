/** Paints the Toy Shop's three pictures on canvases at load: the atlas of props, the floor's planks and the wall's paper and panelling. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, Texture } from 'three';

import { INK, rrPath, seeded, type Ctx } from './toyDraw';
import { beam, bunting, lights, shelf, windowPane } from './toyProps1';
import * as P from './toyProps2';
import { TOY_BOXES, TOY_FLOOR, TOY_SIZE, TOY_WALL } from './toyshop.data';

function canvasOf(w: number, h: number): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d canvas');
  return { c, g };
}

function textureOf(c: HTMLCanvasElement, repeatX: boolean, repeatY: boolean): Texture {
  const t = new Texture(c);
  t.colorSpace = NoColorSpace;
  t.flipY = false;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  if (repeatX) t.wrapS = RepeatWrapping;
  if (repeatY) t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Every prop, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeToyAtlas(scale: number): Texture {
  const { c, g } = canvasOf(Math.round(TOY_SIZE.w * scale), Math.round(TOY_SIZE.h * scale));
  g.scale(scale, scale);
  const at = <K extends keyof typeof TOY_BOXES>(k: K): readonly [number, number, number, number] => TOY_BOXES[k];
  const pad = 6;
  const run = (k: keyof typeof TOY_BOXES, draw: (x: number, y: number, w: number, h: number) => void): void => {
    const [x, y, w, h] = at(k);
    g.save();
    draw(x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  };
  run('shelf_a', (x, y, w, h) => shelf(g, x, y + 8, w, h - 8, 11));
  run('shelf_b', (x, y, w, h) => shelf(g, x, y + 8, w, h - 8, 47));
  run('window', (x, y, w, h) => windowPane(g, x, y, w, h));
  run('bunting', (x, y, w, h) => bunting(g, x, y, w, h));
  run('lights', (x, y, w, h) => lights(g, x, y, w, h));
  run('beam', (x, y, w, h) => beam(g, x, y, w, h));
  run('blocks', (x, y, w, h) => P.blocks(g, x, y, w, h));
  run('horse', (x, y, w, h) => P.horse(g, x, y, w, h));
  run('teddy', (x, y, w, h) => P.teddy(g, x, y, w, h));
  run('presents', (x, y, w, h) => P.presents(g, x, y, w, h));
  run('balloons', (x, y, w, h) => P.balloons(g, x, y, w, h));
  run('ball', (x, y, w) => P.beachBall(g, x, y, w));
  run('top', (x, y, w, h) => P.top(g, x, y, w, h));
  run('drum', (x, y, w, h) => P.drum(g, x, y, w, h));
  run('train', (x, y, w, h) => P.train(g, x, y, w, h));
  run('brick', (x, y, w, h) => P.brick(g, x, y, w, h));
  run('track', (x, y, w, h) => P.track(g, x, y, w, h));
  run('rug', (x, y, w, h) => P.rug(g, x, y, w, h));
  run('jack', (x, y, w, h) => P.jack(g, x, y, w, h));
  run('mobile', (x, y, w) => P.mobile(g, x, y, w));
  run('soldier', (x, y, w, h) => P.soldier(g, x, y, w, h));
  return textureOf(c, false, false);
}

const PLANKS = ['#caa070', '#bd9366', '#d2a977', '#b88d62', '#c79c6d', '#cfa675'] as const;

/** A tile of floorboards running toward the eye. */
export function bakeFloor(scale: number): Texture {
  const px = Math.round(TOY_FLOOR.tilePx * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const t = TOY_FLOOR.tilePx;
  const w = t / TOY_FLOOR.planks;
  const r = seeded(5);
  for (let i = 0; i < TOY_FLOOR.planks; i++) {
    const x = i * w;
    g.fillStyle = PLANKS[i % PLANKS.length] ?? '#d6a25c';
    g.fillRect(x, 0, w, t);
    // Grain, and where a board's end meets the next.
    g.strokeStyle = 'rgba(120,70,30,0.2)';
    g.lineWidth = 1.4;
    for (let k = 0; k < 5; k++) {
      const gx = x + 4 + r() * (w - 8);
      g.beginPath();
      g.moveTo(gx, 0);
      g.bezierCurveTo(gx + 5, t * 0.3, gx - 5, t * 0.7, gx + 2, t);
      g.stroke();
    }
    const end = t * (0.25 + r() * 0.5);
    g.fillStyle = 'rgba(90,50,20,0.55)';
    g.fillRect(x, end, w, 2.4);
    g.fillStyle = 'rgba(90,50,20,0.7)';
    for (const ny of [end + 8, end - 8]) for (const nx of [x + 6, x + w - 6]) g.fillRect(nx - 1, ny, 2.4, 2.4);
    g.fillStyle = 'rgba(70,38,16,0.75)';
    g.fillRect(x, 0, 2.6, t);
  }
  return textureOf(c, true, true);
}

/** The wall: pastel paper in stripes with small stars, then a panelled wooden dado under a rail. The top 0.72 is paper, the rest wood. */
export function bakeWall(scale: number): Texture {
  const w = TOY_WALL.tilePx * 2;
  const h = 256;
  const { c, g } = canvasOf(Math.round(w * scale), Math.round(h * scale));
  g.scale(scale, scale);
  const paper = h * 0.72;
  const n = TOY_WALL.stripes * 2;
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? '#f7dfd4' : '#fbeed6';
    g.fillRect((i * w) / n, 0, w / n + 1, paper);
  }
  g.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < n; i++) g.fillRect((i * w) / n, 0, 1.6, paper);
  const r = seeded(9);
  for (let i = 0; i < 18; i++) {
    const sx = r() * w;
    const sy = 10 + r() * (paper - 30);
    g.fillStyle = i % 3 ? 'rgba(235,150,170,0.55)' : 'rgba(110,180,225,0.5)';
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (Math.PI * k) / 5 - Math.PI / 2;
      const rr = k % 2 ? 3 : 6.5;
      g.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
    }
    g.fill();
  }
  // The chair rail, then panels.
  g.fillStyle = '#b57a46';
  g.fillRect(0, paper, w, 8);
  g.fillStyle = INK;
  g.fillRect(0, paper + 8, w, 2);
  g.fillStyle = '#d29a5c';
  g.fillRect(0, paper + 10, w, h - paper - 10);
  const pw = w / 4;
  for (let i = 0; i < 4; i++) {
    rrPath(g, i * pw + 10, paper + 22, pw - 20, h - paper - 34, 4);
    g.fillStyle = '#c4894d';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(70,38,16,0.7)';
    g.stroke();
  }
  return textureOf(c, true, false);
}
