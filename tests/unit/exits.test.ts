import { describe, expect, it } from 'vitest';

import type { Bounds, Motion } from '../../src/scenes/carnival/behaviours';
import { GANG_TARGETS } from '../../src/scenes/carnival/gang/gangDefs';
import { exitClassOf } from '../../src/scenes/carnival/hitfeel/exits/exitClass';
import {
  exitLook,
  planExit,
  secondsInView,
  type ExitPlan,
} from '../../src/scenes/carnival/hitfeel/exits/exitPaths';
import {
  GLASS_HIT_MS,
  GLASS_MS,
  glassLook,
  glassWide,
  splatsNow,
} from '../../src/scenes/carnival/hitfeel/exits/glassRules';
import {
  EXITS,
  EXIT_CLASS_OF,
  EXIT_MIN_SCALE,
  GLASS,
} from '../../src/scenes/carnival/hitfeel/exits/reactions.data';
import { splatFrame } from '../../src/scenes/carnival/hitfeel/splatRules';
import { HIT_SPLAT } from '../../src/scenes/carnival/hitfeel/hitfeel.data';
import { FLIGHT, type Reaction } from '../../src/scenes/carnival/reactions.data';
import { startFlight, stepFlight, watchFlight } from '../../src/scenes/carnival/targetFlight';
import { TARGET_DEFS } from '../../src/scenes/carnival/targets.data';

const PHONE: Bounds = { left: 280, right: 1000, top: -150, bottom: 520 };
const DESK: Bounds = { left: 0, right: 1280, top: 60, bottom: 480 };
const CLASSES = Object.keys(EXITS) as ExitPlan['cls'][];

describe('which way a creature leaves', () => {
  it('goes by what it is', () => {
    const of = (id: string) => {
      const d = [...TARGET_DEFS, ...GANG_TARGETS].find((t) => t.id === id);
      return d && exitClassOf(d);
    };
    expect(of('gang_pip')).toBe('ground');
    expect(of('gang_crowling')).toBe('flier');
    expect(of('balloons')).toBe('balloon');
    expect(of('gang_snail')).toBe('heavy');
    expect(of('gang_sergeant')).toBe('heavy');
    expect(of('jelly')).toBe('soft');
    expect(of('tea_cosy_ghost')).toBe('ghost');
    expect(of('cupcake')).toBe('treat');
  });
  it('every name in the table is a creature of the game, and every way is used', () => {
    const all = [...TARGET_DEFS, ...GANG_TARGETS];
    const ids = new Set(all.map((d) => d.id));
    for (const id of Object.keys(EXIT_CLASS_OF)) expect(ids.has(id), id).toBe(true);
    const used = new Set(all.map(exitClassOf));
    for (const c of CLASSES) expect(used.has(c), c).toBe(true);
  });
});

describe('an exit can be watched', () => {
  it('is in the play area for a quarter of a second or more, from anywhere, struck from anywhere, on any screen', () => {
    let least = 9;
    for (const area of [PHONE, DESK])
      for (const cls of CLASSES)
        for (const size of [90, 130, 400])
          for (const fx of [0.02, 0.3, 0.5, 0.98])
            for (const fy of [0.05, 0.5, 0.95])
              for (const [dx, dy] of [
                [0, -1],
                [1, -0.2],
                [-0.7, -0.7],
              ] as const) {
                const p = planExit(
                  cls,
                  area.left + fx * (area.right - area.left),
                  area.top + fy * (area.bottom - area.top),
                  size,
                  dx,
                  dy,
                  area,
                );
                least = Math.min(least, secondsInView(p, EXITS[cls].seconds * EXIT_MIN_SCALE));
              }
    expect(least).toBeGreaterThanOrEqual(0.25);
  });
  it('starts where the creature stood, and goes the way the bomb did', () => {
    for (const cls of CLASSES) {
      const right = planExit(cls, 640, 200, 130, 1, -0.5, PHONE);
      const left = planExit(cls, 640, 200, 130, -1, -0.5, PHONE);
      const o = exitLook(right, 0);
      expect(Math.hypot(o.x - 640, o.y - 200)).toBeLessThan(1);
      expect(right.side).toBe(1);
      expect(left.side).toBe(-1);
    }
    const a = exitLook(planExit('ground', 640, 300, 130, 1, -0.5, PHONE), 0.6);
    const b = exitLook(planExit('ground', 640, 300, 130, -1, -0.5, PHONE), 0.6);
    expect(a.x).toBeGreaterThan(640);
    expect(b.x).toBeLessThan(640);
  });
});

