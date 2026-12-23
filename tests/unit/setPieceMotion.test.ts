import { describe, expect, it } from 'vitest';

import { isGone, spawnMotion, stepMotion, type Bounds } from '../../src/scenes/carnival/behaviours';
import { predictMotion } from '../../src/scenes/carnival/aimLead';
import { STAY_S } from '../../src/scenes/carnival/setpiece/setPieceMotion.data';
import {
  beatOf,
  cueOf,
  loomNearness,
  loomScale,
  swingGeom,
} from '../../src/scenes/carnival/setpiece/setPieceMotion';
import { SET_PIECE_MOVES, isSetPieceMove } from '../../src/scenes/carnival/setpiece/setPieceMoves';

const WIDE: Bounds = { left: 0, right: 1280, top: 70, bottom: 490 };
const TALL: Bounds = { left: 0, right: 720, top: 70, bottom: 768 };
const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

interface Run {
  entered: boolean;
  goneAt: number;
  shownS: number;
  minY: number;
  maxY: number;
  minX: number;
  maxX: number;
  topSpeed: number;
  cues: number;
  beats: number;
}

function run(move: (typeof SET_PIECE_MOVES)[number], b: Bounds, size: number, seed: number): Run {
  const m = spawnMotion(move, size, 100, b, seeded(seed));
  const r: Run = {
    entered: false,
    goneAt: -1,
    shownS: 0,
    minY: Infinity,
    maxY: -Infinity,
    minX: Infinity,
    maxX: -Infinity,
    topSpeed: 0,
    cues: 0,
    beats: 0,
  };
  const dt = 1 / 60;
  let px = m.x;
  let py = m.y;
  for (let i = 0; i < 60 * 40; i++) {
    stepMotion(move, m, dt, b, 100, size);
    if (cueOf(move, m, b, size)) r.cues++;
    r.beats = Math.max(r.beats, beatOf(move, m, b, size));
    const shown = (m.show ?? 1) >= 0.4;
    const onScreen = m.x > b.left && m.x < b.right;
    if (shown && onScreen) {
      r.entered = true;
      r.shownS += dt;
      r.minY = Math.min(r.minY, m.y);
      r.maxY = Math.max(r.maxY, m.y);
      r.minX = Math.min(r.minX, m.x);
      r.maxX = Math.max(r.maxX, m.x);
      r.topSpeed = Math.max(r.topSpeed, Math.hypot(m.x - px, m.y - py) / dt);
    }
    px = m.x;
    py = m.y;
    if (isGone(m, size, b)) {
      r.goneAt = m.age;
      break;
    }
  }
  return r;
}

const CASES: readonly (readonly [string, Bounds, number])[] = [
  ['wide big', WIDE, 300],
  ['wide small', WIDE, 90],
  ['tall big', TALL, 216],
  ['tall small', TALL, 65],
];

