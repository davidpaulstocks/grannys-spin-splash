/** The Haunted House's quiet life: clouds cross the moon and dim its light on the floor, candles float with nobody under them, every portrait watches where the water lands, and something lives in the clock. Scenery: no hit, no aim. */

import type { Scene } from 'three';

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { atSeen, shownAt } from '../../look/life/lifePlace';
import { MID } from '../../project';
import type { AmbientLike } from '../placeStages';
import { BOXES, CANDLES, LIFE as L } from './haunted.data';
import { bakeLive } from './hauntedBake';
import { Cards } from './hauntedCards';
import { pick, type P3, type Quad } from './hauntedKit';
import { clockOf, eyesOf, grateOf, onPatch, wicksOf, windowOf } from './hauntedPlaces';
import { blinks, cloudX, flameAt, gazeAt, moonlight, strikeAt } from './hauntedRules';
import { CLOCK } from './hauntedThings';

/** Drawn over the hallway and under every body (nothing here tests depth). */
const BEHIND = 0.1;
const between = ([a, b]: readonly [number, number]): number => a + Math.random() * (b - a);
/** The moonlight on the floor is drawn in this many strips. */
const POOL_ROWS = 10;
/** How near a splash puts a floating candle out, px, and for how long. */
const OUT = { near: 70, s: 1.8 };

