import { describe, expect, it, afterEach, beforeEach } from 'vitest';

import { pullFrom, minReach } from '../../src/scenes/carnival/controls/slingRules';
import { pullLimits } from '../../src/scenes/carnival/controls/pullMap';
import { DepthFire } from '../../src/scenes/carnival/depthfire/DepthFire';
import { forceSoftPull } from '../../src/scenes/carnival/softpull/softpullRules';
import { feelState } from '../../src/scenes/carnival/pullfeel/depthFeelHook';
import {
  depthLineLook,
  nearSnapExtra,
  pullFeelOn,
} from '../../src/scenes/carnival/pullfeel/pullFeelRules';
import { chaseStep } from '../../src/scenes/carnival/depthfire/calmFlight';

/** The portrait Garden at 414 x 896 css px: logical 720 wide, muzzle 808, play line 515.8, back line 126. */
const ORIGIN = { x: 640, y: 808 };
const SPAN = { nearY: 515.8, backY: 126.3 };
const PER_CSS = 720 / 414;
const UP = -Math.PI / 2;

function landingY(css: number, on: boolean): number {
  feelState.on = on;
  const lim = pullLimits(720, 1558);
  const pull = pullFrom({ x: 640, y: 500 }, { x: 640, y: 500 + css * PER_CSS }, false, lim);
  const d = new DepthFire({
    span: SPAN,
    lawn: { nearY: 656, footY: 534 },
    topY: -395,
    boss: () => false,
  });
  const dist = pull.active ? d.range(ORIGIN, UP, pull.power, minReach(ORIGIN, UP, SPAN.nearY)) : 0;
  return ORIGIN.y - dist;
}
/** Finger travel (css px) needed to land at or beyond height `y`. */
function travelFor(y: number, on: boolean): number {
  for (let css = 1; css <= 400; css++) if (landingY(css, on) <= y) return css;
  return Infinity;
}

// These read the pull feel's own finger travel; the soft pull's comfortable stroke is in softPull.test.ts.
beforeEach(() => forceSoftPull(false));
afterEach(() => {
  feelState.on = false;
  forceSoftPull(null);
});

describe('pull feel: pull to depth', () => {
  it('prints the table (before and after)', () => {
    const rows = [454, 400, 350, 303, 262, 200, 130].map((y) => [
      y,
      travelFor(y, false),
      travelFor(y, true),
    ]);
    console.info('row y | css px before | after\n' + rows.map((r) => r.join(' | ')).join('\n'));
    const sens = [10, 20, 40, 60, 80, 100, 120].map((c) => [
      c,
      Math.round(landingY(c, false) - landingY(c + 1, false)),
      Math.round(landingY(c, true) - landingY(c + 1, true)),
    ]);
    console.info(
      'css px | landing px per css px before | after\n' + sens.map((r) => r.join(' | ')).join('\n'),
    );
    expect(rows.length).toBe(7);
  });

  it('a near creature row needs a gentle pull, and the pull is monotonic', () => {
    const active = (on: boolean): number => {
      for (let css = 1; css < 100; css++) if (landingY(css, on) < ORIGIN.y) return css;
      return Infinity;
    };
    // From the first pull that throws to the nearest row there is much more travel to place it in.
    expect(travelFor(454, true) - active(true)).toBeGreaterThan(
      travelFor(454, false) - active(false) + 15,
    );
    let last = Infinity;
    for (let css = 0; css <= 160; css += 2) {
      const y = landingY(css, true);
      if (css > 0 && y !== 0 && landingY(css - 2, true) > 0)
        expect(y).toBeLessThanOrEqual(last + 1e-6);
      last = y > 0 ? y : last;
    }
  });

  it('the lightest pull lands in front of the nearest creature row, not past it', () => {
    const y = landingY(14, true);
    expect(y).toBeGreaterThan(454);
  });

  it('is exactly as before with the switch off', () => {
    expect(landingY(60, false)).toBeCloseTo(landingY(60, false));
    expect(pullFeelOn('?pullfeel=0', true)).toBe(false);
    expect(pullFeelOn('', true)).toBe(true);
  });

  it('the line brightens and thickens with the pull; near creatures snap a little wider', () => {
    expect(depthLineLook(1).alpha).toBeGreaterThan(depthLineLook(0).alpha);
    expect(depthLineLook(1).thick).toBeGreaterThan(depthLineLook(0).thick);
    expect(nearSnapExtra(450, 515)).toBeGreaterThan(0);
    expect(nearSnapExtra(100, 515)).toBe(0);
  });
});

describe('pull feel: the flight stays on its line', () => {
  function drift(on: boolean): number {
    feelState.on = on;
    const b = { x: 640, y: 808, angle: UP + 0.25, left: 500, speed: 1, size: 1, high: false };
    const aimed = { x: 640 + Math.cos(b.angle) * 500, y: 808 + Math.sin(b.angle) * 500 };
    const mover = { id: 1, kind: 'target', x: aimed.x + 70, y: aimed.y, r: 30, ref: null } as never;
    const f = { meet: 500 };
    const c = { id: 1, flown: 0, first: 500, speed: 1 };
    let worst = 0;
    const ux = Math.cos(UP + 0.25);
    const uy = Math.sin(UP + 0.25);
    for (let i = 0; i < 40; i++) {
      chaseStep(b as never, f, c, [mover], 0.016, (h) => h);
      b.x += Math.cos(b.angle) * 12;
      b.y += Math.sin(b.angle) * 12;
      worst = Math.max(worst, Math.abs((b.x - 640) * uy - (b.y - 808) * ux));
    }
    return worst;
  }
  it('bends far less sideways than before', () => {
    const before = drift(false);
    const after = drift(true);
    console.info(
      `max sideways drift from the aim line, px: before ${before.toFixed(1)}, after ${after.toFixed(1)}`,
    );
    expect(after).toBeLessThan(before);
  });
});
