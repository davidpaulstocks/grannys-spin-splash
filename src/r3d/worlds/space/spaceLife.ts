/** What stands and moves at the moon base: stars twinkle and fall, the Earth stands over the hills with the old station going by, rocks hang and turn, the dish sweeps, screens blink, a rover does its round, and a light runs up the landing strip. Scenery: no hit, no aim. Drawn over the still ground and under every body. */

import type { Scene } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { AmbientLike } from '../placeStages';
import { Cards, shapeOf, type P3 } from './Cards';
import { sheetOf } from './spaceBake';
import { DRIFTERS, HILLS, SKY, STARS, STRIP, THINGS_TALL, THINGS_WIDE, WORKS, type SpaceProp } from './space.data';
import { far, pick, reach, stripHalf, tallAt, xAt } from './spaceKit';
import { crossing, lampAt, puffAt, shootingAt, starAt } from './spaceRules';

const MAX_CARDS = 160;
const MAX_LIGHTS = 80;
const TAU = Math.PI * 2;
const COOL = [0.62, 0.9, 1] as const;
const WARM = [1, 0.86, 0.45] as const;
const ROSE = [1, 0.5, 0.8] as const;

/** A card turned about its own middle, which stands at (`x`, `y`). */
function hung(c: Cards, id: SpaceProp, x: number, y: number, z: number, h: number, turn: number, look: Parameters<Cards['put']>[2] = {}): void {
  const [w, k, n] = [(h * shapeOf(id)) / 2, Math.cos(turn), Math.sin(turn)];
  const p = (i: number, j: number): P3 => [x + i * k - j * n, y + i * n + j * k, z];
  c.put(id, [p(-w, h / 2), p(w, h / 2), p(w, -h / 2), p(-w, -h / 2)], look);
}

/** Stars, a shooting one, the two worlds and the station. */
function drawSky(c: Cards, s: Stage, t: number, low: boolean): void {
  const z = SKY.z;
  const up = (h: number): number => s.floorY + tallAt(s, h, z);
  const [from, to] = [pick(s, STARS.from), pick(s, STARS.to)];
  for (let i = 0; i < (low ? STARS.low : STARS.n); i++) {
    const p = starAt(i, t);
    hung(c, 'star', p.x * reach(s, z), up(from + (to - from) * p.up), z * s.d, tallAt(s, pick(s, STARS.h), z) * p.size, 0, { a: p.a, rgb: i % 5 ? [1, 1, 1] : WARM });
  }
  const f = shootingAt(t);
  if (f) {
    const dx = (f.x + f.way * f.k * STARS.shoot.run) * reach(s, z) * 0.8;
    hung(c, 'streak', dx, up(from + (to - from) * (f.up - f.k * 0.34)), z * s.d, tallAt(s, pick(s, STARS.shoot.h), z), f.way * -0.32, { a: f.a, flip: f.way < 0 });
  }
  const { planet, station, earth } = SKY;
  hung(c, 'planet', xAt(s, pick(s, planet.x), z), up(pick(s, planet.y)), z * s.d, tallAt(s, pick(s, planet.h), z), 0.03 * Math.sin(t * 0.13));
  const k = crossing(t + 14, station.crossS, station.restS);
  if (k !== null) hung(c, 'station', k * (reach(s, z) + tallAt(s, 0.05, z)), up(pick(s, station.y) + 0.02 * Math.cos(k * 1.4)), z * s.d, tallAt(s, pick(s, station.h), z), (t / station.turnS) * TAU);
  // Only what is over the hills' feet: the rest of her would lie on the ground this side of them.
  const [ex, ey, eh] = [xAt(s, pick(s, earth.x), z), up(pick(s, earth.y)), tallAt(s, pick(s, earth.h), z)];
  const foot = s.floorY + tallAt(s, 0.004, z);
  const q = (x: number, y: number): P3 => [ex + (x * eh) / 2, y, z * s.d];
  c.put('earth', [q(-1, ey + eh / 2), q(1, ey + eh / 2), q(1, foot), q(-1, foot)], { down: (ey + eh / 2 - foot) / eh });
}

