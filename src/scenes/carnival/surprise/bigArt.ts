/** The big surprises' two small pictures, painted once into canvas textures: the shadow that grows on the floor and the gold chevrons that flash at the edge it comes from. */

import type Phaser from 'phaser';

export const BIG_ART = { shadow: 'surprise_big_shadow', arrow: 'surprise_big_arrow' } as const;

function paint(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  draw(tex.getContext());
  tex.refresh();
}

/** Bakes both (once). */
export function warmBigArt(scene: Phaser.Scene): void {
  paint(scene, BIG_ART.shadow, 128, 48, (c) => {
    const g = c.createRadialGradient(64, 24, 4, 64, 24, 62);
    g.addColorStop(0, 'rgba(31,33,56,0.55)');
    g.addColorStop(1, 'rgba(31,33,56,0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(64, 24, 62, 22, 0, 0, Math.PI * 2);
    c.fill();
  });
  paint(scene, BIG_ART.arrow, 96, 72, (c) => {
    c.lineJoin = 'round';
    c.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      const x = 14 + i * 34;
      for (const [w, col] of [
        [18, '#1F2138'],
        [9, '#FFC93C'],
      ] as const) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(x, 12);
        c.lineTo(x + 28, 36);
        c.lineTo(x, 60);
        c.stroke();
      }
    }
  });
}
