import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { pullFrom, minReach } from '../../src/scenes/carnival/controls/slingRules';
import { pullLimits } from '../../src/scenes/carnival/controls/pullMap';
import { DepthFire } from '../../src/scenes/carnival/depthfire/DepthFire';
import { feelState } from '../../src/scenes/carnival/pullfeel/depthFeelHook';
import { forceSoftPull } from '../../src/scenes/carnival/softpull/softpullRules';
import { TOUCH_TRAVEL_SCALE } from '../../src/scenes/carnival/pullfeel/pullfeel.data';

/** The portrait Garden at 414 x 896 css px: logical 720 wide. */
const ORIGIN = { x: 640, y: 808 };
const SPAN = { nearY: 515.8, backY: 126.3 };
const PER_CSS = 720 / 414;
const UP = -Math.PI / 2;
/** The limits before this change (feel on, no touch scale): 3% dead zone, 36% full. */
const OLD = { minPx: 0.03 * 720, fullPx: 0.36 * 720 };

/** `forgiving` on the old build: a power that saturated at 55% of the pull, never under 0.12. */
function powerOf(css: number, forgiving: boolean, after: boolean) {
  const lim = after ? pullLimits(720, 1558, 1, true) : OLD;
  const p = pullFrom(
    { x: 640, y: 300 },
    { x: 640, y: 300 + css * PER_CSS },
    forgiving && after,
    lim,
  );
  return !after && forgiving ? { ...p, power: Math.max(0.12, Math.min(1, p.power / 0.55)) } : p;
}

function landing(css: number, forgiving: boolean, after: boolean): number {
  feelState.on = true;
  const pull = powerOf(css, forgiving, after);
  const d = new DepthFire({
    span: SPAN,
    lawn: { nearY: 656, footY: 534 },
    topY: -395,
    boss: () => false,
  });
  const dist = pull.active ? d.range(ORIGIN, UP, pull.power, minReach(ORIGIN, UP, SPAN.nearY)) : 0;
  return ORIGIN.y - dist;
}
function travel(y: number, forgiving: boolean, after: boolean): number {
  for (let css = 1; css <= 400; css++) if (landing(css, forgiving, after) <= y) return css;
  return Infinity;
}
function fullAt(forgiving: boolean, after: boolean): number {
  feelState.on = true;
  for (let css = 1; css <= 400; css++) {
    if (powerOf(css, forgiving, after).power >= 0.999) return css;
  }
  return Infinity;
}

// The doubled travel is the finger's pull as it was before the soft pull (`softPull.test.ts` covers the comfortable stroke).
beforeEach(() => forceSoftPull(false));
afterEach(() => {
  feelState.on = false;
  forceSoftPull(null);
});

describe('touch travel: about twice the finger travel for full power', () => {
  it('prints the table and doubles the travel', () => {
    const ys = [454, 400, 350, 303, 262, 200, 130];
    const rows = ys.map((y) =>
      [
        y,
        travel(y, false, false),
        travel(y, false, true),
        travel(y, true, false),
        travel(y, true, true),
      ].join(' | '),
    );
    const full = [
      fullAt(false, false),
      fullAt(false, true),
      fullAt(true, false),
      fullAt(true, true),
    ];
    process.stdout.write(
      'row y | css px: before | after | first-3 before | first-3 after\n' +
        rows.join('\n') +
        `\nfull power css px: ${full.join(' | ')}\n`,
    );
    expect(fullAt(false, true) / fullAt(false, false)).toBeGreaterThan(1.8);
    expect(fullAt(true, true)).toBeGreaterThan(fullAt(true, false) * 1.8);
  });

  it('the first three shots no longer fill early', () => {
    expect(fullAt(true, true)).toBeGreaterThanOrEqual(fullAt(false, true) - 1);
  });

  it('full power stays reachable on a phone (fits the screen with room to spare)', () => {
    expect(pullLimits(720, 1558, 1, true).fullPx).toBeLessThan(1558 * 0.4);
  });

  it('the lightest pull still lands in front of the nearest row', () => {
    expect(landing(14, true, true)).toBeGreaterThan(454);
  });

  it('is exactly as before with the pull feel off, and on a wide desktop view', () => {
    feelState.on = false;
    expect(pullLimits(720, 1558, 1, true).fullPx).toBeCloseTo(0.43 * 720, 0);
    feelState.on = true;
    expect(pullLimits(1280, 720).fullPx).toBeCloseTo(0.36 * 720, 5);
    expect(pullLimits(1280, 720, 1, true).fullPx).toBeCloseTo(0.36 * 720 * TOUCH_TRAVEL_SCALE, 5);
  });
});