/** The far line of the moon, in panels that meet as mirrors. */
function drawHills(c: Cards, s: Stage): void {
  for (const r of HILLS) {
    const h = tallAt(s, pick(s, r.h), r.z);
    const wide = h * shapeOf(r.prop);
    const side = reach(s, r.z);
    const [top, foot] = [s.floorY + h, s.floorY - h * 0.04];
    for (let x = -side - wide * r.at, i = 0; x < side; x += wide, i++)
      c.put(r.prop, [[x, top, r.z * s.d], [x + wide, top, r.z * s.d], [x + wide, foot, r.z * s.d], [x, foot, r.z * s.d]], { rgb: r.rgb, flip: i % 2 === 1 });
  }
}

function drawDrifters(c: Cards, s: Stage, t: number, low: boolean, kick: number): void {
  for (const [i, d] of pick(s, DRIFTERS).entries()) {
    if (low && d.extra) continue;
    const bob = Math.sin((t / d.lapS) * TAU + i * 2) * 0.012;
    hung(c, d.prop, xAt(s, d.x, d.z), s.floorY + tallAt(s, d.y + bob + kick * 0.03, d.z), d.z * s.d, tallAt(s, d.h, d.z), (t / d.spinS) * TAU + kick * 0.8, { rgb: far(d.z) });
  }
}

/** The dish on its legs, and the two desks with what their screens show. */
function drawDish(c: Cards, l: Cards, s: Stage, t: number): void {
  const w = WORKS.dish;
  const [z, h] = [pick(s, w.z), pick(s, w.h)];
  const [x, big] = [xAt(s, pick(s, w.x), z), tallAt(s, h, z)];
  c.stand('legs', x, s.floorY, z * s.d, big * 0.6, { rgb: far(z) });
  const sweep = Math.sin((t / w.sweepS) * TAU);
  hung(c, 'dish', x, s.floorY + big * 0.86, z * s.d, big, sweep * w.swing + 0.2, { rgb: far(z), flip: true });
  hung(l, 'glow', x + big * 0.34, s.floorY + big * 1.2, z * s.d, big * 0.3, 0, { rgb: ROSE, a: 0.35 + 0.35 * Math.sin(t * 3) });
}
function drawDesks(c: Cards, l: Cards, s: Stage, t: number, flash: number): void {
  for (const [i, d] of pick(s, WORKS.desks).entries()) {
    const h = tallAt(s, d.h, d.z);
    const w = h * shapeOf('console');
    const x = xAt(s, d.x, d.z);
    c.stand('console', x, s.floorY, d.z * s.d, h, { flip: d.flip });
    const beat = Math.floor(t / WORKS.blinkS) + i;
    for (const [k, nx] of [-0.22, 0.22].entries()) {
      const lit = 0.86 + 0.14 * Math.sin(t * 9 + k * 2) + flash * 0.6;
      hung(c, (beat + k) % 2 ? 'screen_a' : 'screen_b', x + nx * w, s.floorY + h * 0.78, d.z * s.d, h * 0.29, 0, { rgb: [lit, lit, lit] });
    }
    hung(l, 'glow', x, s.floorY + h * 0.78, d.z * s.d, h * 1.7, 0, { rgb: beat % 2 ? COOL : ROSE, a: 0.26 + flash * 0.4 });
  }
}

function drawRover(c: Cards, s: Stage, t: number): void {
  const r = WORKS.rover;
  const k = crossing(t, r.crossS, r.restS);
  if (k === null) return;
  const h = tallAt(s, pick(s, r.h), r.z);
  const hop = Math.abs(Math.sin(t * 2.1)) * h * r.hop;
  const way = Math.floor(t / (r.crossS + r.restS)) % 2 ? -1 : 1;
  c.stand('rover', way * k * (reach(s, r.z) + h * 2), s.floorY + hop, r.z * s.d, h, { rgb: far(r.z), flip: way < 0 }, Math.sin(t * 4.2) * 0.05);
}

