/**
 * Three projectiles that are tumbling things, built from the parts in tossKit.ts: the Chicken Egg
 * Blaster's eggs, the Pineapple Blaster's little pineapples and the Macaron Blaster's spray of
 * macarons in five colours with gold sparkles among them and two golden shock arcs at the muzzle
 * (as the owner's son drew it). Each thing is one shot in flight and keeps its own look.
 */

import { COLOUR, shade } from '../../../utils/colour';
import { fillSparkle4, hash01, polyline } from './drawKit';
import type { JetPoint, JetRenderer } from './projectile.types';
import { heading, isThing, outlinedOval, turned } from './tossKit';

const EGG_EVERY = 2;
const EGG_SIZE_MIN = 0.85;
const EGG_SIZE_RANGE = 0.3;
const EGG_SQUASH = 0.76;
const EGG_SPIN = 0.006;
const EGG_TRAIL_FRACTION = 0.22;
const EGG_TRAIL_ALPHA = 0.35;

const PINEAPPLE_EVERY = 2;
const PINEAPPLE_SQUASH = 0.7;
const PINEAPPLE_WOBBLE = 0.35;
const PINEAPPLE_WOBBLE_SPEED = 0.01;
const PINEAPPLE_LEAVES = 3;
const PINEAPPLE_LEAF_LENGTH = 1.1;
const PINEAPPLE_LEAF_SPREAD = 0.45;
const PINEAPPLE_HATCH_PX = 2;
const PINEAPPLE_RIND = shade(COLOUR.heatOrange, 0.8);

/** Shell and filling of each macaron, from the drawing: pink, purple, teal, chocolate, yellow. */
const MACARONS: readonly { readonly shell: number; readonly filling: number }[] = [
  { shell: 0xf48fc9, filling: 0xd9349a },
  { shell: 0x9f84d8, filling: 0x6b3fb0 },
  { shell: 0x57c2ad, filling: 0x1f6f55 },
  { shell: 0x8a5234, filling: 0xa3352b },
  { shell: 0xffe07a, filling: 0xf5f2e8 },
];
const MACARON_EVERY = 2;
const MACARON_SIZE_MIN = 0.9;
const MACARON_SIZE_RANGE = 0.5;
const MACARON_SQUASH = 0.68;
const MACARON_FILLING = 0.24;
const MACARON_SPIN = 0.004;
const MACARON_SCATTER = 0.9;
const MACARON_SPARKLE_ARM = 1.1;
const MACARON_SPARKLE_SPEED = 0.012;
const MACARON_ARCS = 2;
const MACARON_ARC_FROM_PX = 12;
const MACARON_ARC_REACH_PX = 34;
const MACARON_ARC_HALF_ANGLE = 0.95;
const MACARON_ARC_STROKE_PX = 5;
const MACARON_ARC_SPEED = 0.0045;

/** Chicken Egg Blaster: cream eggs tumbling end over end on a faint gold trail. */
export const drawEggs: JetRenderer = (f) => {
  for (const stream of f.streams) {
    polyline(f.gfx, stream, f.size * EGG_TRAIL_FRACTION, f.accent, EGG_TRAIL_ALPHA);
    for (const p of stream) {
      if (!isThing(p, EGG_EVERY)) continue;
      const seq = p.seq ?? 0;
      const r = f.size * (EGG_SIZE_MIN + EGG_SIZE_RANGE * hash01(seq));
      turned(f.gfx, p.x, p.y, hash01(seq, 2) * Math.PI * 2 + f.time * EGG_SPIN, () => {
        outlinedOval(f.gfx, r, r * EGG_SQUASH, f.colour);
        f.gfx.fillStyle(f.accent, 0.5);
        f.gfx.fillEllipse(r * 0.25, r * 0.2, r * 0.9, r * 0.6);
        f.gfx.fillStyle(COLOUR.cloud, 0.95);
        f.gfx.fillEllipse(-r * 0.3, -r * 0.25, r * 0.5, r * 0.3);
      });
    }
  }
};