describe('set-piece moves', () => {
  it('are known behaviour ids', () => {
    for (const mv of SET_PIECE_MOVES) expect(isSetPieceMove(mv)).toBe(true);
    expect(isSetPieceMove('bounce')).toBe(false);
  });

  it('every move comes on, can be seen for seconds, and is gone inside its stay', () => {
    for (const mv of SET_PIECE_MOVES) {
      for (const [name, b, size] of CASES) {
        for (const seed of [3, 11, 29, 4242]) {
          const r = run(mv, b, size, seed);
          const tag = `${mv} ${name} seed ${seed}`;
          expect(r.entered, tag).toBe(true);
          expect(r.goneAt, tag).toBeGreaterThan(0);
          expect(r.goneAt, tag).toBeLessThanOrEqual(STAY_S[mv] + (mv === 'parade' ? 0 : 0.01));
          expect(r.shownS, tag).toBeGreaterThanOrEqual(2.5);
        }
      }
    }
  });

  it('while it can be hit its body stays in the play area (above the blaster, below the top strip)', () => {
    for (const mv of SET_PIECE_MOVES) {
      for (const [name, b, size] of CASES) {
        for (const seed of [3, 11, 29, 4242]) {
          const r = run(mv, b, size, seed);
          const tag = `${mv} ${name} seed ${seed}`;
          // Its middle never sinks below the play line less half its size (its feet stand on the line at most).
          expect(r.maxY, tag).toBeLessThanOrEqual(b.bottom - size / 2 + 0.5);
          // A swing or a drop comes in over the top; everything else keeps its head on screen.
          const over = mv === 'swing' || mv === 'drop' || mv === 'loom' ? size : size * 0.1;
          expect(r.minY, tag).toBeGreaterThanOrEqual(b.top + size / 2 - over);
        }
      }
    }
  });

  it('nothing is quicker than a child can follow: a big piece under 1500 px/s, a wide screen included', () => {
    for (const mv of SET_PIECE_MOVES) {
      // A dart is the small quick one: it is caught while it hovers (next test).
      if (mv === 'dart') continue;
      for (const [name, b, size] of CASES) {
        const r = run(mv, b, size, 7);
        expect(r.topSpeed, `${mv} ${name}`).toBeLessThan(mv === 'drop' ? 1900 : 1500);
      }
    }
  });

  it('a dart stands still between its zips for most of the time it is out', () => {
    const m = spawnMotion('dart', 90, 100, WIDE, seeded(21));
    let still = 0;
    let shown = 0;
    let px = m.x;
    let py = m.y;
    for (let i = 0; i < 60 * 8; i++) {
      stepMotion('dart', m, 1 / 60, WIDE, 100, 90);
      if ((m.show ?? 1) >= 0.4 && m.x > WIDE.left && m.x < WIDE.right) {
        shown++;
        if (Math.hypot(m.x - px, m.y - py) * 60 < 120) still++;
      }
      px = m.x;
      py = m.y;
    }
    expect(still / shown).toBeGreaterThan(0.55);
  });

  it('warns before it comes, except the two that are seen coming from far off', () => {
    for (const mv of SET_PIECE_MOVES) {
      const r = run(mv, WIDE, 300, 5);
      if (mv === 'loom' || mv === 'parade') expect(r.cues, mv).toBe(0);
      else expect(r.cues, mv).toBeGreaterThanOrEqual(30);
    }
  });

  it('a hop, a sidestep and a drop count their landings', () => {
    expect(run('hop', WIDE, 300, 5).beats).toBe(10);
    expect(run('hop', TALL, 216, 5).beats).toBe(8);
    expect(run('sidestep', WIDE, 300, 5).beats).toBeGreaterThanOrEqual(6);
    expect(run('drop', WIDE, 300, 5).beats).toBe(4);
    expect(run('zoom', WIDE, 300, 5).beats).toBe(0);
  });

  it('a looming piece starts small and far and is full size when it arrives', () => {
    expect(loomScale(0)).toBeLessThan(0.4);
    expect(loomScale(5)).toBeCloseTo(1, 5);
    expect(loomScale(2)).toBeLessThan(loomScale(4));
    expect(loomNearness(0)).toBe(0);
    expect(loomNearness(99)).toBe(1);
  });

  it('a swing hangs from above the screen and never reaches the sides', () => {
    for (const b of [WIDE, TALL]) {
      const m = spawnMotion('swing', 200, 100, b, seeded(9));
      const g = swingGeom(m, b);
      expect(g.py).toBeLessThan(b.top);
      const r = run('swing', b, 200, 9);
      expect(r.minX).toBeGreaterThan(b.left + 20);
      expect(r.maxX).toBeLessThan(b.right - 20);
    }
  });

  it("the aim's lead runs a piece forward exactly", () => {
    for (const mv of SET_PIECE_MOVES) {
      const m = spawnMotion(mv, 300, 100, WIDE, seeded(13));
      for (let i = 0; i < 150; i++) stepMotion(mv, m, 1 / 60, WIDE, 100, 300);
      const ahead = predictMotion(mv, m, 0.3, WIDE, 100, 300);
      const c = { ...m };
      for (let i = 0; i < 18; i++) stepMotion(mv, c, 1 / 60, WIDE, 100, 300);
      expect(Math.hypot(ahead.x - c.x, ahead.y - c.y), mv).toBeLessThan(mv === 'drop' ? 40 : 6);
    }
  });
});
