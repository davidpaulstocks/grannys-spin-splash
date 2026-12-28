/**
 * The phase-3 payloads' baked pictures (each drawn once into a texture; nothing is traced per frame): a
 * rain cloud, a strip of falling rain, a wave's crest and its band of water, a bola's bar (two balloons
 * on a rope), an ice cube with a surprised little mark, an ice shard, a snowflake and a whirl's spiral.
 * All white and pale greys, so the water's tint colours them (the ice keeps its own pale blue).
 */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../../utils/bake';
import { paintPayloads } from '../../standins/paintedPayloads';
import { COLOUR } from '../../../../utils/colour';

export const P3_ART = {
  cloud: 'p3_cloud',
  rain: 'p3_rain',
  crest: 'p3_crest',
  band: 'p3_band',
  bola: 'p3_bola',
  cube: 'p3_cube',
  shard: 'p3_shard',
  flake: 'p3_flake',
  spiral: 'p3_spiral',
} as const;

/** The pictures' sizes, px at scale 1 (what the effects scale from). */
export const P3_SIZE = {
  cloudW: 140,
  cloudH: 70,
  rainW: 48,
  rainH: 128,
  crestW: 90,
  crestH: 90,
  bandH: 90,
  bolaW: 160,
  cubeR: 40,
  shardR: 10,
  flakeR: 28,
  spiralR: 60,
} as const;

const INK = COLOUR.ink;
const ICE = 0xbfe6ff;

