/**
 * Two projectiles made of rings and bands, built from the parts in tossKit.ts: the Hover Suck
 * Blaster's swirling suction rings and the Stretch Blue Blaster's stretchy blue band, which whips
 * from side to side as if it were snapping back.
 */

import { COLOUR, shade } from '../../../utils/colour';
import { polyline, shifted } from './drawKit';
import type { JetRenderer } from './projectile.types';
import { heading, isThing, turned } from './tossKit';

const RING_EVERY = 2;
const RING_FLAT = 0.38;
const RING_STROKE_PX = 4;
const RING_PULSE = 0.25;
const RING_PULSE_SPEED = 0.01;
const RING_GROW_ALONG = 0.6;
const RING_SWIRL_SPEED = 0.012;
const RING_DOT = 0.24;
const RING_CORE_FRACTION = 0.3;
const RING_CORE_ALPHA = 0.4;

const BAND_EDGE_SCALE = 1.35;
const BAND_SHINE_SCALE = 0.28;
const BAND_SNAP_PX = 16;
const BAND_SNAP_SPEED = 0.03;
const BAND_WAVE = 1.4;
const BAND_KNOT_EVERY = 4;
const BAND_KNOT = 0.75;

/** Hover Suck Blaster: flat rings seen edge-on that swell and spin as they fly, a gold bead running round each. */
export const drawSuction: JetRenderer = (f) => {
  for (const stream of f.streams) {
    polyline(f.gfx, stream, f.size * RING_CORE_FRACTION, f.colour, RING_CORE_ALPHA);
    const last = Math.max(1, stream.length - 1);
    stream.forEach((p, i) => {
      if (!isThing(p, RING_EVERY)) return;
      const seq = p.seq ?? 0;
      const pulse = 1 + RING_PULSE * Math.sin(f.time * RING_PULSE_SPEED + seq * 0.9);
      const r = f.size * pulse * (1 + RING_GROW_ALONG * (i / last));
      turned(f.gfx, p.x, p.y, heading(stream, i), () => {
        f.gfx.lineStyle(RING_STROKE_PX + 3, COLOUR.ink, 0.9);
        f.gfx.strokeEllipse(0, 0, r * 2 * RING_FLAT, r * 2);
        f.gfx.lineStyle(RING_STROKE_PX, seq % (RING_EVERY * 2) === 0 ? f.colour : COLOUR.cloud, 1);
        f.gfx.strokeEllipse(0, 0, r * 2 * RING_FLAT, r * 2);
        const a = f.time * RING_SWIRL_SPEED + seq;
        f.gfx.fillStyle(f.accent, 1);
        f.gfx.fillCircle(Math.cos(a) * r * RING_FLAT, Math.sin(a) * r, r * RING_DOT);
      });
    });
  }
};

/** Stretch Blue Blaster: one thick elastic band from the muzzle, whipping sideways, with knots along it. */
export const drawElastic: JetRenderer = (f) => {
  const edge = shade(f.colour, 0.55);
  for (const stream of f.streams) {
    const snap = Math.sin(f.time * BAND_SNAP_SPEED);
    const band = shifted(stream, (i, t) => Math.sin(i * BAND_WAVE) * BAND_SNAP_PX * snap * t);
    polyline(f.gfx, band, f.size * BAND_EDGE_SCALE, edge, 1);
    polyline(f.gfx, band, f.size, f.colour, 1);
    polyline(f.gfx, band, f.size * BAND_SHINE_SCALE, f.accent, 0.9);
    for (const p of band) {
      if (!isThing(p, BAND_KNOT_EVERY)) continue;
      f.gfx.fillStyle(edge, 1);
      f.gfx.fillCircle(p.x, p.y, f.size * BAND_KNOT);
      f.gfx.fillStyle(f.accent, 1);
      f.gfx.fillCircle(p.x, p.y, f.size * BAND_KNOT * 0.5);
    }
  }
};
