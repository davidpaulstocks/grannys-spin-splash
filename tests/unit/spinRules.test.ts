/** The earned spin: the finishes, the pegs' times, the pull and the run (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md, sections 5 and 6). */
import { describe, expect, it } from 'vitest';

import { CHARGE, PRESS } from '../../src/scenes/carnival/reward/reward.data';
import { spinLook, timesFor } from '../../src/scenes/carnival/reward/rewardRules';
import {
  cardsPerS,
  fairRing,
  finishFor,
  landingNear,
  pointerBend,
  spinAngle,
  spinBase,
  spinShape,
  type Finish,
  type SpinPlan,
} from '../../src/scenes/carnival/wheel/spin/finishRules';
import { pegTimes } from '../../src/scenes/carnival/wheel/spin/pegTimes';
import {
  chargeFor,
  drawnK,
  planSpin,
  inviteK,
  windOf,
} from '../../src/scenes/carnival/wheel/spin/pullRules';
import {
  SpinRun,
  heldClock,
  type SpinRunInput,
} from '../../src/scenes/carnival/wheel/spin/SpinRun';
import { PULL, SPIN } from '../../src/scenes/carnival/wheel/spin/spin.data';
import { nearest } from '../../src/scenes/carnival/wheel/upliftRules';

const TAU = Math.PI * 2;
const FINISHES: readonly Finish[] = ['straight', 'breath', 'rock', 'land'];

const plan = (finish: Finish, n = 8, winner = 3, ms = 1800, from = 1.3, turns = 2.5): SpinPlan => ({
  from,
  to: landingNear(n, winner, from, turns),
  ms,
  n,
  finish,
});

/** A small seeded random, so a failure can be repeated. */
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

describe('the finishes', () => {
  it('all end exactly on the winner and never go back before it', () => {
    for (const f of FINISHES)
      for (let n = 2; n <= 8; n++)
        for (let w = 0; w < n; w++) {
          const q = plan(f, n, w);
          expect(spinAngle(q, q.ms)).toBe(q.to);
          expect(nearest(n, q.to)).toBe(w);
          expect(spinBase(q, 0)).toBeCloseTo(q.from, 6);
          let last = q.from - 1e-9;
          for (let t = 0; t <= q.ms; t += 7) {
            const a = spinBase(q, t);
            expect(a).toBeGreaterThanOrEqual(last - 1e-9);
            last = a;
          }
        }
  });

  it('swing past the winner by less than half a card, so the pointer stays on it', () => {
    for (const f of FINISHES) {
      const q = plan(f);
      let over = 0;
      for (let t = 0; t <= q.ms; t++) over = Math.max(over, spinAngle(q, t) - q.to);
      expect(over).toBeLessThan((TAU / q.n) * 0.2);
      if (f === 'rock') expect(over).toBeGreaterThan((TAU / q.n) * 0.1);
    }
  });

  it('move without a jump', () => {
    for (const f of FINISHES) {
      const q = plan(f);
      for (let t = 1; t <= q.ms; t++)
        expect(Math.abs(spinAngle(q, t) - spinAngle(q, t - 1))).toBeLessThan(0.03);
    }
  });

  it('hold the breath on the last peg: the card before the winner is under the pointer, creeping', () => {
    const q = plan('breath');
    const t = q.ms - SPIN.breath.leftMs;
    expect(nearest(8, spinAngle(q, t + 100))).toBe((3 + 1) % 8);
    expect(cardsPerS(q, t + 100)).toBeLessThan(1);
    expect(nearest(8, spinAngle(q, t + SPIN.breath.creepMs + 60))).toBe(3);
  });

  it('are fast for the first two fifths, then slow for long', () => {
    const v = (u: number): number => (spinShape(u + 0.01) - spinShape(u - 0.01)) / 0.02;
    expect(v(0.2)).toBeCloseTo(v(0.38), 2);
    expect(v(0.7)).toBeLessThan(v(0.3) * 0.55);
    expect(v(0.95)).toBeLessThan(v(0.3) * 0.1);
    expect(spinShape(1)).toBeCloseTo(1, 9);
  });

  it('come round in turn; the first spin and a gold one hold their breath', () => {
    expect(finishFor(0, false)).toBe('breath');
    expect([1, 2, 3, 4].map((s) => finishFor(s, false))).toEqual([
      'straight',
      'breath',
      'rock',
      'straight',
    ]);
    expect(finishFor(1, true)).toBe('breath');
    expect(finishFor(3, false, true)).toBe('breath');
  });

  it('bend the pointer as a peg comes and let it go after', () => {
    const peg = TAU / 16; // the peg between two of eight cards
    expect(pointerBend(peg - 0.01, 8)).toBeGreaterThan(0.8);
    expect(pointerBend(0, 8)).toBeCloseTo(0, 1);
  });
});

