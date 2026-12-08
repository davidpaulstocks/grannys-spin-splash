/**
 * The cage's pictures. The painted layers (`cage_back`, `cage_front`) and padlock are loaded on
 * demand; if any is missing, stand-ins drawn in code and baked once take their place at the same
 * size and anchor: chunky iron-grey bars with an Ink outline, a domed top and a base, and a gold
 * padlock with an Ink outline. All of them are pictures sized to the cage's box by the caller.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR, shade } from '../../utils/colour';
import { queuePicture } from '../../utils/onDemandArt';
import { CAGE_ASPECT, CAGE_FIT, PADLOCK_ASPECT } from './cageRules';

/** The painted pictures' keys and paths. */
export const CAGE_PICTURES = ['cage_back', 'cage_front', 'padlock'].map((id) => ({
  key: SPRITE_KEYS.mapObject(id),
  path: SPRITE_KEYS.mapObjectPath(id),
}));

/** The keys of the layers actually used: the painted ones when all three are loaded, else the stand-ins. */
export interface CageKeys {
  readonly back: string;
  readonly front: string;
  readonly padlock: string;
}

/** Queues the painted cage pictures (call from `preload`); a missing file is not an error, the stand-ins serve. */
export function queueCagePictures(scene: Phaser.Scene): void {
  for (const p of CAGE_PICTURES) queuePicture(scene, p.key, p.path);
}

const STANDIN = {
  back: 'show-cage-standin-back',
  front: 'show-cage-standin-front',
  padlock: 'show-cage-standin-padlock',
} as const;
/** The stand-ins are drawn in a box of this height (the cage pictures' shape), then scaled by the caller. */
const DRAW_H = 180;
const DRAW_W = DRAW_H * CAGE_ASPECT;
const BAR_COUNT = 9;
const BAR_OUTLINE = 9;
const BAR_WIDTH = 5;
const IRON = 0x6b6f8c;
const IRON_LIGHT = shade(IRON, 1.25);
const TOP_Y = 0.2;
const RIM_Y = 0.84;

/** The painted layers when all three loaded, else baked stand-ins (made once). */
export function cageKeys(scene: Phaser.Scene): CageKeys {
  const painted = CAGE_PICTURES.map((p) => scene.textures.exists(p.key));
  if (painted.every(Boolean)) {
    return {
      back: CAGE_PICTURES[0]?.key ?? '',
      front: CAGE_PICTURES[1]?.key ?? '',
      padlock: CAGE_PICTURES[2]?.key ?? '',
    };
  }
  bakeStandIns(scene);
  return STANDIN;
}

/** Where on the (x right, y down) drawing a share of its width and height lies, centred on (0, 0). */
function at(sx: number, sy: number): { x: number; y: number } {
  return { x: (sx - 0.5) * DRAW_W, y: (sy - 0.5) * DRAW_H };
}

/** How far down the dome's edge dips (a share of the height), and the height at the dome's middle. */
const DOME_DIP = 0.14;
const DOME_HALF = 0.36;

/** The y (share of the height) of the dome's underside above bar position `sx`. */
function domeY(sx: number): number {
  return TOP_Y + DOME_DIP * Math.pow((sx - 0.5) / DOME_HALF, 2);
}