/** Bakes every phase-3 picture (each only once). */
export function bakePhase3Art(scene: Phaser.Scene): void {
  const s = P3_SIZE;
  paintPayloads(
    scene,
    { key: P3_ART.cloud, w: s.cloudW, h: s.cloudH },
    { key: P3_ART.crest, w: s.crestW, h: s.crestH },
  );
  bakeGraphicsRect(scene, P3_ART.cloud, s.cloudW / 2 + 4, s.cloudH / 2 + 4, (g) => {
    const puffs: readonly [number, number, number][] = [
      [-40, 8, 26],
      [-12, -8, 32],
      [22, -2, 30],
      [46, 12, 22],
      [0, 16, 28],
    ];
    g.fillStyle(INK, 0.9);
    for (const [x, y, r] of puffs) g.fillCircle(x, y, r + 3);
    g.fillStyle(0xe8eef4, 1);
    for (const [x, y, r] of puffs) g.fillCircle(x, y, r);
    g.fillStyle(0xffffff, 1);
    for (const [x, y, r] of puffs) g.fillCircle(x - r * 0.25, y - r * 0.3, r * 0.55);
  });
  bakeGraphicsRect(scene, P3_ART.rain, s.rainW / 2, s.rainH / 2, (g) => {
    g.fillStyle(0xffffff, 0.16);
    g.fillRect(-s.rainW / 2, -s.rainH / 2, s.rainW, s.rainH);
    g.fillStyle(0xffffff, 0.85);
    for (let i = 0; i < 9; i++) {
      const x = -s.rainW / 2 + 4 + ((i * 17) % (s.rainW - 8));
      const y = -s.rainH / 2 + ((i * 41) % s.rainH);
      g.fillRoundedRect(x, y, 3, 16, 1.5);
    }
  });
  bakeGraphicsRect(scene, P3_ART.crest, s.crestW / 2 + 8, s.crestH / 2 + 8, (g) => {
    // In a box crestW by crestH facing right: a rising face, a curl over a darker tube, foam on its lip.
    const k = s.crestH / 90;
    const body: readonly [number, number, number][] = [
      [-6, 6, 38],
      [24, -20, 17],
    ];
    g.fillStyle(INK, 0.9);
    g.fillRect(-s.crestW / 2 - 3, 2 * k, s.crestW * 0.75 + 6, s.crestH / 2 - 2 * k + 3);
    for (const [x, y, r] of body) g.fillCircle(x * k, y * k, r * k + 3);
    g.fillStyle(0xd3e2ec, 1);
    g.fillRect(-s.crestW / 2, 4 * k, s.crestW * 0.75, s.crestH / 2 - 4 * k);
    for (const [x, y, r] of body) g.fillCircle(x * k, y * k, r * k);
    // The face's light stripe and the tube under the curl.
    g.fillStyle(0xeef4f8, 1).fillCircle(-14 * k, 0, 22 * k);
    g.fillStyle(0x93abbd, 1).fillCircle(13 * k, 2 * k, 12 * k);
    g.fillStyle(0xd3e2ec, 1).fillCircle(9 * k, 9 * k, 9 * k);
    // Foam along the top and a little spray ahead.
    const foam: readonly [number, number, number][] = [
      [-26, -24, 9],
      [-11, -33, 11],
      [6, -37, 11],
      [23, -34, 10],
      [36, -23, 8],
      [44, -36, 4],
      [47, -12, 3],
    ];
    g.fillStyle(INK, 0.85);
    for (const [x, y, r] of foam) g.fillCircle(x * k, y * k, r * k + 2);
    g.fillStyle(0xffffff, 1);
    for (const [x, y, r] of foam) g.fillCircle(x * k, y * k, r * k);
  });
  bakeGraphicsRect(scene, P3_ART.band, 32, s.bandH / 2, (g) => {
    g.fillStyle(0xffffff, 0.55);
    g.fillRect(-32, -s.bandH / 2, 64, s.bandH);
    // A lighter foam line on top and a darker trough line along the bottom.
    g.fillStyle(0xffffff, 0.95);
    g.fillRect(-32, -s.bandH / 2, 64, 7);
    g.fillStyle(0xb8ccd9, 0.8);
    g.fillRect(-32, s.bandH / 2 - 6, 64, 6);
  });
  bakeGraphicsRect(scene, P3_ART.bola, s.bolaW / 2 + 16, 18, (g) => {
    g.lineStyle(7, INK, 0.9).lineBetween(-s.bolaW / 2, 0, s.bolaW / 2, 0);
    g.lineStyle(4, 0xffffff, 1).lineBetween(-s.bolaW / 2, 0, s.bolaW / 2, 0);
    for (const x of [-s.bolaW / 2, s.bolaW / 2]) {
      g.fillStyle(INK, 0.95).fillCircle(x, 0, 15);
      g.fillStyle(0xe8eef4, 1).fillCircle(x, 0, 12);
      g.fillStyle(0xffffff, 1).fillCircle(x - 4, -4, 5);
    }
  });
  bakeGraphics(scene, P3_ART.cube, s.cubeR + 14, (g) => {
    g.lineStyle(5, INK, 0.5);
    g.strokeRoundedRect(-s.cubeR - 1, -s.cubeR - 1, s.cubeR * 2 + 2, s.cubeR * 2 + 2, 13);
    g.fillStyle(ICE, 0.32);
    g.fillRoundedRect(-s.cubeR, -s.cubeR, s.cubeR * 2, s.cubeR * 2, 12);
    g.lineStyle(3, 0xffffff, 0.7);
    g.strokeRoundedRect(-s.cubeR + 2, -s.cubeR + 2, s.cubeR * 2 - 4, s.cubeR * 2 - 4, 10);
    g.fillStyle(0xffffff, 0.8);
    g.fillRoundedRect(-s.cubeR + 6, -s.cubeR + 6, s.cubeR * 0.9, 7, 3);
    g.fillRoundedRect(-s.cubeR + 6, -s.cubeR + 6, 7, s.cubeR * 0.6, 3);
    // A little "!" above: surprised, not hurt.
    g.fillStyle(INK, 1).fillRoundedRect(-4, -s.cubeR - 13, 8, 9, 3);
    g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-2.5, -s.cubeR - 12, 5, 6, 2);
  });
  bakeGraphics(scene, P3_ART.shard, s.shardR + 2, (g) => {
    g.fillStyle(INK, 0.8).fillTriangle(
      0,
      -s.shardR - 1,
      s.shardR * 0.7 + 1,
      s.shardR,
      -s.shardR * 0.7 - 1,
      s.shardR,
    );
    g.fillStyle(ICE, 1).fillTriangle(
      0,
      -s.shardR + 1,
      s.shardR * 0.6,
      s.shardR - 1,
      -s.shardR * 0.6,
      s.shardR - 1,
    );
  });
  bakeGraphics(scene, P3_ART.flake, s.flakeR + 3, (g) => {
    for (const [w, c] of [
      [6, INK],
      [3, 0xffffff],
    ] as const)
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        g.lineStyle(w, c, 1).lineBetween(
          -Math.cos(a) * s.flakeR,
          -Math.sin(a) * s.flakeR,
          Math.cos(a) * s.flakeR,
          Math.sin(a) * s.flakeR,
        );
      }
  });
  bakeGraphics(scene, P3_ART.spiral, s.spiralR + 4, (g) => {
    for (const [w, c, a] of [
      [7, INK, 0.7],
      [3.5, 0xffffff, 1],
    ] as const)
      for (let arm = 0; arm < 3; arm++) {
        g.lineStyle(w, c, a).beginPath();
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const ang = arm * ((Math.PI * 2) / 3) + t * Math.PI * 1.6;
          const r = 6 + t * (s.spiralR - 6);
          const x = Math.cos(ang) * r;
          const y = Math.sin(ang) * r;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.strokePath();
      }
  });
}
