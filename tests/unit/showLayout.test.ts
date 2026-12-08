import { afterEach, describe, expect, it } from 'vitest';

import { COIN_PLATE, PIP_RADIUS, showLayout } from '../../src/scenes/show/showLayout';
import { BOTTOM_CLEAR_UPRIGHT, MIN_TAP, TOP_CLEAR_UPRIGHT } from '../../src/ui/menu/menuFrame';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view } from '../../src/utils/view';

afterEach(() => {
  setViewWidth(DESIGN_WIDTH);
});

interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

function boxes(): Record<string, Box> {
  const l = showLayout();
  const half = l.pauseSize / 2;
  const named: Record<string, Box> = {
    plate: {
      left: l.coinPlate.x,
      top: l.coinPlate.y,
      right: l.coinPlate.x + l.coinPlate.width,
      bottom: l.coinPlate.y + l.coinPlate.height,
    },
    bar: {
      left: l.bar.x,
      top: l.bar.y,
      right: l.bar.x + l.bar.width,
      bottom: l.bar.y + l.bar.height,
    },
    pause: {
      left: l.pause.x - half,
      top: l.pause.y - half,
      right: l.pause.x + half,
      bottom: l.pause.y + half,
    },
  };
  l.pips.forEach((p, i) => {
    named[`pip${i}`] = { left: p.x - p.r, top: p.y - p.r, right: p.x + p.r, bottom: p.y + p.r };
  });
  return named;
}

function overlap(a: Box, b: Box): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

function expectSensible(): void {
  const all = boxes();
  for (const [name, box] of Object.entries(all)) {
    expect(box.left, name).toBeGreaterThanOrEqual(view.left);
    expect(box.right, name).toBeLessThanOrEqual(view.right);
    expect(box.top, name).toBeGreaterThanOrEqual(view.top);
    expect(box.bottom, name).toBeLessThanOrEqual(view.bottom);
  }
  const names = Object.keys(all);
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const a = all[names[i] as string] as Box;
      const b = all[names[j] as string] as Box;
      expect(overlap(a, b), `${names[i]} overlaps ${names[j]}`).toBe(false);
    }
  }
  expect(showLayout().pauseSize).toBeGreaterThanOrEqual(MIN_TAP);
}

describe('the Show HUD sideways', () => {
  it('fits the design box with nothing overlapping', () => {
    expectSensible();
    const l = showLayout();
    expect(l.coinPlate.x + l.coinPlate.width / 2).toBe(640);
    expect(l.coinPlate.width).toBe(COIN_PLATE.width);
    expect(l.bar.y + l.bar.height).toBeLessThanOrEqual(720);
    expect(l.pips[0].r).toBe(PIP_RADIUS);
  });

  it('fits a wider phone, pinned to its edges', () => {
    setViewWidth(1560);
    expectSensible();
    expect(showLayout().pips[0].x).toBeLessThan(0 + PIP_RADIUS + 24);
  });
});

describe('the Show HUD upright', () => {
  it('keeps the top and bottom strips clear on a tall phone', () => {
    setViewSize({ width: 720, height: 1560, portrait: true });
    expectSensible();
    const l = showLayout();
    expect(l.coinPlate.y).toBeGreaterThanOrEqual(view.top + TOP_CLEAR_UPRIGHT);
    expect(l.bar.y + l.bar.height).toBeLessThanOrEqual(view.bottom - BOTTOM_CLEAR_UPRIGHT);
  });

  it('fits a tablet held upright, centred on its own width', () => {
    setViewSize({ width: 1040, height: 1280, portrait: true });
    expectSensible();
    const l = showLayout();
    expect(l.coinPlate.x + l.coinPlate.width / 2).toBe((view.left + view.right) / 2);
  });
});
