/**
 * Three projectiles that fly nose first, built from the parts in tossKit.ts: the Snake Blaster's
 * green venom drops (it spits them in pairs, one from each fang), the Peacock Blaster's fan of
 * feathers with eye spots and the Crystal Blaster's red crystal shards edged in electric blue.
 */

import { COLOUR, shade } from '../../../utils/colour';
import { hash01, polyline } from './drawKit';
import type { JetRenderer } from './projectile.types';
import { TOSS_OUTLINE_PX, fillKite, heading, isThing, turned } from './tossKit';

const VENOM_EVERY = 2;
const VENOM_TAIL = 1.9;
const VENOM_STRAND_FRACTION = 0.25;
const VENOM_STRAND_ALPHA = 0.45;
const VENOM_PULSE = 0.12;
const VENOM_PULSE_SPEED = 0.012;

const FEATHER_EVERY = 2;
const FEATHER_FRONT = 1.9;
const FEATHER_BACK = 2.3;
const FEATHER_HALF = 0.75;
const FEATHER_FLUTTER = 0.3;
const FEATHER_FLUTTER_SPEED = 0.014;
const FEATHER_EYE = 0.48;
const FEATHER_SHAFT_PX = 1.5;

const SHARD_EVERY = 2;
const SHARD_FRONT = 2.4;
const SHARD_BACK = 1.3;
const SHARD_HALF = 0.7;
const SHARD_SIZE_MIN = 0.8;
const SHARD_SIZE_RANGE = 0.5;
const SHARD_GLOW_ALPHA = 0.35;
const SHARD_ARC_FRACTION = 0.3;
const SHARD_ARC_ALPHA = 0.7;

/** Snake Blaster: glossy green venom drops with long tails, spat in pairs. */
export const drawVenom: JetRenderer = (f) => {
  const dark = shade(f.colour, 0.55);
  for (const stream of f.streams) {
    polyline(f.gfx, stream, f.size * VENOM_STRAND_FRACTION, f.colour, VENOM_STRAND_ALPHA);
    stream.forEach((p, i) => {
      if (!isThing(p, VENOM_EVERY)) return;
      const seq = p.seq ?? 0;
      const r = f.size * (1 + VENOM_PULSE * Math.sin(f.time * VENOM_PULSE_SPEED + seq));
      turned(f.gfx, p.x, p.y, heading(stream, i), () => {
        const edge = r + TOSS_OUTLINE_PX;
        f.gfx.fillStyle(dark, 1);
        f.gfx.fillTriangle(0, -edge, 0, edge, -r * VENOM_TAIL - TOSS_OUTLINE_PX, 0);
        f.gfx.fillCircle(0, 0, edge);
        f.gfx.fillStyle(f.colour, 1);
        f.gfx.fillTriangle(0, -r, 0, r, -r * VENOM_TAIL, 0);
        f.gfx.fillCircle(0, 0, r);
        f.gfx.fillStyle(f.accent, 0.9);
        f.gfx.fillCircle(r * 0.2, r * 0.2, r * 0.45);
        f.gfx.fillStyle(COLOUR.cloud, 0.95);
        f.gfx.fillCircle(r * 0.25, -r * 0.35, r * 0.28);
      });
    });
  }
};

/** Peacock Blaster: feathers flying point first, each with a gold and blue eye spot, fluttering as they go. */
export const drawFeathers: JetRenderer = (f) => {
  const deep = shade(f.colour, 0.6);
  for (const stream of f.streams) {
    stream.forEach((p, i) => {
      if (!isThing(p, FEATHER_EVERY)) return;
      const seq = p.seq ?? 0;
      const r = f.size;
      const flutter = FEATHER_FLUTTER * Math.sin(f.time * FEATHER_FLUTTER_SPEED + seq * 1.3);
      turned(f.gfx, p.x, p.y, heading(stream, i) + flutter, () => {
        fillKite(
          f.gfx,
          r * FEATHER_FRONT + TOSS_OUTLINE_PX,
          r * FEATHER_BACK + TOSS_OUTLINE_PX,
          r * FEATHER_HALF + TOSS_OUTLINE_PX,
          COLOUR.ink,
        );
        fillKite(f.gfx, r * FEATHER_FRONT, r * FEATHER_BACK, r * FEATHER_HALF, f.colour);
        fillKite(f.gfx, r * FEATHER_FRONT * 0.8, r * FEATHER_BACK * 0.5, r * 0.4, f.accent, 0.85);
        f.gfx.lineStyle(FEATHER_SHAFT_PX, deep, 1);
        f.gfx.lineBetween(-r * FEATHER_BACK, 0, r * 0.2, 0);
        // The eye spot, near the tip.
        f.gfx.fillStyle(COLOUR.sunnyGold, 1);
        f.gfx.fillCircle(r * 0.75, 0, r * FEATHER_EYE);
        f.gfx.fillStyle(deep, 1);
        f.gfx.fillCircle(r * 0.85, 0, r * FEATHER_EYE * 0.55);
      });
    });
  }
};

/** Crystal Blaster: red crystal shards edged in electric blue, a thin blue arc of charge between them. */
export const drawCrystals: JetRenderer = (f) => {
  const facet = shade(f.colour, 1.45);
  for (const stream of f.streams) {
    polyline(f.gfx, stream, f.size * SHARD_ARC_FRACTION, f.accent, SHARD_ARC_ALPHA);
    stream.forEach((p, i) => {
      if (!isThing(p, SHARD_EVERY)) return;
      const seq = p.seq ?? 0;
      const r = f.size * (SHARD_SIZE_MIN + SHARD_SIZE_RANGE * hash01(seq));
      turned(f.gfx, p.x, p.y, heading(stream, i) + (hash01(seq, 3) - 0.5) * 0.5, () => {
        fillKite(
          f.gfx,
          r * SHARD_FRONT * 1.25,
          r * SHARD_BACK * 1.4,
          r * 1.3,
          f.accent,
          SHARD_GLOW_ALPHA,
        );
        fillKite(
          f.gfx,
          r * SHARD_FRONT + TOSS_OUTLINE_PX * 1.6,
          r * SHARD_BACK + TOSS_OUTLINE_PX * 1.6,
          r * SHARD_HALF + TOSS_OUTLINE_PX * 1.6,
          f.accent,
        );
        fillKite(f.gfx, r * SHARD_FRONT, r * SHARD_BACK, r * SHARD_HALF, f.colour);
        fillKite(f.gfx, r * SHARD_FRONT * 0.85, r * 0.2, r * SHARD_HALF * 0.4, facet, 0.9);
      });
    });
  }
};