function bakeStandIns(scene: Phaser.Scene): void {
  const half = { w: DRAW_W / 2, h: DRAW_H / 2 };
  const barXs = Array.from({ length: BAR_COUNT }, (_, i) => 0.14 + (0.72 * i) / (BAR_COUNT - 1));
  bakeGraphicsRect(scene, STANDIN.back, half.w, half.h, (g) => {
    // The floor: a dark ellipse where the creature stands, and the far bars, paler and slimmer.
    const feet = at(CAGE_FIT.feetX, CAGE_FIT.feetY);
    g.fillStyle(COLOUR.ink, 0.35);
    g.fillEllipse(feet.x, feet.y, DRAW_W * 0.62, DRAW_H * 0.09);
    g.lineStyle(BAR_WIDTH - 1, IRON_LIGHT, 0.7);
    for (const sx of barXs.slice(1, -1)) {
      const squeezed = 0.5 + (sx - 0.5) * 0.8;
      const top = at(squeezed, domeY(squeezed) + 0.02);
      const bottom = at(squeezed, CAGE_FIT.feetY);
      g.lineBetween(top.x, top.y, bottom.x, bottom.y);
    }
  });
  bakeGraphicsRect(scene, STANDIN.front, half.w, half.h, (g) => {
    // Near bars (an Ink outline first, then iron), the dome, the ring on top and the base.
    for (const pass of [0, 1]) {
      g.lineStyle(pass === 0 ? BAR_OUTLINE : BAR_WIDTH, pass === 0 ? COLOUR.ink : IRON, 1);
      for (const sx of barXs) {
        const top = at(sx, domeY(sx));
        const bottom = at(sx, RIM_Y);
        g.lineBetween(top.x, top.y, bottom.x, bottom.y);
      }
      g.beginPath();
      barXs.forEach((sx, i) => {
        const p = at(sx, domeY(sx));
        if (i === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      });
      g.strokePath();
      const ring = at(0.5, 0.1);
      g.strokeCircle(ring.x, ring.y, DRAW_W * 0.06);
    }
    const baseLeft = at(0.08, RIM_Y);
    const baseW = DRAW_W * 0.84;
    const baseH = DRAW_H * (1 - RIM_Y);
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(baseLeft.x - 3, baseLeft.y - 3, baseW + 6, baseH + 6, 12);
    g.fillStyle(IRON, 1);
    g.fillRoundedRect(baseLeft.x, baseLeft.y, baseW, baseH, 10);
  });
  const lockH = DRAW_H * 0.5;
  const lockW = lockH * PADLOCK_ASPECT;
  bakeGraphicsRect(scene, STANDIN.padlock, lockW / 2 + 4, lockH / 2 + 4, (g) => {
    const bodyH = lockH * 0.55;
    const bodyTop = lockH / 2 - bodyH;
    g.lineStyle(lockW * 0.2 + 6, COLOUR.ink, 1);
    g.beginPath();
    g.arc(0, bodyTop, lockW * 0.3, Math.PI, 0, false);
    g.strokePath();
    g.lineStyle(lockW * 0.2, IRON_LIGHT, 1);
    g.beginPath();
    g.arc(0, bodyTop, lockW * 0.3, Math.PI, 0, false);
    g.strokePath();
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-lockW / 2 - 3, bodyTop - 3, lockW + 6, bodyH + 6, 12);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRoundedRect(-lockW / 2, bodyTop, lockW, bodyH, 10);
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, bodyTop + bodyH * 0.4, lockW * 0.09);
    g.fillRect(-lockW * 0.04, bodyTop + bodyH * 0.4, lockW * 0.08, bodyH * 0.28);
  });
}

/** The keys of the small effects the cage makes: a glint (a four-point star) and the spark that flies to a padlock. */
export const CAGE_FX_KEY = { glint: 'show-cage-glint', spark: 'show-cage-spark' } as const;
const GLINT_RADIUS = 16;
const SPARK_RADIUS = 9;
const SPARK_OUTLINE = 3;

/** Bakes the glint and the spark (once). */
export function bakeCageFx(scene: Phaser.Scene): void {
  bakeGraphics(scene, CAGE_FX_KEY.glint, GLINT_RADIUS, (g) => {
    g.fillStyle(0xffffff, 1);
    g.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const r = i % 2 === 0 ? GLINT_RADIUS : GLINT_RADIUS * 0.22;
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fillPath();
  });
  bakeGraphics(scene, CAGE_FX_KEY.spark, SPARK_RADIUS + SPARK_OUTLINE, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, SPARK_RADIUS + SPARK_OUTLINE);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(0, 0, SPARK_RADIUS);
  });
}
