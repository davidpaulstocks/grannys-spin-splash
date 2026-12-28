/**
 * The water's painted pictures: the droplet, the splash ring, the crown and the stains of a water bomb and
 * the scraps of coloured paper that used to be droplets too. White and pale blue-greys, so the launcher's
 * colour tints them. Each takes the key of the flat shape it replaces and is painted before it, so the
 * old drawing finds its texture already there.
 */

import type Phaser from 'phaser';

import { PAINTED_STANDINS_ON } from './standins.data';
import {
  LINE,
  WATER,
  bead,
  blobPath,
  paintTexture,
  seeded,
  wash,
  type Ctx,
  type Pt,
} from './paintKit';

const PAPER_PREFIX = 'std_paper';
const PAPERS = 3;
/** The painted splash ring; the plain one stays for the marks that mean something (a weak spot, a warning). */
const RING_KEY = 'std_ring';

function ring(c: Ctx, r: number): void {
  const soft = c.createRadialGradient(0, 0, r * 0.62, 0, 0, r * 1.06);
  soft.addColorStop(0, 'rgba(255,255,255,0)');
  soft.addColorStop(0.8, 'rgba(255,255,255,0.3)');
  soft.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = soft;
  c.fillRect(-r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
  // The lip: a brush line that swells and thins as it goes round.
  const steps = 96;
  c.lineCap = 'butt';
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const press = 0.5 + 0.28 * Math.sin(a * 3 + 0.6) + 0.22 * Math.sin(a * 5 + 2);
    c.strokeStyle = `rgba(255,255,255,${(0.55 + 0.4 * press).toFixed(3)})`;
    c.lineWidth = 1.4 + 4.6 * press;
    c.beginPath();
    c.arc(0, 0, r * (0.975 + 0.012 * Math.sin(a * 4)), a, a + (Math.PI * 2) / steps + 0.012);
    c.stroke();
  }
  const rnd = seeded(4);
  for (let i = 0; i < 9; i++) {
    const a = ((i + rnd() * 0.7) / 9) * Math.PI * 2;
    const d = r * (0.99 + rnd() * 0.06);
    c.fillStyle = 'rgba(255,255,255,0.95)';
    c.beginPath();
    c.arc(Math.cos(a) * d, Math.sin(a) * d, 1.2 + rnd() * 2, 0, Math.PI * 2);
    c.fill();
  }
}

/** A scrap of tissue paper, bent: one half in the light, one in the shade. */
function paper(c: Ctx, i: number): void {
  const [w, h, bend] = [
    [12, 8, 3.5],
    [9, 9.5, -3],
    [15, 5, 5],
  ][i] ?? [8, 6, 2];
  const y = (x: number): number => bend * (1 - (x / w) ** 2);
  c.beginPath();
  c.moveTo(-w, -h);
  c.quadraticCurveTo(0, -h - y(0) * 1.6, w, -h);
  c.lineTo(w - 1, h);
  c.quadraticCurveTo(0, h - y(0) * 1.6, -w + 1, h);
  c.closePath();
  c.strokeStyle = 'rgba(31,33,56,0.7)';
  c.lineWidth = 2;
  c.stroke();
  const g = c.createLinearGradient(-w, -h, w, h);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.46, '#f3eee6');
  g.addColorStop(0.54, '#c9c3cf');
  g.addColorStop(1, '#e6e0e4');
  c.fillStyle = g;
  c.fill();
}

/** Paints the droplet, the splash ring and the papers. Call before the flat shapes are baked. */
export function paintSplash(
  scene: Phaser.Scene,
  droplet: { key: string; r: number },
  ringR: number,
): void {
  if (!PAINTED_STANDINS_ON) return;
  const half = droplet.r + 2;
  paintTexture(scene, droplet.key, half, half, (c) => bead(c, 0, 0, droplet.r, 1), 6);
  paintTexture(scene, RING_KEY, ringR + 6, ringR + 6, (c) => ring(c, ringR), 0);
  for (let i = 0; i < PAPERS; i++)
    paintTexture(scene, PAPER_PREFIX + i, 18, 15, (c) => paper(c, i), 12);
}

/** The key a splash's swelling ring wears: the painted one, or `flat`. */
export const splashRing = (flat: string): string => (PAINTED_STANDINS_ON ? RING_KEY : flat);

