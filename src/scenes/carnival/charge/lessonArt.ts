/**
 * The charge lesson's own baked pictures (made once a session): the demo's translucent ghost geyser, a
 * soft dot for the ghost pouch and ring ticks, and a short tick (stand-ins if the charge's own pictures
 * are not there). White, tinted live.
 */

import type Phaser from 'phaser';

export const LESSON_ART = {
  column: 'chl_column',
  dot: 'chl_dot',
  tick: 'chl_tick',
  rays: 'chl_rays',
  ring: 'chl_ring',
} as const;

function canvas(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  paint: (c: CanvasRenderingContext2D) => void,
): void {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h);
  if (!t) return;
  paint(t.getContext());
  t.refresh();
}

/** Paints the lesson's pictures (once). */
export function warmLessonArt(scene: Phaser.Scene): void {
  // The ghost geyser: a sheet that widens from its base (bottom) to its top, brightest down its middle.
  canvas(scene, LESSON_ART.column, 128, 256, (c) => {
    const across = c.createLinearGradient(0, 0, 128, 0);
    across.addColorStop(0, 'rgba(255,255,255,0)');
    across.addColorStop(0.3, 'rgba(255,255,255,0.55)');
    across.addColorStop(0.5, 'rgba(255,255,255,0.95)');
    across.addColorStop(0.7, 'rgba(255,255,255,0.55)');
    across.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = across;
    c.beginPath();
    c.moveTo(48, 256);
    c.lineTo(0, 0);
    c.lineTo(128, 0);
    c.lineTo(80, 256);
    c.closePath();
    c.fill();
    // Fade out toward the top.
    c.globalCompositeOperation = 'destination-in';
    const up = c.createLinearGradient(0, 0, 0, 256);
    up.addColorStop(0, 'rgba(0,0,0,0)');
    up.addColorStop(0.25, 'rgba(0,0,0,1)');
    up.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = up;
    c.fillRect(0, 0, 128, 256);
  });
  canvas(scene, LESSON_ART.dot, 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.7)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  // The first blast's halo: twelve soft rays, and a thin ring.
  canvas(scene, LESSON_ART.rays, 256, 256, (c) => {
    c.translate(128, 128);
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6);
      const g = c.createLinearGradient(0, 0, 0, -126);
      g.addColorStop(0, 'rgba(255,255,255,0.9)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-5, 0);
      c.lineTo(-16, -126);
      c.lineTo(16, -126);
      c.lineTo(5, 0);
      c.fill();
    }
  });
  canvas(scene, LESSON_ART.ring, 128, 128, (c) => {
    c.strokeStyle = '#ffffff';
    c.lineWidth = 7;
    c.beginPath();
    c.arc(64, 64, 58, 0, Math.PI * 2);
    c.stroke();
  });
  canvas(scene, LESSON_ART.tick, 16, 36, (c) => {
    c.fillStyle = '#1F2138';
    c.beginPath();
    c.roundRect(1, 1, 14, 34, 7);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.roundRect(4, 4, 8, 28, 4);
    c.fill();
  });
}