describe('the tease', () => {
  it('never puts a gold card that is not the winner beside it', () => {
    const r = rng(11);
    for (let i = 0; i < 500; i++) {
      const n = 2 + Math.floor(r() * 7);
      const ring = Array.from({ length: n }, (_, j) => ({ id: `w${j}`, gold: false }));
      const at = Math.floor(r() * n);
      const g = Math.floor(r() * n);
      ring[g] = { id: `w${g}`, gold: true };
      const out = fairRing(ring, `w${at}`);
      expect(out.map((s) => s.id).sort()).toEqual(ring.map((s) => s.id).sort());
      expect(out[at]).toEqual(ring[at]);
      for (const by of [1, n - 1])
        if ((at + by) % n !== at) expect(out[(at + by) % n]?.gold).toBe(false);
    }
  });
});

describe('the pegs', () => {
  it("are timed to within 5 ms of the wheel's own motion, the same number whatever the finish", () => {
    const counts = new Set<number>();
    for (const f of FINISHES) {
      const q = plan(f);
      const times = pegTimes(q);
      counts.add(times.length);
      const seen: number[] = [];
      let last = Math.floor(q.from / (TAU / 8) + 0.5);
      for (let t = 0; t <= q.ms; t += 0.5) {
        const at = Math.floor(spinBase(q, t) / (TAU / 8) + 0.5);
        for (; last < at; last++) seen.push(t);
      }
      expect(times.length).toBe(seen.length);
      times.forEach((t, i) => expect(Math.abs(t - (seen[i] ?? -99))).toBeLessThan(5));
    }
    expect(counts.size).toBe(1);
  });

  it('are quick at first and slow at the end, never too quick to follow', () => {
    for (const first of [true, false])
      for (const charge of [0, CHARGE.tap, 1]) {
        const q = planSpin(spinLook(charge, first, false), {
          n: 8,
          winner: 2,
          from: 0.4,
          finish: 'straight',
          reduced: false,
        });
        const times = pegTimes(q);
        const top = Math.max(...times.map((t) => cardsPerS(q, t)));
        expect(top).toBeGreaterThan(9);
        expect(top).toBeLessThan(24);
        const gap = (times.at(-1) ?? 0) - (times.at(-2) ?? 0);
        expect(gap).toBeGreaterThan(110);
      }
  });
});

describe('the pull', () => {
  it('charges by a hold or a drag; a plain tap gives its own', () => {
    expect(chargeFor(60, 0)).toBe(CHARGE.tap);
    expect(chargeFor(CHARGE.fullMs, 0)).toBe(1);
    expect(chargeFor(60, PULL.dragPx)).toBe(1);
    expect(drawnK(0, PULL.dragPx / 2)).toBeCloseTo(0.5);
  });
  it('invites with the hand: the knob goes down with it, short of MAX, and springs back', () => {
    expect(inviteK(null)).toBe(0);
    expect(inviteK(0)).toBe(0);
    expect(inviteK(PULL.invite.downShare)).toBeCloseTo(PULL.invite.drawn);
    expect(inviteK(0.95)).toBe(0);
    expect(PULL.invite.drawn).toBeLessThan(CHARGE.tap);
  });
  it('winds back no further than forty degrees', () => {
    expect(windOf(0)).toBeCloseTo(0);
    expect(windOf(1)).toBeCloseTo((40 * Math.PI) / 180);
    expect(windOf(3)).toBe(windOf(1));
  });
});

const input = (o: Partial<SpinRunInput> = {}): SpinRunInput => ({
  n: 8,
  winner: 3,
  finish: 'straight',
  first: false,
  reduced: false,
  startMs: 2100,
  upMs: 2600,
  ...o,
});

/** Runs to the landing from `ms`, 16 ms a frame. */
function toEnd(r: SpinRun, ms: number): number {
  let t = ms;
  while (r.beat !== 'landed' && t < 20000) r.step((t += 16));
  return t;
}