/** Pineapple Blaster: little golden pineapples flying nose first, their green crowns trailing. */
export const drawPineapples: JetRenderer = (f) => {
  for (const stream of f.streams) {
    stream.forEach((p, i) => {
      if (!isThing(p, PINEAPPLE_EVERY)) return;
      const seq = p.seq ?? 0;
      const r = f.size;
      const wobble = PINEAPPLE_WOBBLE * Math.sin(f.time * PINEAPPLE_WOBBLE_SPEED + seq * 1.7);
      turned(f.gfx, p.x, p.y, heading(stream, i) + wobble, () => {
        // The crown first, so the body's outline covers its roots.
        for (let k = 0; k < PINEAPPLE_LEAVES; k++) {
          const spread = (k - (PINEAPPLE_LEAVES - 1) / 2) * PINEAPPLE_LEAF_SPREAD;
          const tipX = -r * (1 + PINEAPPLE_LEAF_LENGTH * Math.cos(spread));
          const tipY = r * PINEAPPLE_LEAF_LENGTH * Math.sin(spread);
          f.gfx.fillStyle(k % 2 === 0 ? f.accent : shade(f.accent, 0.75), 1);
          f.gfx.fillTriangle(-r * 0.6, -r * 0.35, -r * 0.6, r * 0.35, tipX, tipY);
        }
        outlinedOval(f.gfx, r, r * PINEAPPLE_SQUASH, f.colour);
        f.gfx.lineStyle(PINEAPPLE_HATCH_PX, PINEAPPLE_RIND, 0.9);
        f.gfx.lineBetween(-r * 0.45, -r * 0.5, r * 0.25, r * 0.6);
        f.gfx.lineBetween(-r * 0.05, -r * 0.65, r * 0.6, r * 0.4);
        f.gfx.lineBetween(-r * 0.45, r * 0.5, r * 0.25, -r * 0.6);
        f.gfx.lineBetween(-r * 0.05, r * 0.65, r * 0.6, -r * 0.4);
        f.gfx.fillStyle(COLOUR.cloud, 0.8);
        f.gfx.fillEllipse(r * 0.1, -r * 0.3, r * 0.5, r * 0.22);
      });
    });
  }
};

/** Two golden shock arcs opening away from the nozzle, one after the other. */
function shockArcs(f: Parameters<JetRenderer>[0], nozzle: JetPoint, angle: number): void {
  for (let k = 0; k < MACARON_ARCS; k++) {
    const phase = (f.time * MACARON_ARC_SPEED + k / MACARON_ARCS) % 1;
    f.gfx.lineStyle(MACARON_ARC_STROKE_PX * (1 - 0.5 * phase), COLOUR.sunnyGold, 1 - phase);
    f.gfx.beginPath();
    f.gfx.arc(
      nozzle.x,
      nozzle.y,
      MACARON_ARC_FROM_PX + MACARON_ARC_REACH_PX * phase,
      angle - MACARON_ARC_HALF_ANGLE,
      angle + MACARON_ARC_HALF_ANGLE,
    );
    f.gfx.strokePath();
  }
}

/** Macaron Blaster: a spray of little macarons in five colours, gold sparkles among them, shock arcs at the muzzle. */
export const drawMacarons: JetRenderer = (f) => {
  for (const stream of f.streams) {
    const nozzle = stream[0];
    if (nozzle && nozzle.seq === undefined) shockArcs(f, nozzle, heading(stream, 0));
    for (const p of stream) {
      if (p.seq === undefined) continue;
      const seq = p.seq;
      const x = p.x + (hash01(seq, 5) - 0.5) * f.size * MACARON_SCATTER;
      const y = p.y + (hash01(seq, 6) - 0.5) * f.size * MACARON_SCATTER;
      if (!isThing(p, MACARON_EVERY)) {
        // Between the macarons: a gold four-point sparkle that twinkles.
        const twinkle = 0.5 + 0.5 * Math.sin(f.time * MACARON_SPARKLE_SPEED + seq * 2.3);
        fillSparkle4(f.gfx, x, y, f.size * MACARON_SPARKLE_ARM * (0.5 + twinkle), f.accent, 0.95);
        continue;
      }
      const look = MACARONS[Math.floor(hash01(seq, 1) * MACARONS.length) % MACARONS.length];
      if (!look) continue;
      const r = f.size * (MACARON_SIZE_MIN + MACARON_SIZE_RANGE * hash01(seq));
      turned(f.gfx, x, y, hash01(seq, 2) * Math.PI * 2 + f.time * MACARON_SPIN, () => {
        outlinedOval(f.gfx, r, r * MACARON_SQUASH, look.shell);
        f.gfx.fillStyle(look.filling, 1);
        f.gfx.fillRect(-r, -r * MACARON_FILLING * 0.5, r * 2, r * MACARON_FILLING);
        f.gfx.fillStyle(COLOUR.cloud, 0.75);
        f.gfx.fillEllipse(-r * 0.3, -r * 0.38, r * 0.55, r * 0.18);
      });
    }
  }
};
