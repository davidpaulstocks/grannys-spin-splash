/**
 * The road's pictures, made once (never per-frame Graphics): a badge's paper plate and ring, a stone,
 * a dot, a dash of pencil road, a padlock, a gold record, the crown, the start flag, a stand-in bus,
 * and the small round faces of singers and villains. A face is drawn from its loaded picture onto a
 * canvas of the badge's own size, halving step by step: a 360 px picture shown at 40 px straight from
 * the graphics chip (which has no mipmaps here) would shimmer and lose its shape.
 */

import type Phaser from 'phaser';

import { RENDER_SCALE } from '../../../config';
import { bakeGraphics, bakeGraphicsRect, textureIsLive } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { ROAD_LOOK } from './progress.data';

export const ROAD_ART = {
  stone: 'road-stone',
  dot: 'road-dot',
  dash: 'road-dash',
  padlock: 'road-padlock',
  record: 'road-record',
  crown: 'road-crown',
  post: 'road-post',
  bus: 'road-bus',
  tag: 'road-tag',
} as const;

/** The size the record, padlock and crown are baked at (they are scaled to their place). */
export const ICON_PX = { record: 24, padlock: 16, crown: 30, tag: 50 } as const;

const plateKey = (d: number): string => `road-plate-${Math.round(d)}`;
const ringKey = (d: number): string => `road-ring-${Math.round(d)}`;

/** A badge's paper plate, `d` across (idempotent; the key is returned). */
export function bakePlate(scene: Phaser.Scene, d: number): string {
  const key = plateKey(d);
  const r = Math.round(d) / 2;
  bakeGraphics(scene, key, r + 4, (g) => {
    g.fillStyle(COLOUR.ink, 0.22).fillCircle(1.5, 2.5, r);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, r);
    g.fillStyle(ROAD_LOOK.paper, 1).fillCircle(0, 0, r - ROAD_LOOK.rim);
  });
  return key;
}

/** A ring round a badge `d` across, drawn white so it can be tinted (gold for the world being played). */
export function bakeRing(scene: Phaser.Scene, d: number): string {
  const key = ringKey(d);
  const r = Math.round(d) / 2 + ROAD_LOOK.ringW / 2 + 1;
  bakeGraphics(scene, key, r + ROAD_LOOK.ringW, (g) => {
    g.lineStyle(ROAD_LOOK.ringW, 0xffffff, 1).strokeCircle(0, 0, r);
  });
  return key;
}

function starPoints(r: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.46;
    pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr });
  }
  return pts;
}