describe('the run', () => {
  it('spins by itself at the end of the ready window, at the charge of a tap', () => {
    const r = new SpinRun(input());
    const due = 2600 + timesFor(false).readyMs;
    r.step(due - 1);
    expect(r.beat).toBe('ready');
    expect(r.drawn).toBeGreaterThan(CHARGE.tap * 0.9);
    expect(r.step(due + 5)).toBe(true);
    expect(r.beat).toBe('spin');
    expect(r.charge).toBe(CHARGE.tap);
  });

  it('answers no press before it is up, then pulls and spins', () => {
    const r = new SpinRun(input());
    r.step(2300);
    expect(r.press()).toBe('nothing');
    expect(r.release()).toBe(false);
    r.step(2700);
    const before = r.angle;
    expect(r.press()).toBe('pull');
    r.step(3400);
    expect(r.angle).toBeLessThan(before);
    expect(r.release()).toBe(true);
    expect(r.charge).toBe(1);
    toEnd(r, 3400);
    expect(nearest(8, r.angle)).toBe(3);
  });

  it('a press that came as the wheel swung up, still held when it is up, is the pull; one let go is not', () => {
    const held = new SpinRun(input());
    held.step(2300);
    held.press();
    held.step(2650);
    expect(held.pulling).toBe(true);
    held.step(3300);
    expect(held.release()).toBe(true);
    const tapped = new SpinRun(input());
    tapped.step(2300);
    tapped.press();
    tapped.release();
    tapped.step(2650);
    expect(tapped.pulling).toBe(false);
  });

  it('a hold is the player’s for the whole window, however early it began', () => {
    const r = new SpinRun(input());
    r.step(2700);
    r.press();
    r.step(4600);
    expect(r.pulling).toBe(true);
    expect(r.drawn).toBe(1);
  });

  it('shows only the ring from a turn before the end, long before any card is last seen', () => {
    const r = new SpinRun(input({ finish: 'breath' }));
    r.step(2700);
    expect(r.settleK).toBe(0);
    r.press();
    r.release();
    let left = -1;
    for (let t = 2700; r.beat !== 'landed'; t += 16) {
      r.step(t);
      if (left < 0 && r.settleK >= 0.4) left = (r.plan?.to ?? 0) - r.angle;
    }
    expect(left).toBeGreaterThan(TAU * 0.9);
  });

  it('a finger that never lets go does not hold the game up', () => {
    const r = new SpinRun(input());
    r.step(2700);
    r.press();
    expect(toEnd(r, 2700)).toBeLessThan(2700 + 4500);
  });

  it('the angle never jumps when it is let go or hurried', () => {
    const r = new SpinRun(input({ finish: 'breath' }));
    r.step(2700);
    r.press();
    r.drag(PULL.dragPx);
    r.step(2900);
    const a = r.angle;
    r.release();
    expect(r.angle).toBeCloseTo(a, 6);
    r.step(2900 + PRESS.spinGuardMs - 20);
    expect(r.press()).toBe('nothing');
    r.step(2900 + PRESS.spinGuardMs + 20);
    const b = r.angle;
    expect(r.press()).toBe('landWheel');
    expect(r.angle).toBeCloseTo(b, 6);
    const end = toEnd(r, 2900 + PRESS.spinGuardMs + 20);
    expect(end).toBeLessThan(2900 + PRESS.spinGuardMs + 20 + PRESS.spinLandMs + 20);
    expect(nearest(8, r.angle)).toBe(3);
  });

  it('lands on the chosen world for 1,000 pulls of every kind', () => {
    const r = rng(5);
    for (let i = 0; i < 1000; i++) {
      const n = 2 + Math.floor(r() * 7);
      const winner = Math.floor(r() * n);
      const run = new SpinRun(
        input({ n, winner, finish: finishFor(i, r() < 0.2), first: r() < 0.3, reduced: r() < 0.2 }),
      );
      let t = 2600 + r() * 1000;
      run.step(t);
      if (r() < 0.8) {
        run.press();
        run.drag(r() * 250);
        run.step((t += r() * 900));
        run.release();
        if (r() < 0.4) {
          run.step((t += r() * 1800));
          run.press();
        }
      }
      toEnd(run, t);
      expect(run.beat).toBe('landed');
      expect(nearest(n, run.angle)).toBe(winner);
      expect(run.ticks).toBe(run.pegs.length);
    }
  });
});

describe("the moment's clock while the wheel has the screen", () => {
  it('waits for the landing, then goes on from there', () => {
    expect(heldClock(600, 16, 1850, false)).toBe(616);
    expect(heldClock(1850, 16, 1850, false)).toBe(1850);
    expect(heldClock(900, 16, 1850, true)).toBe(1866);
    expect(heldClock(1866, 16, 1850, true)).toBe(1882);
  });
});
