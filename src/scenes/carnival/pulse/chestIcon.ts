/**
 * The treasure chest every "surprise" icon is: the mystery chest drifting across and the medal's pictogram.
 * It is drawn in code at once (thick Ink outline, warm planks, brass bands, a gold lock, a glint), and when the
 * painted chest (`sprites/ui/chest_closed.webp`) has been fetched it is drawn over that, into the same
 * texture, so nothing on screen changes size or key. Baked once; never a per-frame shape.
 */

import type Phaser from 'phaser';

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { loadPictures } from '../../../utils/onDemandArt';
import { CHEST_ICON_ON, CHEST_ICON_PARAM, CHEST_PAINTED } from './chestIcon.data';

type Ctx = CanvasRenderingContext2D;
const INK = '#1F2138';
const WOOD = '#B5733A';
const WOOD_DARK = '#8A4F22';
const BRASS = '#FFC93C';
const BRASS_DEEP = '#E89A1E';

/** Whether the painted chest may be used (the switch, and `?chesticon=0` in a test build). */
export function chestIconOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = CHEST_ICON_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(CHEST_ICON_PARAM) === '0');
}

function band(c: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  c.fillStyle = BRASS;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
  c.stroke();
}

/** A four-point glint, `r` from its middle to a tip. */
export function glint(c: Ctx, x: number, y: number, r: number): void {
  c.fillStyle = 'rgba(255,255,245,0.95)';
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fill();
}

/** The code-drawn chest, `s` wide, centred at (cx, cy): a body, a domed lid, two brass bands, a gold lock, a glint. */
export function drawChest(c: Ctx, cx: number, cy: number, s: number): void {
  const w = s * 0.92;
  const x = cx - w / 2;
  const lidH = s * 0.36;
  const bodyH = s * 0.4;
  const top = cy - (lidH + bodyH) / 2;
  const lw = s * 0.05;
  c.lineWidth = lw;
  c.strokeStyle = INK;
  c.lineJoin = 'round';
  // Body: planks.
  c.fillStyle = WOOD;
  c.beginPath();
  c.roundRect(x, top + lidH, w, bodyH, s * 0.04);
  c.fill();
  c.stroke();
  c.lineWidth = lw * 0.5;
  c.strokeStyle = WOOD_DARK;
  for (const k of [0.34, 0.67]) {
    c.beginPath();
    c.moveTo(x + s * 0.03, top + lidH + bodyH * k);
    c.lineTo(x + w - s * 0.03, top + lidH + bodyH * k);
    c.stroke();
  }
  // Lid: a dome.
  c.lineWidth = lw;
  c.strokeStyle = INK;
  c.fillStyle = WOOD;
  c.beginPath();
  c.moveTo(x, top + lidH);
  c.quadraticCurveTo(x, top - lidH * 0.15, cx, top - lidH * 0.15);
  c.quadraticCurveTo(x + w, top - lidH * 0.15, x + w, top + lidH);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.beginPath();
  c.ellipse(cx - w * 0.2, top + lidH * 0.3, w * 0.22, lidH * 0.13, -0.2, 0, Math.PI * 2);
  c.fill();
  // Brass: a band across the lid and body at each end, and the rim between them.
  c.strokeStyle = INK;
  c.lineWidth = lw;
  band(c, x + w * 0.14, top + lidH * 0.02, w * 0.14, lidH + bodyH - lidH * 0.02, s * 0.03);
  band(c, x + w * 0.72, top + lidH * 0.02, w * 0.14, lidH + bodyH - lidH * 0.02, s * 0.03);
  band(c, x - s * 0.01, top + lidH - s * 0.05, w + s * 0.02, s * 0.1, s * 0.03);
  // The lock: a gold plate with a keyhole.
  const ly = top + lidH + s * 0.02;
  c.fillStyle = BRASS_DEEP;
  c.beginPath();
  c.roundRect(cx - s * 0.09, ly - s * 0.03, s * 0.18, s * 0.2, s * 0.04);
  c.fill();
  c.stroke();
  c.fillStyle = INK;
  c.beginPath();
  c.arc(cx, ly + s * 0.06, s * 0.03, 0, Math.PI * 2);
  c.fill();
  c.fillRect(cx - s * 0.012, ly + s * 0.06, s * 0.024, s * 0.07);
  glint(c, x + w * 0.82, top + lidH * 0.2, s * 0.12);
}

/**
 * When the painted chest is in (fetched now if it is not), draws it over the code-drawn one in texture `key`
 * (a `size` square canvas), `w` wide at (cx, cy). Nothing happens when the switch is off or the fetch fails.
 */
export function paintedChest(
  scene: Phaser.Scene,
  key: string,
  size: number,
  cx: number,
  cy: number,
  w: number,
): void {
  if (!chestIconOn()) return;
  const redraw = (): void => {
    if (
      !scene.sys.isActive() ||
      !scene.textures.exists(key) ||
      !scene.textures.exists(CHEST_PAINTED.key)
    )
      return;
    const tex = scene.textures.get(key) as Phaser.Textures.CanvasTexture;
    const src = scene.textures.get(CHEST_PAINTED.key).getSourceImage() as CanvasImageSource & {
      width: number;
      height: number;
    };
    const c = tex.getContext();
    c.clearRect(0, 0, size, size);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    const h = (w * src.height) / src.width;
    c.drawImage(src, cx - w / 2, cy - h / 2, w, h);
    glint(c, cx + w * 0.3, cy - h * 0.34, w * 0.11);
    tex.refresh();
  };
  loadPictures(scene, [CHEST_PAINTED], redraw);
}
