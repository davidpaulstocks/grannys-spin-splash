/** The crate's baked pieces (nothing on screen during play is a live Graphics): the stand-in crate, the sparkle, the rings, the shard and the flash. */

import type Phaser from 'phaser';

import { addBaked, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { CRATE_RIM_PX, CRATE_RING_PX } from './crate.data';

const TOP = -Math.PI / 2;
const PAD = 5;
const OUTLINE = 4;
const SPARK_ARMS = 4;
const SPARK_INNER = 0.28;

/** A gold crate with a pink ribbon and bow, `width` wide, used while the painted chest is not loaded. */
export function crateBody(scene: Phaser.Scene, width: number): Phaser.GameObjects.Image {
  const w = Math.round(width);
  const h = Math.round(w * 0.78);
  const key = `crate-body|${w}`;
  bakeGraphicsRect(scene, key, w / 2 + PAD, h / 2 + PAD + 10, (g) => {
    const gold = COLOUR.sunnyGold;
    g.fillStyle(shade(gold, 0.72), 1).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 14);
    g.fillStyle(gold, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    g.fillStyle(shade(gold, 1.15), 1).fillRoundedRect(-w / 2 - 4, -h / 2 - 2, w + 8, h * 0.3, 10);
    g.lineStyle(OUTLINE, COLOUR.ink, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    g.fillStyle(COLOUR.grannyPink, 1).fillRect(-w * 0.07, -h / 2, w * 0.14, h);
    g.lineStyle(3, COLOUR.ink, 1).strokeRect(-w * 0.07, -h / 2, w * 0.14, h);
    g.fillStyle(COLOUR.grannyPink, 1);
    g.fillEllipse(-w * 0.14, -h / 2 - 8, w * 0.22, h * 0.2);
    g.fillEllipse(w * 0.14, -h / 2 - 8, w * 0.22, h * 0.2);
    g.lineStyle(3, COLOUR.ink, 1);
    g.strokeEllipse(-w * 0.14, -h / 2 - 8, w * 0.22, h * 0.2);
    g.strokeEllipse(w * 0.14, -h / 2 - 8, w * 0.22, h * 0.2);
    g.fillStyle(shade(COLOUR.grannyPink, 0.8), 1).fillCircle(0, -h / 2 - 8, w * 0.06);
  });
  return addBaked(scene, key);
}

/** A four-pointed sparkle of the given radius. */
export function sparkle(
  scene: Phaser.Scene,
  radius: number,
  colour: number,
): Phaser.GameObjects.Image {
  const r = Math.round(radius);
  const key = `crate-spark|${r}|${colour}`;
  bakeGraphics(scene, key, r + 2, (g) => {
    g.fillStyle(colour, 1).beginPath();
    for (let i = 0; i < SPARK_ARMS * 2; i++) {
      const a = (Math.PI * i) / SPARK_ARMS - Math.PI / 2;
      const d = i % 2 === 0 ? r : r * SPARK_INNER;
      const x = Math.cos(a) * d;
      const y = Math.sin(a) * d;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath().fillPath();
  });
  return addBaked(scene, key);
}

/** The rim of light: a thin gold ring with a pale inner line, at `radius`. */
export function rim(scene: Phaser.Scene, radius: number): Phaser.GameObjects.Image {
  const r = Math.round(radius);
  const key = `crate-rim|${r}`;
  bakeGraphics(scene, key, r + CRATE_RIM_PX + PAD, (g) => {
    g.lineStyle(CRATE_RIM_PX + 3, COLOUR.ink, 0.45).strokeCircle(0, 0, r);
    g.lineStyle(CRATE_RIM_PX, COLOUR.sunnyGold, 1).strokeCircle(0, 0, r);
    g.lineStyle(2, 0xffffff, 0.8).strokeCircle(0, 0, r - 3);
  });
  return addBaked(scene, key);
}

/** An arc from the top, `step` of `steps` of the way round, in `colour` (gold for the charge, pale for the pause). */
export function arc(
  scene: Phaser.Scene,
  radius: number,
  step: number,
  steps: number,
  colour: number,
  px: number = CRATE_RING_PX,
): Phaser.GameObjects.Image {
  const r = Math.round(radius);
  const key = `crate-arc|${r}|${step}|${steps}|${colour}|${px}`;
  bakeGraphics(scene, key, r + px + PAD, (g) => {
    const end = TOP + (Math.PI * 2 * step) / steps;
    g.lineStyle(px + 4, COLOUR.ink, 0.6)
      .beginPath()
      .arc(0, 0, r, TOP, end)
      .strokePath();
    g.lineStyle(px, colour, 1).beginPath().arc(0, 0, r, TOP, end).strokePath();
  });
  return addBaked(scene, key);
}

/** The mint ring that says the aim is locked on. */
export function lockRing(scene: Phaser.Scene, radius: number): Phaser.GameObjects.Image {
  const r = Math.round(radius);
  const key = `crate-lock|${r}`;
  bakeGraphics(scene, key, r + 9, (g) => {
    g.lineStyle(8, COLOUR.ink, 0.5).strokeCircle(0, 0, r);
    g.lineStyle(5, COLOUR.mintGreen, 1).strokeCircle(0, 0, r);
  });
  return addBaked(scene, key);
}

/** A gold shard (a small diamond). */
export function shard(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const key = 'crate-shard';
  bakeGraphics(scene, key, 12, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(
      [
        { x: 0, y: -10 },
        { x: 6, y: 0 },
        { x: 0, y: 10 },
        { x: -6, y: 0 },
      ],
      true,
    );
    g.lineStyle(2, COLOUR.ink, 1).strokePoints(
      [
        { x: 0, y: -10 },
        { x: 6, y: 0 },
        { x: 0, y: 10 },
        { x: -6, y: 0 },
      ],
      true,
    );
  });
  return addBaked(scene, key);
}

/** A white flash disc of `radius`. */
export function flash(scene: Phaser.Scene, radius: number): Phaser.GameObjects.Image {
  const r = Math.round(radius);
  const key = `crate-flash|${r}`;
  bakeGraphics(scene, key, r + 2, (g) => {
    g.fillStyle(0xffffff, 0.35).fillCircle(0, 0, r);
    g.fillStyle(0xffffff, 0.6).fillCircle(0, 0, r * 0.6);
    g.fillStyle(0xffffff, 0.9).fillCircle(0, 0, r * 0.3);
  });
  return addBaked(scene, key);
}