/** The small shapes (idempotent). */
export function bakeRoadArt(scene: Phaser.Scene): void {
  // White inside an ink rim, so a tint colours the inside only.
  bakeGraphics(scene, ROAD_ART.stone, 7, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 5.5);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 3.8);
  });
  bakeGraphics(scene, ROAD_ART.dot, 5, (g) => {
    g.fillStyle(COLOUR.ink, 0.85).fillCircle(0, 0, 3.6);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 2.3);
  });
  bakeGraphicsRect(scene, ROAD_ART.dash, 5, 2.5, (g) => {
    g.fillStyle(0xffffff, 1).fillRoundedRect(-4.5, -1.5, 9, 3, 1.5);
  });
  const p = ICON_PX.padlock / 2;
  bakeGraphics(scene, ROAD_ART.padlock, p + 3, (g) => {
    g.lineStyle(3.5, COLOUR.ink, 1)
      .beginPath()
      .arc(0, -2, p * 0.5, Math.PI, 0)
      .strokePath();
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-p * 0.78, -3, p * 1.56, p * 1.25, 3);
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-p * 0.62, -1.6, p * 1.24, p * 0.98, 2);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, p * 0.32, 1.6);
  });
  const r = ICON_PX.record / 2;
  bakeGraphics(scene, ROAD_ART.record, r + 3, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, r + 1.5);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, r);
    g.lineStyle(1.2, 0xc98f12, 1)
      .strokeCircle(0, 0, r * 0.78)
      .strokeCircle(0, 0, r * 0.6);
    g.fillStyle(COLOUR.grannyPink, 1).fillCircle(0, 0, r * 0.36);
    g.fillStyle(0xfff3c4, 1).fillPoints(starPoints(r * 0.26), true);
    g.fillStyle(0xfff1b0, 0.75).fillEllipse(-r * 0.42, -r * 0.5, r * 0.5, r * 0.22);
  });
  const c = ICON_PX.crown / 2;
  bakeGraphicsRect(scene, ROAD_ART.crown, c + 3, c * 0.8 + 3, (g) => {
    const pts = [
      { x: -c, y: c * 0.55 },
      { x: -c, y: -c * 0.35 },
      { x: -c * 0.5, y: c * 0.05 },
      { x: 0, y: -c * 0.7 },
      { x: c * 0.5, y: c * 0.05 },
      { x: c, y: -c * 0.35 },
      { x: c, y: c * 0.55 },
    ];
    g.lineStyle(4, COLOUR.ink, 1).fillStyle(COLOUR.sunnyGold, 1);
    g.fillPoints(pts, true).strokePoints(pts, true);
    g.fillStyle(COLOUR.grannyPink, 1).fillCircle(0, c * 0.22, c * 0.16);
  });
  bakeGraphicsRect(scene, ROAD_ART.post, 9, 10, (g) => {
    g.lineStyle(2.5, COLOUR.ink, 1).lineBetween(-5, 9, -5, -9);
    g.fillStyle(COLOUR.grannyPink, 1).fillTriangle(-4, -9, 7, -5, -4, -1);
  });
  // Granny's bus from the side, nose to the right (the map card's is the painted one from above).
  bakeGraphicsRect(scene, ROAD_ART.bus, 18, 12, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-17, -10, 34, 17, 6);
    g.fillStyle(COLOUR.grannyPink, 1).fillRoundedRect(-15, -8.5, 30, 14, 5);
    g.fillStyle(0xffd2e6, 1).fillRect(-15, 1, 30, 2.5);
    g.fillStyle(ROAD_LOOK.paper, 1).fillRoundedRect(-12, -6, 6, 5, 1.5);
    g.fillRoundedRect(-4, -6, 6, 5, 1.5).fillRoundedRect(4, -6, 7, 5, 1.5);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(13.5, 1, 1.8);
    g.fillStyle(COLOUR.ink, 1).fillCircle(-8, 8, 4).fillCircle(8, 8, 4);
    g.fillStyle(COLOUR.softSlate, 1).fillCircle(-8, 8, 1.6).fillCircle(8, 8, 1.6);
  });
  const t = ICON_PX.tag / 2;
  bakeGraphics(scene, ROAD_ART.tag, t + 4, (g) => {
    g.fillStyle(COLOUR.ink, 0.2).fillCircle(1.5, 2.5, t);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, t);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, t - 2.5);
    g.fillStyle(ROAD_LOOK.paper, 1).fillCircle(0, 0, t - 6);
  });
}

/** How a face is drawn: in colour, or as an ink shadow (a place not reached yet). */
export type FaceLook = 'colour' | 'shadow';

export const faceKey = (src: string, look: FaceLook, px: number): string =>
  `road-face-${look}-${Math.round(px)}-${src}`;

type Drawable = CanvasImageSource & { width: number; height: number };

/** A picture shrunk by halves until it is within twice `w` x `h`, so the last step is a clean one. */
function halved(src: Drawable, w: number, h: number): Drawable {
  let cur: Drawable = src;
  while (cur.width > w * 2 && cur.height > h * 2) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(cur.width / 2));
    c.height = Math.max(1, Math.round(cur.height / 2));
    const ctx = c.getContext('2d');
    if (!ctx) return cur;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(cur, 0, 0, c.width, c.height);
    cur = c;
  }
  return cur;
}

/**
 * Draws picture `src` into a texture `px` logical px square, fitted whole and centred, as `look`.
 * Returns its key, or null while the picture has not arrived. Each face is made once a session.
 */
export function bakeFace(
  scene: Phaser.Scene,
  src: string,
  look: FaceLook,
  px: number,
): string | null {
  const key = faceKey(src, look, px);
  if (textureIsLive(scene, key)) return key;
  if (!textureIsLive(scene, src) || typeof document === 'undefined') return null;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const image = scene.textures.get(src).getSourceImage() as unknown as Drawable;
  if (!image || !image.width || !image.height) return null;
  const size = Math.max(4, Math.ceil(px * RENDER_SCALE));
  const tex = scene.textures.createCanvas(key, size, size);
  const ctx = tex?.getContext();
  if (!tex || !ctx) return null;
  const s = Math.min(size / image.width, size / image.height);
  const w = image.width * s;
  const h = image.height * s;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(halved(image, w, h), (size - w) / 2, (size - h) / 2, w, h);
  if (look === 'shadow') {
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#1F2138';
    ctx.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = 'source-over';
  }
  tex.refresh();
  return key;
}
