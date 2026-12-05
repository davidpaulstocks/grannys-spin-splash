/** What a themed gun's stream leaves behind its things: a ribbon of water, dots, sparkles, bubbles, fire, dust or rings. */

import type Phaser from 'phaser';

import { COLOUR, shade } from '../../../../utils/colour';
import { fillSparkle4, hash01, polyline, sampleAlong, shifted, smooth } from '../drawKit';
import type { JetPoint } from '../projectile.types';
import type { Trail } from './kit.types';

type Gfx = Phaser.GameObjects.Graphics;

/** What a trail is drawn with. */
export interface TrailCtx {
  readonly g: Gfx;
  readonly stream: readonly JetPoint[];
  readonly size: number;
  readonly colour: number;
  readonly accent: number;
  readonly time: number;
}

const RIBBON_WIDTH = 0.9;
const RIBBON_CORE = 0.35;
const WAVE_HEIGHT = 0.9;
const WAVE_LENGTH = 0.9;
const WAVE_SPEED = 0.012;
const DOT_STEP = 1.6;
const DOT_SIZE = 0.28;
const SPARKLE_STEP = 2.4;
const SPARKLE_ARM = 0.7;
const TWINKLE_SPEED = 0.012;
const BUBBLE_STEP = 2.2;
const BUBBLE_SIZE = 0.38;
const FIRE_WIDTH = 1.3;
const DUST_STEP = 0.7;
const DUST_SPREAD = 2.4;
const DUST_SIZE = 0.2;
const RING_STEP = 3;
const RING_SIZE = 0.8;

function ribbon(c: TrailCtx): void {
  const points = c.stream.map((p) => ({ ...p }));
  smooth(points);
  polyline(c.g, points, c.size * RIBBON_WIDTH, shade(c.colour, 0.7), 0.9);
  polyline(c.g, points, c.size * RIBBON_WIDTH * 0.7, c.colour, 1);
  polyline(c.g, points, c.size * RIBBON_CORE, COLOUR.cloud, 0.7);
}

function waveRibbon(c: TrailCtx): void {
  const points = c.stream.map((p) => ({ ...p }));
  smooth(points);
  const bent = shifted(
    points,
    (i, t) => Math.sin(i * WAVE_LENGTH - c.time * WAVE_SPEED) * c.size * WAVE_HEIGHT * t,
  );
  polyline(c.g, bent, c.size * RIBBON_WIDTH, shade(c.colour, 0.65), 1);
  polyline(c.g, bent, c.size * RIBBON_WIDTH * 0.6, c.colour, 1);
}

function dots(c: TrailCtx): void {
  for (const s of sampleAlong(c.stream, c.size * DOT_STEP)) {
    c.g.fillStyle(c.accent, 0.9);
    c.g.fillCircle(s.x, s.y, c.size * DOT_SIZE);
  }
}

function sparkles(c: TrailCtx): void {
  sampleAlong(c.stream, c.size * SPARKLE_STEP).forEach((s, i) => {
    const twinkle = 0.5 + 0.5 * Math.sin(c.time * TWINKLE_SPEED + i * 2.3);
    const side = (hash01(i, 3) - 0.5) * c.size * 1.6;
    fillSparkle4(
      c.g,
      s.x + s.nx * side,
      s.y + s.ny * side,
      c.size * SPARKLE_ARM * (0.5 + twinkle),
      c.accent,
      0.95,
    );
  });
}

function bubbles(c: TrailCtx): void {
  sampleAlong(c.stream, c.size * BUBBLE_STEP).forEach((s, i) => {
    const side = (hash01(i, 7) - 0.5) * c.size * 1.8;
    c.g.lineStyle(1.5, COLOUR.cloud, 0.9);
    c.g.strokeCircle(
      s.x + s.nx * side,
      s.y + s.ny * side,
      c.size * BUBBLE_SIZE * (0.6 + hash01(i)),
    );
  });
}

function fire(c: TrailCtx): void {
  const points = c.stream.map((p) => ({ ...p }));
  smooth(points);
  polyline(c.g, points, c.size * FIRE_WIDTH, COLOUR.heatOrange, 0.55);
  polyline(c.g, points, c.size * FIRE_WIDTH * 0.5, COLOUR.sunnyGold, 0.9);
}

function dust(c: TrailCtx): void {
  sampleAlong(c.stream, c.size * DUST_STEP).forEach((s, i) => {
    const side = (hash01(i, 11) - 0.5) * c.size * DUST_SPREAD * (0.3 + s.t);
    c.g.fillStyle(i % 3 === 0 ? c.accent : c.colour, 0.85);
    c.g.fillCircle(s.x + s.nx * side, s.y + s.ny * side, c.size * DUST_SIZE * (0.6 + hash01(i, 5)));
  });
}

function rings(c: TrailCtx): void {
  sampleAlong(c.stream, c.size * RING_STEP).forEach((s, i) => {
    c.g.lineStyle(2, i % 2 === 0 ? c.colour : c.accent, 0.85);
    c.g.strokeCircle(s.x, s.y, c.size * RING_SIZE * (0.5 + s.t));
  });
}

/** Each trail's drawer; 'none' draws nothing. */
export const TRAILS: Readonly<Record<Trail, (ctx: TrailCtx) => void>> = {
  none: () => undefined,
  ribbon,
  wave: waveRibbon,
  dots,
  sparkles,
  bubbles,
  fire,
  dust,
  rings,
};