/** The lamps along the strip, farthest first, and the light that runs from one to the next. */
function drawLamps(c: Cards, l: Cards, s: Stage, t: number, flash: number): void {
  const n = STRIP.plates / 2;
  const x = stripHalf(s, pick(s, STRIP.half)) * STRIP.lamp.out;
  for (let i = n - 1; i >= 0; i--) {
    const z = STRIP.near - ((i + 0.8) * (STRIP.near - STRIP.far)) / n;
    // As tall as each other: they shrink with distance as the strip does.
    const h = pick(s, STRIP.lamp.h) * s.height * 1.4;
    const lit = Math.min(1, lampAt(i, n, t) + flash);
    for (const side of [-1, 1]) {
      c.stand('lamp', side * x, s.floorY, z * s.d, h);
      l.stand('beam', side * x, s.floorY + h * 0.7, z * s.d, h * 4, { rgb: COOL, a: lit * 0.42 });
      hung(l, 'glow', side * x, s.floorY + h * 0.72, z * s.d, h * (1.4 + 1.1 * lit), 0, { rgb: WARM, a: lit * 0.7 });
    }
  }
}

function drawSteam(c: Cards, s: Stage, t: number, x: number, z: number, h: number): void {
  const { n, lifeS } = WORKS.steam;
  for (let i = 0; i < n; i++) {
    const p = puffAt(i, n, t, lifeS);
    hung(c, 'glow', x + p.way * p.out * h * 0.34, s.floorY + h * 0.05, z * s.d, h * 0.2 * p.size, 0, { rgb: [0.95, 0.92, 1], a: p.a });
  }
}

export function spaceLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const cards = new Cards(scene, MAX_CARDS, sheetOf(low ? 0.7 : 1), 0.1);
  const lights = new Cards(scene, MAX_LIGHTS, sheetOf(low ? 0.7 : 1), 0.11, true);
  let kick = 0;
  return {
    /** A splash close by: every lamp and screen flares, and the rocks jump. */
    scare(): void {
      kick = 1;
    },
    step(s: Stage, dt: number, t: number): void {
      kick = Math.max(0, kick - dt * 1.4);
      const things = (s.tall ? THINGS_TALL : THINGS_WIDE).filter((p) => !p.flat && !(low && p.extra));
      cards.begin();
      lights.begin();
      drawSky(cards, s, t, low);
      drawHills(cards, s);
      let [rover, dish] = [false, false];
      for (const p of things) {
        // The two that move stand in among the still ones, by depth.
        if (!rover && p.z > WORKS.rover.z) {
          rover = true;
          drawRover(cards, s, t);
        }
        if (!dish && p.z > pick(s, WORKS.dish.z)) {
          dish = true;
          drawDish(cards, lights, s, t);
        }
        const h = tallAt(s, p.h, p.z);
        const x = xAt(s, p.x, p.z);
        if (p.prop === 'rocket') drawSteam(cards, s, t, x, p.z, h);
        cards.stand(p.prop, x, s.floorY, p.z * s.d, h, { rgb: far(p.z), ...(p.flip ? { flip: true } : {}) });
        if (p.prop === 'crystal') hung(lights, 'glow', x, s.floorY + h * 0.5, p.z * s.d, h * 2.2, 0, { rgb: COOL, a: 0.3 + 0.1 * Math.sin(t * 1.3 + p.x * 9) + kick * 0.3 });
      }
      drawDrifters(cards, s, t, low, kick);
      drawDesks(cards, lights, s, t, kick);
      drawLamps(cards, lights, s, t, kick * 0.6);
      cards.end();
      lights.end();
    },
    destroy(): void {
      cards.destroy();
      lights.destroy();
    },
  };
}
