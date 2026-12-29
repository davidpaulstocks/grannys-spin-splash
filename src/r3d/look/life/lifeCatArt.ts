/** Marmalade asleep, curled, and the same with one eye open: painted once into canvases (nothing to download), Ink outline, flat fills. */

import { CanvasTexture, SRGBColorSpace } from 'three';

import { INK } from './life.data';
import { CAT } from './lifeCat.data';

function paint(eye: boolean): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 80;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d canvas');
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.lineWidth = 3;
  g.strokeStyle = INK;
  const blob = (x: number, y: number, rx: number, ry: number, fill: string, rot = 0): void => {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  };
  // The tail curls round the front, the body is a loaf, the head rests on her paws.
  blob(98, 60, 20, 9, CAT.stripe, -0.2);
  blob(60, 50, 46, 26, CAT.fur);
  blob(60, 64, 32, 10, CAT.belly);
  g.strokeStyle = CAT.stripe;
  g.lineWidth = 4;
  for (const x of [44, 58, 72]) {
    g.beginPath();
    g.moveTo(x, 28);
    g.lineTo(x - 4, 40);
    g.stroke();
  }
  g.strokeStyle = INK;
  g.lineWidth = 3;
  blob(30, 52, 21, 18, CAT.fur);
  for (const s of [-1, 1]) {
    g.fillStyle = CAT.fur;
    g.beginPath();
    g.moveTo(30 + s * 5, 38);
    g.lineTo(30 + s * 18, 26);
    g.lineTo(30 + s * 19, 42);
    g.closePath();
    g.fill();
    g.stroke();
  }
  // Eyes: two shut lines, or one still shut and one open (a gentle round eye).
  g.lineWidth = 2.6;
  g.beginPath();
  g.arc(22, 52, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  g.stroke();
  if (eye) {
    g.fillStyle = '#fff6c2';
    g.beginPath();
    g.ellipse(38, 51, 4.5, 4, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = INK;
    g.beginPath();
    g.ellipse(38, 52, 1.7, 3, 0, 0, Math.PI * 2);
    g.fill();
  } else {
    g.beginPath();
    g.arc(38, 52, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
  }
  g.fillStyle = '#f08a8a';
  g.beginPath();
  g.arc(30, 59, 2, 0, Math.PI * 2);
  g.fill();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export const catAsleep = (): CanvasTexture => paint(false);
export const catOneEye = (): CanvasTexture => paint(true);
