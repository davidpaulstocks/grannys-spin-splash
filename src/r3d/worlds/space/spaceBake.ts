/** Paints the pictures of the Space Station's stage on canvases at load (nothing is downloaded): the night sky, the moon dust of its ground and the sheet of things. */

import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, Texture } from 'three';

import { seeded, type Ctx } from '../toyshop/toyDraw';
import { BOXES, GROUND, SHEET, type SpaceProp } from './space.data';
import * as B from './spacePaintBase';
import * as S from './spacePaintSky';

export const SKY_PX = 1024;
/** The nebula's middle and how far it climbs across, px of the sky's picture. */
const NEBULA = { y: 330, rise: 150 } as const;

function canvasOf(w: number, h: number): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d canvas');
  return { c, g };
}

function textureOf(c: HTMLCanvasElement, repeat: boolean): Texture {
  const t = new Texture(c);
  t.colorSpace = NoColorSpace;
  t.flipY = false;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;
const DRAWS: Readonly<Record<SpaceProp, Draw>> = {
  earth: S.earth,
  planet: S.planet,
  hills: S.hills,
  ridge: S.ridge,
  station: S.station,
  asteroid_a: S.asteroidA,
  asteroid_b: S.asteroidB,
  star: S.star,
  streak: S.streak,
  glow: S.glow,
  beam: S.beam,
  rocket: B.rocket,
  gantry: B.gantry,
  mast: B.mast,
  dome: B.dome,
  dish: B.dish,
  legs: B.legs,
  console: B.desk,
  screen_a: B.screenA,
  screen_b: B.screenB,
  crate: B.crate,
  flag: B.flag,
  rover: B.rover,
  crystal: B.crystal,
  rock: B.rock,
  lamp: B.lamp,
  plate: B.plate,
  crater: B.crater,
  pebbles: B.pebbles,
  prints: B.prints,
};
/** Strips that meet their neighbours edge to edge, and lights that fade by themselves, are painted to the box's very sides. */
const EDGE: ReadonlySet<SpaceProp> = new Set(['hills', 'ridge', 'plate', 'glow', 'beam', 'earth', 'star']);

let sheet: Texture | null = null;

/** Every thing, painted into its box, once: the still stage and what moves on it share it. `scale` 1 is full size; a weak phone gets less. */
export function sheetOf(scale: number): Texture {
  if (sheet) return sheet;
  const { c, g } = canvasOf(Math.round(SHEET.w * scale), Math.round(SHEET.h * scale));
  g.scale(scale, scale);
  for (const id of Object.keys(BOXES) as SpaceProp[]) {
    const [x, y, w, h] = BOXES[id];
    const pad = EDGE.has(id) ? 0 : 6;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    DRAWS[id](g, x + pad, y + pad, w - pad * 2, h - pad * 2);
    g.restore();
  }
  sheet = textureOf(c, false);
  return sheet;
}

/** One tile of the ground: lilac dust in soft swells, little pits and grains, meeting itself at the edges. */
export function bakeGround(scale: number): Texture {
  const t = GROUND.tilePx;
  const { c, g } = canvasOf(Math.round(t * scale), Math.round(t * scale));
  g.scale(scale, scale);
  g.fillStyle = '#a79bd4';
  g.fillRect(0, 0, t, t);
  const r = seeded(17);
  /** Draws one thing again over each edge it crosses. */
  const wrapped = (x: number, y: number, d: number, draw: (px: number, py: number) => void): void => {
    for (const dx of [-t, 0, t]) for (const dy of [-t, 0, t]) if (x + dx > -d && x + dx < t + d && y + dy > -d && y + dy < t + d) draw(x + dx, y + dy);
  };
  for (let i = 0; i < 26; i++) {
    const [x, y, d] = [r() * t, r() * t, 40 + r() * 70];
    const col = i % 2 ? '222,212,250' : '124,108,184';
    wrapped(x, y, d, (px, py) => {
      const q = g.createRadialGradient(px, py, 0, px, py, d);
      q.addColorStop(0, `rgba(${col},0.3)`);
      q.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = q;
      g.fillRect(px - d, py - d, d * 2, d * 2);
    });
  }
  for (let i = 0; i < 22; i++) {
    const [x, y, d] = [r() * t, r() * t, 4 + r() * r() * 17];
    wrapped(x, y, d * 1.4, (px, py) => {
      for (const [k, o, col] of [[1.24, 0, 'rgba(232,224,255,0.6)'], [1, 0.06, 'rgba(112,96,174,0.75)'], [0.74, 0.2, 'rgba(146,132,202,0.9)']] as const) {
        g.fillStyle = col;
        g.beginPath();
        g.arc(px + d * o, py + d * o, d * k, 0, Math.PI * 2);
        g.fill();
      }
    });
  }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(240,234,255,0.45)' : 'rgba(96,80,160,0.35)';
    g.fillRect(r() * t, r() * t, 2, 2);
  }
  return textureOf(c, true);
}