/** A flight stepped to its end: where it could knock somebody, frame by frame. */
function reach(r: Reaction, ux: number, uy: number, x: number, y: number, watched: boolean) {
  const f = startFlight(r, ux, uy);
  if (watched) watchFlight(f, 0.8);
  const m = { x, y } as Motion;
  const at: string[] = [];
  for (let i = 0; i < 200 && f.t < f.max; i++) {
    stepFlight(f, m, 120, PHONE, 1 / 60);
    if (f.t >= f.max || f.spent) break;
    at.push(`${m.x.toFixed(4)},${m.y.toFixed(4)}`);
  }
  return at;
}

describe("the knock's reach", () => {
  it('is frame for frame what it was, for every flight', () => {
    for (const r of Object.keys(FLIGHT) as Reaction[])
      for (const [ux, uy] of [
        [0, -1],
        [0.6, -0.8],
        [-1, 0],
      ] as const)
        for (const [x, y] of [
          [640, 200],
          [350, 450],
          [980, 0],
        ] as const) {
          const was = reach(r, ux, uy, x, y, false);
          expect(reach(r, ux, uy, x, y, true)).toEqual(was);
        }
  });
  it('is none for one that used to go where it stood', () => {
    const f = startFlight('flop', 1, 0);
    watchFlight(f, 0.6, false);
    const m = { x: 640, y: 200 } as Motion;
    stepFlight(f, m, 120, PHONE, 1 / 60);
    expect(f.spent).toBe(true);
    expect(m.x).toBe(640);
  });
});

describe('splat on the glass', () => {
  const ask = { bullseye: false, chain: 1, roll: 0.9, sinceMs: 9999, danger: false };
  it('comes for a bullseye, a fifth of a chain, or one kill in six', () => {
    expect(splatsNow(ask)).toBe(false);
    expect(splatsNow({ ...ask, bullseye: true })).toBe(true);
    expect(splatsNow({ ...ask, chain: GLASS.chainEvery })).toBe(true);
    expect(splatsNow({ ...ask, chain: 0 })).toBe(false);
    expect(splatsNow({ ...ask, roll: 0.1 })).toBe(true);
    let n = 0;
    for (let i = 0; i < 600; i++) if (splatsNow({ ...ask, roll: i / 600 })) n++;
    expect(n).toBe(100);
  });
  it('never twice in two and a half seconds, and never while a boss is about to strike', () => {
    expect(splatsNow({ ...ask, bullseye: true, sinceMs: 2499 })).toBe(false);
    expect(splatsNow({ ...ask, bullseye: true, sinceMs: 2500 })).toBe(true);
    expect(splatsNow({ ...ask, bullseye: true, danger: true })).toBe(false);
  });
  it('is over well before the next may come, slides for 300 ms and is about 45% of a phone wide', () => {
    expect(GLASS_MS).toBeLessThan(GLASS.gapMs / 2);
    expect(GLASS.slideMs).toBe(300);
    expect(glassWide(720, 1558) / 720).toBeCloseTo(0.45);
    expect(glassWide(1280, 720)).toBeLessThan(310);
    expect(glassLook(GLASS_HIT_MS - 1)?.smear).toBe(0);
    expect(glassLook(GLASS_HIT_MS + 60)?.smear).toBeGreaterThan(0.4);
    expect(glassLook(GLASS_MS)).toBeNull();
  });
});

describe('the painted splat', () => {
  it('is on for the whole hold and gone a tenth of a second after', () => {
    expect(splatFrame(0, -70)?.frame).toBe(0);
    expect(splatFrame(20, -50)?.frame).toBe(1);
    expect(splatFrame(69, -1)).toEqual({ frame: 2, grow: 1, alpha: HIT_SPLAT.alpha });
    expect(splatFrame(80, 10)?.frame).toBe(3);
    expect(splatFrame(150, 80)?.frame).toBe(4);
    expect(splatFrame(200, HIT_SPLAT.fadeMs)).toBeNull();
  });
});