export function hauntedLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const art = bakeLive(low ? 0.7 : 1);
  const cards = new Cards(scene, 90, art, BEHIND, false);
  const light = new Cards(scene, 50, art, BEHIND + 0.02, true);
  let strike = -between(L.clock.everyS) / 2;
  let seen = { x: MID.x as number, y: MID.y * 1.7, left: 0 };
  const looks: [number, number][] = [];
  const out: number[] = [];

  const floating = (s: Stage, i: number, t: number): { x: number; y: number; z: number; h: number } | null => {
    const c = pick(s, CANDLES)[i];
    if (!c) return null;
    const [x, y, z, h] = c;
    const at = atSeen(s, x, y, z);
    const real = (h * s.height) / seenAt(z);
    return {
      x: at.x,
      y: at.y + real * L.candle.bob * Math.sin(t * L.candle.hz * 6.283 + i * 1.9),
      z: at.z,
      h: real,
    };
  };

  /** The night, its clouds and the window's bars over them. */
  const window = (s: Stage, t: number): void => {
    const w = windowOf(s);
    const rect = (x0: number, x1: number, y0: number, y1: number): Quad => [
      [x0, y1, w.z],
      [x1, y1, w.z],
      [x1, y0, w.z],
      [x0, y0, w.z],
    ];
    cards.put('night', rect(-w.half, w.half, w.foot, w.foot + w.h));
    for (let i = 0; i < 2; i++) {
      const cx = cloudX(i, t) * w.half;
      const [half, up] = [w.half * 0.8, w.half * 0.4];
      const [a, b] = [Math.max(-w.half, cx - half), Math.min(w.half, cx + half)];
      if (b <= a) continue;
      const cy = w.foot + w.h * (0.5 + (i ? -0.13 : 0.06));
      cards.put('cloud', rect(a, b, cy - up, cy + up), [1, 1, 1], 0.92, [(a - cx + half) / half / 2, 0, (b - cx + half) / half / 2, 1]);
    }
    cards.put('frame', rect(-w.half, w.half, w.foot, w.foot + w.h));
    // Its light on the floor, longer and wider toward the eye.
    const [z0, z1] = [w.z + w.half * 0.5, w.z + w.half * 6.6];
    const y = s.floorY + 2;
    // In rows, so the bars stay straight as it widens.
    const half = (k: number): number => w.half * (1.05 + 0.75 * k);
    for (let i = 0; i < POOL_ROWS; i++) {
      const [a, b] = [i / POOL_ROWS, (i + 1) / POOL_ROWS];
      const [za, zb] = [z0 + (z1 - z0) * a, z0 + (z1 - z0) * b];
      const q: Quad = [
        [-half(a), y, za],
        [half(a), y, za],
        [half(b), y, zb],
        [-half(b), y, zb],
      ];
      light.put('pool', q, [1, 1, 1], 0.4 * moonlight(t), [0, a, 1, b]);
    }
  };

  /** Round warm light lying on the floor. */
  const warm = (x: number, y: number, z: number, r: number, a: number): void =>
    light.put(
      'glow',
      [
        [x - r, y + 2, z - r],
        [x + r, y + 2, z - r],
        [x + r, y + 2, z + r],
        [x - r, y + 2, z + r],
      ],
      [1, 0.9, 0.8],
      a,
    );

  const portraits = (s: Stage, dt: number, t: number): void => {
    const slow = Math.min(1, dt * L.eyes.speed);
    if ((seen.left -= dt) <= 0) seen = { x: MID.x + 130 * Math.sin(t * 0.5), y: MID.y * 1.6, left: 0 };
    eyesOf(s).forEach((e, i) => {
      const mid = e.patch.at(0, 0);
      const p = shownAt(s, mid[0], mid[1], mid[2] / s.d);
      const [gx, gy] = gazeAt(MID.x + p.x, MID.y - p.y, seen.x, seen.y);
      const look = (looks[i] ??= [0, 0]);
      look[0] += (gx - look[0]) * slow;
      look[1] += (gy - look[1]) * slow;
      if (blinks(e.sitter, t)) cards.put('lid', onPatch(e.patch, 0, 0, e.r * 1.36, e.r * 1.5));
      else cards.put('pupil', onPatch(e.patch, look[0] * e.r * 0.5, look[1] * e.r * 0.62, e.r * 0.72));
    });
  };

  const clock = (s: Stage, dt: number, t: number): void => {
    strike += dt;
    if (strike > L.clock.forS) strike = -between(L.clock.everyS);
    const c = clockOf(s);
    const w = (c.h * BOXES.clock[2]) / BOXES.clock[3];
    const swing = L.clock.swing * Math.sin(t * L.clock.hz * 6.283);
    const nail: P3 = [c.x, c.y + c.h * (1 - CLOCK.nail), c.z + 1];
    const long = c.h * 0.3;
    // Hung by its top: its foot is where a card's foot would be, turned about the nail.
    cards.stand('pendulum', nail[0] + Math.sin(swing) * long, nail[1] - Math.cos(swing) * long, nail[2], w * 0.32, long, swing);
    const u = strikeAt(strike);
    if (u.up > 0.02) cards.stand('spook', c.x, c.y + c.h * (1 - CLOCK.hatch), c.z + 2, w * 0.62, w * 0.62 * Math.min(1.2, u.up), u.lean, 1, [0, 0, 1, Math.min(1, u.up)]);
  };

  return {
    /** Every portrait turns to look at a splash, and a floating candle near it goes out. */
    scare(s: Stage, x: number, y: number): void {
      seen = { x, y, left: L.eyes.holdS };
      pick(s, CANDLES).forEach(([cx, cy, z], i) => {
        const at = atSeen(s, cx, cy, z);
        const p = shownAt(s, at.x, at.y, z);
        if (Math.hypot(MID.x + p.x - x, MID.y - p.y - y) < OUT.near) out[i] = OUT.s;
      });
    },
    step(s: Stage, dt: number, t: number): void {
      cards.begin();
      light.begin();
      window(s, t);
      portraits(s, dt, t);
      // The fire in its grate, and the warmth it throws on the wall and the floor.
      const g = grateOf(s);
      const f = flameAt(7, t);
      const [fw, fh] = [g.half * f.wide, g.h * L.fire.h * f.tall];
      cards.put('fire', [g.at(-fw, fh), g.at(fw, fh), g.at(fw, g.h * 0.03), g.at(-fw, g.h * 0.03)]);
      const mid = g.at(0, 0);
      warm(mid[0] - g.half * 1.2, mid[1], mid[2], g.half * 3.6, 0.8 * f.light);
      clock(s, dt, t);

      const { wicks, feet } = wicksOf(s);
      feet.forEach((p, i) => warm(p.x, p.y, p.z, p.h * 0.8, 0.55 * flameAt(i + 20, t).light));
      wicks.forEach((p, i) => {
        const l = flameAt(i, t);
        cards.stand('flame', p.x, p.y, p.z, p.h * 0.7 * l.wide, p.h * l.tall, l.lean);
        const r = p.h * L.flame.glow;
        light.stand('glow', p.x, p.y + p.h * 0.4 - r / 2, p.z, r, r, 0, l.light * 0.34);
      });
      pick(s, CANDLES).forEach((_, i) => {
        if (low && i % 3 === 2) return;
        const c = floating(s, i, t);
        if (!c) return;
        const l = flameAt(i + 11, t);
        const wide = c.h * 0.44;
        const lean = 0.1 * Math.sin(t * 0.9 + i);
        cards.stand('candle', c.x, c.y, c.z, wide, c.h, lean);
        const left = (out[i] = Math.max(0, (out[i] ?? 0) - dt));
        // Put out, it stays out a moment and then catches again by itself.
        const lit = Math.min(1, Math.max(0, 1 - left * 3));
        if (lit <= 0) return;
        const top = c.y + c.h * 0.92;
        cards.stand('flame', c.x - Math.sin(lean) * c.h, top, c.z, wide * 1.05 * l.wide * lit, c.h * 0.62 * l.tall * lit, l.lean);
        const r = c.h * 3.4;
        light.stand('glow', c.x, top + c.h * 0.24 - r / 2, c.z, r, r, 0, l.light * 0.42 * lit);
      });
      if (!s.tall) {
        const at = atSeen(s, 0, 1.02, -1);
        const h = (0.2 * s.height) / seenAt(-1);
        const a = 0.05 * Math.sin(t * 0.8);
        cards.stand('chandelier', at.x + Math.sin(a) * h, at.y - h, at.z, h * 1.41, h, a);
      }
      cards.end();
      light.end();
    },
    destroy(): void {
      cards.destroy();
      light.destroy();
      art.dispose();
    },
  };
}
