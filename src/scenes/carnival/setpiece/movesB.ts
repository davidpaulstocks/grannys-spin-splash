/** The set pieces' moves, second half: the drop, the dart, the boomerang, the figure of eight and the parade (pure). */

import type { Bounds, Motion } from '../behaviours';
import { clamp01, fitY, floorOf, fromAbove, hash, height, restX, smooth, width } from './moveKit';
import { BOOMERANG as BO, DART, DROP, FIGURE8 as F8, PARADE, REST_PX } from './setPieceMotion.data';

/** Drop keeps its count in `amp`: bounces left while it is 0 or more, then minus the seconds it has rested. */
export function drop(m: Motion, dt: number, b: Bounds, size: number): void {
  const floor = floorOf(b, size);
  if (m.age < DROP.warn) {
    m.x = m.cx;
    m.y = b.top - size;
    m.vy = 0;
    m.amp = DROP.bounces;
    m.show = 0;
    return;
  }
  m.show = fromAbove(m.y, b, size);
  if (m.amp >= 0) {
    m.vy = Math.min(DROP.maxFall, m.vy + DROP.gravity * dt);
    m.y += m.vy * dt;
    if (m.amp < DROP.bounces) m.x += m.dir * width(b) * DROP.drift * dt;
    if (m.y >= floor && m.vy > 0) {
      m.y = floor;
      m.amp -= 1;
      m.vy = m.amp >= 0 ? -m.vy * DROP.keep : 0;
    }
    return;
  }
  m.amp -= dt;
  const away = -m.amp - 1 - DROP.rest;
  if (away <= 0) return;
  m.x += m.dir * width(b) * DROP.awaySpeed * dt;
  m.y = floor - size * 0.3 * Math.abs(Math.sin((Math.PI * away) / DROP.awayHop));
}

/** Stop `i` of a dart: -1 is where it waits, `stops` is where it leaves to; the others swap sides of the field. */
function dartStop(m: Motion, i: number, b: Bounds, size: number): { x: number; y: number } {
  if (i < 0) return { x: restX(m.dir > 0 ? -1 : 1, b, size), y: b.top + height(b) * 0.4 };
  if (i >= DART.stops) return { x: restX(m.dir > 0 ? 1 : -1, b, size), y: b.top + height(b) * 0.3 };
  const half = (i % 2 === 0) === m.dir > 0 ? 0 : 0.46;
  return {
    x: b.left + width(b) * (0.12 + 0.3 * hash(m.phase, i) + half),
    y: fitY(b.top + height(b) * (0.16 + 0.56 * hash(m.phase, i + 7)), b, size, 8),
  };
}

export function dart(m: Motion, b: Bounds, size: number): void {
  const t = m.age - DART.warn;
  const seg = DART.zip + DART.hover;
  const k = Math.floor(Math.max(0, t) / seg);
  const f = clamp01((t - k * seg) / DART.zip);
  const a = dartStop(m, k - 1, b, size);
  const z = dartStop(m, k, b, size);
  const e = smooth(f);
  m.x = a.x + (z.x - a.x) * e;
  m.y = a.y + (z.y - a.y) * e + (f >= 1 ? Math.sin(m.age * 9) * 5 : 0);
  if (k > DART.stops) m.x = a.x + m.dir * (t - k * seg) * 900;
  m.show = t < 0 || k > DART.stops ? 0 : 1;
}

export function boomerang(m: Motion, b: Bounds, size: number): void {
  const t = m.age - BO.warn;
  const x0 = restX(m.dir > 0 ? -1 : 1, b, size);
  const reach = width(b) + REST_PX - BO.inset;
  // A big piece has less room above and below: its arc is flatter.
  const fall = Math.max(10, Math.min(height(b) * BO.drop, (height(b) - size) / 2 - 2));
  if (t >= BO.dur) {
    m.x = x0 - m.dir * (t - BO.dur) * 700;
    m.y = m.cy + fall;
    m.show = 0;
    return;
  }
  const a = Math.PI * clamp01(t / BO.dur);
  m.x = x0 + m.dir * reach * Math.sin(a);
  m.y = m.cy - fall * Math.cos(a);
  m.show = t < 0 ? 0 : 1;
}

export function figure8(m: Motion, b: Bounds, size: number): void {
  const t = m.age - F8.warn;
  const wide = Math.min(width(b) * F8.wide, 420);
  const tall = Math.max(20, Math.min(height(b) * F8.tall, (height(b) - size) / 2 - 6));
  const th = -Math.PI / 2 + (Math.PI * 2 * Math.max(0, t)) / F8.period;
  const lx = m.cx + m.dir * wide * Math.sin(th);
  const ly = m.cy + tall * Math.sin(2 * th);
  const total = F8.loops * F8.period;
  const from = restX(m.dir > 0 ? -1 : 1, b, size);
  const to = restX(m.dir > 0 ? 1 : -1, b, size);
  const win = smooth(t / F8.enter);
  const wout = smooth((t - total) / F8.exit);
  m.x = t > total ? lx + (to - lx) * wout : from + (lx - from) * win;
  m.y = t > total ? ly + (m.cy - ly) * wout : m.cy + (ly - m.cy) * win;
  if (t > total + F8.exit) m.x = to + m.dir * (t - total - F8.exit) * 700;
  m.show = t < 0 || t > total + F8.exit ? 0 : 1;
}

export function parade(m: Motion, dt: number, b: Bounds, size: number): void {
  m.x += ((m.dir * (width(b) + size + 2 * REST_PX)) / PARADE.cross) * dt;
  const along = ((m.x - b.left) / width(b)) * Math.PI * 2 * PARADE.cycles;
  m.y = m.cy + height(b) * PARADE.wave * Math.sin(along);
  m.show = 1;
}
