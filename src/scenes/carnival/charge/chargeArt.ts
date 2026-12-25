/**
 * The charged blast's pictures, painted once into canvas textures (gradients a Graphics object cannot
 * draw cheaply): a soft glow, a pressure tick, the screen-edge vignette, the geyser's sheet, a streak,
 * a droplet, a steam puff, a four-pointed flare and a shock ring. All white or water-coloured, tinted live.
 */

import type Phaser from 'phaser';

export const CHG = {
  glow: 'chg_glow',
  tick: 'chg_tick',
  vignette: 'chg_vignette',
  sheet: 'chg_sheet',
  streak: 'chg_streak',
  drop: 'chg_drop',
  steam: 'chg_steam',
  flare: 'chg_flare',
  ring: 'chg_ring',
} as const;

type Paint = (c: CanvasRenderingContext2D, w: number, h: number) => void;

function canvas(scene: Phaser.Scene, key: string, w: number, h: number, paint: Paint): void {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h);
  if (!t) return;
  paint(t.getContext(), w, h);
  t.refresh();
}

function radial(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  stops: [number, string][],
): void {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.min(w, h) / 2);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

/** A seeded random so the sheet looks the same every time it is painted. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** The geyser: a wedge, narrow at the bottom and wide at the top, a white core and blue-white streaks. */
const paintSheet: Paint = (c, w, h) => {
  const rnd = seeded(7);
  c.save();
  c.beginPath();
  c.moveTo(w * 0.43, h);
  c.lineTo(w * 0.57, h);
  c.quadraticCurveTo(w * 0.98, h * 0.3, w, 0);
  c.lineTo(0, 0);
  c.quadraticCurveTo(w * 0.02, h * 0.3, w * 0.43, h);
  c.closePath();
  c.clip();
  const side = c.createLinearGradient(0, 0, w, 0);
  side.addColorStop(0, 'rgba(120,200,240,0)');
  side.addColorStop(0.06, 'rgba(150,215,248,0.8)');
  side.addColorStop(0.3, 'rgba(215,242,255,0.95)');
  side.addColorStop(0.5, 'rgba(255,255,255,1)');
  side.addColorStop(0.7, 'rgba(215,242,255,0.95)');
  side.addColorStop(0.94, 'rgba(150,215,248,0.8)');
  side.addColorStop(1, 'rgba(120,200,240,0)');
  c.fillStyle = side;
  c.fillRect(0, 0, w, h);
  // Streaks of foam running up the sheet, fanning out with it.
  for (let i = 0; i < 70; i++) {
    const u = rnd();
    const x0 = w * (0.45 + 0.1 * u);
    const x1 = w * (0.02 + 0.96 * u);
    c.strokeStyle = `rgba(255,255,255,${0.15 + rnd() * 0.45})`;
    c.lineWidth = 1 + rnd() * 4;
    c.beginPath();
    c.moveTo(x0, h);
    c.lineTo(x1, -10);
    c.stroke();
  }
  c.restore();
  // The top foams out: a soft white crest.
  const top = c.createLinearGradient(0, 0, 0, h * 0.18);
  top.addColorStop(0, 'rgba(255,255,255,0.0)');
  top.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  top.addColorStop(1, 'rgba(255,255,255,0)');
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = top;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
};

const paintStreak: Paint = (c, w, h) => {
  c.beginPath();
  c.moveTo(w * 0.35, h);
  c.lineTo(w * 0.65, h);
  c.lineTo(w * 0.95, 0);
  c.lineTo(w * 0.05, 0);
  c.closePath();
  c.clip();
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(140,210,245,0)');
  g.addColorStop(0.3, 'rgba(200,235,255,0.8)');
  g.addColorStop(0.5, 'rgba(255,255,255,1)');
  g.addColorStop(0.7, 'rgba(200,235,255,0.8)');
  g.addColorStop(1, 'rgba(140,210,245,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const fade = c.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, 'rgba(255,255,255,0.0)');
  fade.addColorStop(0.08, 'rgba(255,255,255,1)');
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = fade;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
};

const paintFlare: Paint = (c, w, h) => {
  radial(c, w, h, [
    [0, 'rgba(255,255,255,1)'],
    [0.12, 'rgba(255,255,255,0.8)'],
    [0.35, 'rgba(255,255,255,0.12)'],
    [1, 'rgba(255,255,255,0)'],
  ]);
  c.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [rx, ry] of [
    [0.5, 0.035],
    [0.035, 0.5],
  ] as const) {
    c.beginPath();
    c.ellipse(w / 2, h / 2, w * rx, h * ry, 0, 0, Math.PI * 2);
    c.fill();
  }
};

/** Paints every picture once (cheap, synchronous). */
export function warmChargeArt(scene: Phaser.Scene): void {
  canvas(scene, CHG.glow, 128, 128, (c, w, h) =>
    radial(c, w, h, [
      [0, 'rgba(255,255,255,1)'],
      [0.3, 'rgba(255,255,255,0.55)'],
      [1, 'rgba(255,255,255,0)'],
    ]),
  );
  canvas(scene, CHG.tick, 16, 36, (c) => {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.roundRect(2, 2, 12, 32, 6);
    c.fill();
  });
  canvas(scene, CHG.vignette, 256, 256, (c, w, h) =>
    radial(c, w, h, [
      [0, 'rgba(255,255,255,0)'],
      [0.62, 'rgba(255,255,255,0)'],
      [1, 'rgba(255,255,255,1)'],
    ]),
  );
  canvas(scene, CHG.sheet, 256, 512, paintSheet);
  canvas(scene, CHG.streak, 48, 256, paintStreak);
  canvas(scene, CHG.drop, 24, 24, (c, w, h) =>
    radial(c, w, h, [
      [0, 'rgba(255,255,255,1)'],
      [0.55, 'rgba(225,245,255,0.95)'],
      [1, 'rgba(160,220,250,0)'],
    ]),
  );
  canvas(scene, CHG.steam, 64, 64, (c, w, h) =>
    radial(c, w, h, [
      [0, 'rgba(255,255,255,0.7)'],
      [0.5, 'rgba(255,255,255,0.3)'],
      [1, 'rgba(255,255,255,0)'],
    ]),
  );
  canvas(scene, CHG.flare, 256, 256, paintFlare);
  canvas(scene, CHG.ring, 128, 128, (c, w) => {
    c.strokeStyle = 'rgba(255,255,255,1)';
    c.lineWidth = 7;
    c.beginPath();
    c.arc(w / 2, w / 2, w / 2 - 6, 0, Math.PI * 2);
    c.stroke();
  });
}
