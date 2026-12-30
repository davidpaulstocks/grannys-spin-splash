/** Contact sheet of every landmark kit (and its turning part) at the size they are baked: http://localhost:5472/tools/r3d/env-kits.html */
import { LANDMARKS } from '../../src/r3d/look/life/env/landmark.data';
import { KITS1 } from '../../src/r3d/look/life/env/landmarkKits1';
import { KITS2 } from '../../src/r3d/look/life/env/landmarkKits2';
import { paintFor } from '../../src/r3d/look/life/env/landmarkPaint';
import { SPINS } from '../../src/r3d/look/life/env/landmarkSpin';

const KITS = { ...KITS1, ...KITS2 };
for (const [place, row] of Object.entries(LANDMARKS)) {
  const c = document.createElement('canvas');
  c.width = 400;
  c.height = 320;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  const p = paintFor(g, 400, 320, row.tint);
  KITS[row.kit]?.(p);
  const sp = SPINS[row.kit];
  if (sp) {
    const s = document.createElement('canvas');
    s.width = s.height = 192;
    sp.draw(paintFor(s.getContext('2d') as CanvasRenderingContext2D, 192, 192, row.tint));
    const sz = 400 * sp.size;
    g.drawImage(s, 400 * sp.x - sz / 2, 320 * sp.y - sz / 2, sz, sz);
  }
  g.fillStyle = '#1F2138';
  g.font = '20px sans-serif';
  g.fillText(place + ' / ' + row.kit, 8, 22);
  document.getElementById('g')?.appendChild(c);
}
