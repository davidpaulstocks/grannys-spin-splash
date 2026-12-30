/** Paints the Disco's pictures on canvases at load: the atlas of props, the dance floor's tiles, the curtained wall, and the small pictures of its life (the ball's mirrors, its shade, the flecks it throws). */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture } from 'three';

import { glow, rrPath, seeded, shade, type Ctx } from '../toyshop/toyDraw';
import * as P from './discoProps';
import { DC, DISCO_BOXES, DISCO_FLOOR, DISCO_LIFE, DISCO_SIZE, DISCO_WALL, type DiscoProp } from './disco.data';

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

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;
const PAINTERS: Readonly<Record<DiscoProp, Draw>> = {
  stack_a: (c, x, y, w, h) => P.stack(c, x, y, w, h, 0),
  stack_b: (c, x, y, w, h) => P.stack(c, x, y, w, h, 1),
  stack_c: (c, x, y, w, h) => P.stack(c, x, y, w, h, 2),
  booth: P.booth,
  star: P.neonStar,
  truss: P.truss,
  bunting: P.starString,
  jukebox: P.jukebox,
  tower: P.tower,
  table: P.table,
  record: P.record,
  pool: P.pool,
  crate: P.crate,
  amp: P.amp,
};

/** Every prop, painted into its box. `scale` 1 is full size; a weak phone gets less. */
export function bakeDiscoAtlas(scale: number): Texture {
  const { c, g } = canvasOf(Math.round(DISCO_SIZE.w * scale), Math.round(DISCO_SIZE.h * scale));
  g.scale(scale, scale);
  const pad = 6;
  for (const k of Object.keys(DISCO_BOXES) as DiscoProp[]) {
    const [x, y, w, h] = DISCO_BOXES[k];
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    PAINTERS[k](g, x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  }
  return textureOf(c, false, false);
}

/** The floor's own colours, tile by tile: quiet violets and blues, each lit from under. */
const TILES = ['#7a5fc4', '#4a72bd', '#a5539f', '#6450b4', '#3f8aa8', '#8a55b8', '#5a5cc0', '#b05a86'] as const;

/** A piece of dance floor: glass tiles in a dark frame, each with its light under it. */
export function bakeDanceFloor(scale: number): Texture {
  const px = Math.round(DISCO_FLOOR.px * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const n = DISCO_FLOOR.tiles;
  const s = DISCO_FLOOR.px / n;
  g.fillStyle = '#2c2358';
  g.fillRect(0, 0, DISCO_FLOOR.px, DISCO_FLOOR.px);
  for (let r = 0; r < n; r++)
    for (let k = 0; k < n; k++) {
      const col = TILES[(r * 3 + k * 5 + (r * k) % 3) % TILES.length] ?? TILES[0];
      const x = k * s + 5;
      const y = r * s + 5;
      const w = s - 10;
      const f = g.createRadialGradient(x + w / 2, y + w / 2, 4, x + w / 2, y + w / 2, w * 0.72);
      f.addColorStop(0, shade(col, 1.3));
      f.addColorStop(1, shade(col, 0.86));
      rrPath(g, x, y, w, w, 9);
      g.fillStyle = f;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = 'rgba(190,170,255,0.35)';
      g.stroke();
      // A shine across the glass.
      g.beginPath();
      g.moveTo(x + w * 0.12, y + w * 0.5);
      g.lineTo(x + w * 0.5, y + w * 0.12);
      g.lineTo(x + w * 0.66, y + w * 0.12);
      g.lineTo(x + w * 0.12, y + w * 0.66);
      g.closePath();
      g.fillStyle = 'rgba(255,255,255,0.09)';
      g.fill();
    }
  return textureOf(c, true, true);
}

/** The wall: a violet curtain in folds over a skirting with one line of pink light. The top 0.78 is curtain. */
export function bakeCurtain(scale: number): Texture {
  const { w, h, folds } = DISCO_WALL;
  const { c, g } = canvasOf(Math.round(w * scale), Math.round(h * scale));
  g.scale(scale, scale);
  const foot = h * 0.78;
  const f = w / folds;
  for (let i = 0; i < folds; i++) {
    const l = g.createLinearGradient(i * f, 0, (i + 1) * f, 0);
    l.addColorStop(0, DC.wallDark);
    l.addColorStop(0.4, DC.wallLight);
    l.addColorStop(0.7, DC.wall);
    l.addColorStop(1, DC.wallDark);
    g.fillStyle = l;
    g.fillRect(i * f, 0, f + 1, foot);
  }
  const d = g.createLinearGradient(0, 0, 0, foot);
  d.addColorStop(0, 'rgba(16,10,44,0.45)');
  d.addColorStop(1, 'rgba(16,10,44,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, w, foot);
  g.fillStyle = shade(DC.pink, 0.9);
  g.fillRect(0, foot, w, 6);
  g.fillStyle = '#2a2156';
  g.fillRect(0, foot + 6, w, h - foot - 6);
  return textureOf(c, true, false);
}

/** The mirror ball's skin, wrapped round a real sphere. */
export function ballSkin(): Texture {
  const { c, g } = canvasOf(256, 128);
  const r = seeded(4);
  const [cols, rows] = [20, 10];
  g.fillStyle = '#6d74a0';
  g.fillRect(0, 0, 256, 128);
  const tint = ['#ffd0ea', '#c4ecff', '#fff0c0'];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const v = 150 + Math.floor(r() * 105);
      g.fillStyle = r() < 0.14 ? (tint[Math.floor(r() * 3)] ?? '#fff') : `rgb(${v - 12},${v - 6},${Math.min(255, v + 10)})`;
      g.fillRect((x * 256) / cols + 1, (y * 128) / rows + 1, 256 / cols - 2, 128 / rows - 2);
    }
  const t = textureOf(c, true, false);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** What falls on the ball and does not turn with it: its shaded side and its shine. */
export function ballShade(): Texture {
  const { c, g } = canvasOf(128, 128);
  g.beginPath();
  g.arc(64, 64, 62, 0, Math.PI * 2);
  g.clip();
  const f = g.createRadialGradient(44, 40, 8, 64, 64, 66);
  f.addColorStop(0, 'rgba(255,255,255,0.75)');
  f.addColorStop(0.3, 'rgba(255,255,255,0.05)');
  f.addColorStop(0.62, 'rgba(40,24,90,0.12)');
  f.addColorStop(1, 'rgba(30,18,74,0.78)');
  g.fillStyle = f;
  g.fillRect(0, 0, 128, 128);
  const t = textureOf(c, false, false);
  t.flipY = true;
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** The flecks of light the ball throws: soft little squares, white and club colours, on black (added to what is behind). */
export function flecks(): Texture {
  const px = DISCO_LIFE.flecks.px;
  const { c, g } = canvasOf(px, px);
  g.fillStyle = '#000';
  g.fillRect(0, 0, px, px);
  const r = seeded(12);
  const tint = ['255,255,255', '255,160,215', '150,225,255', '255,230,160'];
  for (let i = 0; i < DISCO_LIFE.flecks.n; i++) {
    const size = 5 + r() * 7;
    glow(g, 14 + r() * (px - 28), 14 + r() * (px - 28), size, tint[i % tint.length] ?? '255,255,255', 0.5 + r() * 0.5);
  }
  const t = textureOf(c, true, true);
  t.colorSpace = SRGBColorSpace;
  return t;
}
