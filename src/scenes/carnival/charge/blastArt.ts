/**
 * The refined blast's pictures (`BLAST_REFINED`), painted once into canvas textures: a translucent jet
 * (soft water-blue body, lighter rims, faint foam streaks, a top that breaks into spray), a thin bright
 * core, a ripple that travels up the jet, a water bead, a foam fleck and a soft white-cyan bloom.
 * Every alpha is low on purpose: the creatures the blast hits must stay readable through it.
 */

import type Phaser from 'phaser';

export const BLA = {
  jet: 'bla_jet',
  core: 'bla_core',
  ripple: 'bla_ripple',
  bead: 'bla_bead',
  fleck: 'bla_fleck',
  bloom: 'bla_bloom',
} as const;

/** The jet's half-width at its foot, as a share of its half-width at the top (the blast's taper). */
const FOOT = 0.22;

type Paint = (c: CanvasRenderingContext2D, w: number, h: number) => void;

function canvas(scene: Phaser.Scene, key: string, w: number, h: number, paint: Paint): void {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h);
  if (!t) return;
  paint(t.getContext(), w, h);
  t.refresh();
}

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Paints a tapering column row by row: `stops` across each row, faded in over the top `topFade` of it. */
function column(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  foot: number,
  topFade: number,
  stops: [number, string][],
): void {
  for (let y = 0; y < h; y++) {
    const u = 1 - y / h;
    const hw = (w / 2) * (foot + (1 - foot) * u);
    const g = c.createLinearGradient(w / 2 - hw, 0, w / 2 + hw, 0);
    for (const [o, col] of stops) g.addColorStop(o, col);
    c.globalAlpha = Math.min(1, y / (h * topFade));
    c.fillStyle = g;
    c.fillRect(w / 2 - hw, y, hw * 2, 1);
  }
  c.globalAlpha = 1;
}

const paintJet: Paint = (c, w, h) => {
  column(c, w, h, FOOT, 0.22, [
    [0, 'rgba(210,244,255,0)'],
    [0.035, 'rgba(225,248,255,0.62)'],
    [0.1, 'rgba(140,212,246,0.46)'],
    [0.28, 'rgba(70,172,226,0.32)'],
    [0.5, 'rgba(88,186,234,0.24)'],
    [0.72, 'rgba(70,172,226,0.32)'],
    [0.9, 'rgba(140,212,246,0.46)'],
    [0.965, 'rgba(225,248,255,0.62)'],
    [1, 'rgba(210,244,255,0)'],
  ]);
  // Faint foam streaks fanning up the jet.
  const rnd = seeded(11);
  c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const u = rnd();
    const y0 = h * (0.35 + rnd() * 0.6);
    const y1 = y0 - h * (0.15 + rnd() * 0.35);
    const at = (y: number): number =>
      w / 2 + (u * 2 - 1) * (w / 2) * (FOOT + (1 - FOOT) * (1 - y / h)) * 0.9;
    c.strokeStyle = `rgba(255,255,255,${0.06 + rnd() * 0.16})`;
    c.lineWidth = 1 + rnd() * 2.5;
    c.beginPath();
    c.moveTo(at(y0), y0);
    c.lineTo(at(y1), y1);
    c.stroke();
  }
  // The top breaks into spray: bites taken out of the last fifth.
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 60; i++) {
    const y = h * 0.22 * rnd() ** 1.5;
    const r = 3 + rnd() * 12 * (1 - y / (h * 0.22));
    c.fillStyle = `rgba(0,0,0,${0.5 + rnd() * 0.5})`;
    c.beginPath();
    c.arc(w * (0.05 + rnd() * 0.9), y, r, 0, Math.PI * 2);
    c.fill();
  }
  c.globalCompositeOperation = 'source-over';
};

const paintCore: Paint = (c, w, h) =>
  column(c, w, h, 0.3, 0.4, [
    [0, 'rgba(255,255,255,0)'],
    [0.3, 'rgba(225,248,255,0.35)'],
    [0.5, 'rgba(255,255,255,0.85)'],
    [0.7, 'rgba(225,248,255,0.35)'],
    [1, 'rgba(255,255,255,0)'],
  ]);

/** A soft crescent: a ring of water travelling up the jet. */
const paintRipple: Paint = (c, w, h) => {
  c.lineCap = 'round';
  for (const [lw, a] of [
    [14, 0.08],
    [9, 0.14],
    [5, 0.3],
    [2.5, 0.55],
  ] as const) {
    c.strokeStyle = `rgba(255,255,255,${a})`;
    c.lineWidth = lw;
    c.beginPath();
    c.ellipse(w / 2, h * 0.78, w * 0.44, h * 0.5, 0, Math.PI * 1.08, Math.PI * 1.92);
    c.stroke();
  }
};

const radial =
  (stops: [number, string][]): Paint =>
  (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.min(w, h) / 2);
    for (const [o, col] of stops) g.addColorStop(o, col);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  };

/** Paints every picture once (cheap, synchronous). */
export function warmBlastArt(scene: Phaser.Scene): void {
  canvas(scene, BLA.jet, 256, 512, paintJet);
  canvas(scene, BLA.core, 64, 512, paintCore);
  canvas(scene, BLA.ripple, 128, 48, paintRipple);
  canvas(
    scene,
    BLA.bead,
    20,
    20,
    radial([
      [0, 'rgba(255,255,255,0.95)'],
      [0.3, 'rgba(190,235,255,0.85)'],
      [0.7, 'rgba(60,160,222,0.8)'],
      [1, 'rgba(60,160,222,0)'],
    ]),
  );
  canvas(
    scene,
    BLA.fleck,
    32,
    32,
    radial([
      [0, 'rgba(255,255,255,0.8)'],
      [0.45, 'rgba(240,250,255,0.4)'],
      [1, 'rgba(255,255,255,0)'],
    ]),
  );
  canvas(
    scene,
    BLA.bloom,
    128,
    128,
    radial([
      [0, 'rgba(255,255,255,0.9)'],
      [0.25, 'rgba(210,244,255,0.5)'],
      [0.6, 'rgba(150,220,250,0.15)'],
      [1, 'rgba(150,220,250,0)'],
    ]),
  );
}
