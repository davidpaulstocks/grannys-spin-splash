/** The Kitchen's wall and floor tiles, painted on a canvas at load (one tile each, repeated by the shader). */

import { KC } from '../kitchen.data';
import { lighter, rrect, type C, type Dice } from './brush';

/** The wall's repeating tile: 2 x 2 tiles with their own shades, grout and a bevel. Painted on the whole canvas of side `n`. */
export function wallTile(c: C, n: number, dice: Dice): void {
  const t = n / 2;
  c.fillStyle = KC.grout;
  c.fillRect(0, 0, n, n);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 2; i++) {
      const base = (i + j) % 2 ? KC.wallA : KC.wallB;
      const col = lighter(base, dice() * 0.06);
      const p = rrect(i * t + 3, j * t + 3, t - 6, t - 6, 10);
      c.fillStyle = col;
      c.fill(p);
      const g = c.createLinearGradient(i * t, j * t, i * t + t, j * t + t);
      g.addColorStop(0, 'rgba(255,255,255,0.35)');
      g.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(120,80,40,0.14)');
      c.fillStyle = g;
      c.fill(p);
    }
}

/** The floor's repeating lino: 2 x 2 big squares, sage and cream, soft worn edges. */
export function floorTile(c: C, n: number, dice: Dice): void {
  const t = n / 2;
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 2; i++) {
      const base = (i + j) % 2 ? KC.floorA : KC.floorB;
      c.fillStyle = base;
      c.fillRect(i * t, j * t, t, t);
      c.fillStyle = `rgba(120,100,70,${0.05 + dice() * 0.05})`;
      for (let s = 0; s < 22; s++)
        c.fillRect(i * t + dice() * t, j * t + dice() * t, 3 + dice() * 9, 2);
      c.strokeStyle = 'rgba(95,100,80,0.45)';
      c.lineWidth = 3;
      c.strokeRect(i * t + 1.5, j * t + 1.5, t - 3, t - 3);
    }
}