/** Dresses a droplet as a scrap of paper (the `i`th of a burst). */
export function asPaper(img: Phaser.GameObjects.Image | undefined, i: number): void {
  if (PAINTED_STANDINS_ON) img?.setTexture(PAPER_PREFIX + (i % PAPERS));
}

/** Paper turns over as it falls: `s` is its scale, `life` its age in seconds. Anything else is left alone. */
export function flutter(img: Phaser.GameObjects.Image, s: number, life: number): void {
  if (img.texture.key.startsWith(PAPER_PREFIX)) img.scaleX = s * Math.cos(life * 13);
}

/** Back to the droplet a scrap of paper came from. */
export function asDroplet(img: Phaser.GameObjects.Image, droplet: string): void {
  if (img.texture.key.startsWith(PAPER_PREFIX)) img.setTexture(droplet);
}

/** An outline round (0, 0): `n` tongues, reaching between `near` and `far`, with a neck between each. */
function tongues(rnd: () => number, n: number, near: number, far: number, waist: number): Pt[] {
  const pts: Pt[] = [];
  for (let k = 0; k < n; k++) {
    const a = ((k + rnd() * 0.45) / n) * Math.PI * 2;
    const len = near + rnd() * (far - near);
    const wide = 0.17 + rnd() * 0.08;
    const at = (d: number, g: number): Pt => [Math.cos(g) * d, Math.sin(g) * d];
    pts.push(at(waist, a - wide * 1.7), at(len * 0.98, a - wide * 0.62), at(len * 1.06, a));
    pts.push(at(len * 0.98, a + wide * 0.62));
  }
  return pts;
}

function splashBody(c: Ctx, pts: readonly Pt[], r: number, line: number): void {
  blobPath(c, pts);
  c.strokeStyle = LINE;
  c.lineWidth = line * 2;
  c.stroke();
  c.fillStyle = wash(c, 0, 0, r, WATER);
  c.fill();
  // The thick of the water: a second, smaller pool of light inside the first.
  c.save();
  blobPath(c, pts);
  c.clip();
  c.fillStyle = 'rgba(140,170,200,0.3)';
  blobPath(
    c,
    pts.map(([x, y]): Pt => [x * 0.66 + r * 0.05, y * 0.66 + r * 0.07]),
  );
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.85)';
  blobPath(
    c,
    pts.map(([x, y]): Pt => [x * 0.56 - r * 0.03, y * 0.56 - r * 0.05]),
  );
  c.fill();
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.95)';
  c.lineWidth = r * 0.05;
  c.beginPath();
  c.arc(-r * 0.04, -r * 0.04, r * 0.4, Math.PI * 1.02, Math.PI * 1.45);
  c.stroke();
}

/** Paints a water bomb's crown and stains. Call before the flat ones are baked. */
export function paintBombSplash(
  scene: Phaser.Scene,
  crown: { key: string; r: number },
  stains: { key: (i: number) => string; r: number; count: number },
  outline: number,
): void {
  if (!PAINTED_STANDINS_ON) return;
  const half = crown.r + outline;
  paintTexture(scene, crown.key, half, half, (c) => {
    const rnd = seeded(11);
    splashBody(c, tongues(rnd, 11, crown.r * 0.62, crown.r * 0.86, crown.r * 0.3), crown.r, 2);
    for (let k = 0; k < 7; k++) {
      const a = ((k + rnd() * 0.6) / 7) * Math.PI * 2;
      const d = crown.r * (0.8 + rnd() * 0.12);
      bead(c, Math.cos(a) * d, Math.sin(a) * d, 2.2 + rnd() * 2.2, 1.2);
    }
  });
  const reach = stains.r + outline;
  for (let i = 0; i < stains.count; i++)
    paintTexture(scene, stains.key(i), reach, reach, (c) => {
      const rnd = seeded(i * 5 + 3);
      splashBody(c, tongues(rnd, 8, stains.r * 0.5, stains.r * 0.8, stains.r * 0.42), stains.r, 2);
      for (let k = 0; k < 5; k++) {
        const a = rnd() * Math.PI * 2;
        const d = stains.r * (0.8 + rnd() * 0.1);
        bead(c, Math.cos(a) * d, Math.sin(a) * d, 2.4 + rnd() * 3, 1.4);
      }
    });
}
