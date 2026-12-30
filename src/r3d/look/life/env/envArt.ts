/** The drifters' pictures, painted once into small canvases: a balloon on its string and a bird as a gull's flat M. */

import { CanvasTexture, SRGBColorSpace } from 'three';

import { INK } from '../life.data';

function make(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d canvas');
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.lineWidth = 3;
  g.strokeStyle = INK;
  draw(g);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** A balloon: an oval with a knot, a highlight and a curling string (aspect 2 wide to 3 tall). */
export function balloon(colour: string): CanvasTexture {
  return make(64, 96, (g) => {
    g.beginPath();
    g.moveTo(32, 62);
    g.bezierCurveTo(26, 74, 40, 80, 32, 92);
    g.stroke();
    g.beginPath();
    g.ellipse(32, 30, 22, 27, 0, 0, Math.PI * 2);
    g.fillStyle = colour;
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(28, 58);
    g.lineTo(36, 58);
    g.lineTo(32, 64);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(23, 20, 5, 9, 0.5, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.fill();
  });
}

/** A bird with its wings up in a shallow M (aspect 2 wide to 1 tall); the flap squashes it. */
export function bird(colour: string): CanvasTexture {
  return make(96, 48, (g) => {
    g.beginPath();
    g.moveTo(4, 22);
    g.quadraticCurveTo(22, 2, 48, 30);
    g.quadraticCurveTo(74, 2, 92, 22);
    g.quadraticCurveTo(74, 14, 48, 40);
    g.quadraticCurveTo(22, 14, 4, 22);
    g.fillStyle = colour;
    g.fill();
    g.stroke();
  });
}