/** The night: near black at the top, violet and magenta low down, a river of coloured gas across it and stars of every size. */
export function bakeSky(scale: number): Texture {
  const px = Math.round(SKY_PX * scale);
  const { c, g } = canvasOf(px, px);
  g.scale(scale, scale);
  const down = g.createLinearGradient(0, 0, 0, SKY_PX);
  for (const [k, col] of [[0, '#17104a'], [0.2, '#231566'], [0.34, '#331a80'], [0.44, '#6a2ca6'], [0.54, '#d85cc4'], [1, '#d85cc4']] as const) down.addColorStop(k, col);
  g.fillStyle = down;
  g.fillRect(0, 0, SKY_PX, SKY_PX);
  const r = seeded(63);
  // The nebula: cloud on cloud of soft light along a line that rises to the right.
  g.globalCompositeOperation = 'lighter';
  const gas = ['255,80,150', '255,120,110', '230,80,230', '120,90,255', '60,170,255', '50,220,220'];
  for (let i = 0; i < 260; i++) {
    const k = r();
    const wide = 1 - Math.abs(k * 2 - 1) * 0.4;
    const y = NEBULA.y - (k - 0.5) * NEBULA.rise + Math.sin(k * 9) * 26 + (r() + r() - 1) * 105 * wide;
    const x = k * SKY_PX * 1.1 - 50;
    const d = 26 + r() * 74;
    const q = g.createRadialGradient(x, y, 0, x, y, d);
    // Rose at one end, teal at the other, violet and gold where they meet.
    const hue = Math.floor(Math.max(0, Math.min(0.999, k + (r() - 0.5) * 0.5)) * gas.length);
    q.addColorStop(0, `rgba(${gas[hue] ?? gas[0]},0.34)`);
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(x - d, y - d, d * 2, d * 2);
  }
  g.globalCompositeOperation = 'source-over';
  // Dust in front of it, dark, along its spine.
  for (let i = 0; i < 46; i++) {
    const k = r();
    const [x, y, d] = [k * SKY_PX, NEBULA.y + 8 - (k - 0.5) * NEBULA.rise + Math.sin(k * 9) * 26 + (r() - 0.5) * 54, 14 + r() * 34];
    const q = g.createRadialGradient(x, y, 0, x, y, d);
    q.addColorStop(0, 'rgba(30,12,80,0.34)');
    q.addColorStop(1, 'rgba(30,12,80,0)');
    g.fillStyle = q;
    g.fillRect(x - d, y - d, d * 2, d * 2);
  }
  for (let i = 0; i < 520; i++) {
    const big = r() ** 6;
    g.fillStyle = `rgba(${r() < 0.7 ? '255,255,255' : r() < 0.5 ? '255,226,160' : '160,226,255'},${(0.4 + r() * 0.6).toFixed(2)})`;
    g.beginPath();
    g.arc(r() * SKY_PX, r() * 620, 0.7 + big * 2.6, 0, Math.PI * 2);
    g.fill();
  }
  return textureOf(c, false);
}
