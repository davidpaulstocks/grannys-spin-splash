import { describe, expect, it } from 'vitest';

import {
  clampScroll,
  contentHeight,
  flingAfter,
  flingStart,
  isTap,
  maxScroll,
  rowCount,
  scrollThumb,
  scrollToShow,
  shownTiles,
  TAP_SLOP_PX,
  tileAt,
  tileCentre,
  type GridShape,
} from '../../src/ui/swipe/swipeScroll';

/** Eighty guns, three across, in a window a little over three rows tall: the Guns picker upright. */
const GUNS: GridShape = {
  columns: 3,
  tileWidth: 216,
  tileHeight: 190,
  gap: 12,
  count: 80,
  windowHeight: 628,
};

describe('a swipeable grid', () => {
  it('measures its rows and how far it can scroll', () => {
    expect(rowCount(GUNS)).toBe(27);
    expect(contentHeight(GUNS)).toBe(27 * 190 + 26 * 12);
    expect(maxScroll(GUNS)).toBe(contentHeight(GUNS) - 628);
    expect(maxScroll({ ...GUNS, count: 6 })).toBe(0);
  });

  it('never scrolls past either end', () => {
    expect(clampScroll(GUNS, -50)).toBe(0);
    expect(clampScroll(GUNS, 1e9)).toBe(maxScroll(GUNS));
    expect(clampScroll(GUNS, 400)).toBe(400);
  });

  it('puts each tile in its column and row', () => {
    expect(tileCentre(GUNS, 0)).toEqual({ x: 108, y: 95 });
    expect(tileCentre(GUNS, 2)).toEqual({ x: 108 + 2 * 228, y: 95 });
    expect(tileCentre(GUNS, 3)).toEqual({ x: 108, y: 95 + 202 });
  });

  it('finds the tile under a finger, and nothing in a gap or past the last tile', () => {
    for (const index of [0, 1, 5, 40, 79]) {
      const at = tileCentre(GUNS, index);
      expect(tileAt(GUNS, at.x, at.y)).toBe(index);
    }
    expect(tileAt(GUNS, 220, 95)).toBe(-1); // the gap between the first two tiles
    expect(tileAt(GUNS, 108, 195)).toBe(-1); // the gap under the first row
    expect(tileAt(GUNS, -5, 95)).toBe(-1);
    const last = tileCentre(GUNS, 80);
    expect(tileAt(GUNS, last.x, last.y)).toBe(-1); // the empty place after gun 80
  });

  it('builds only the rows in or next to the window', () => {
    const atTop = shownTiles(GUNS, 0);
    expect(atTop[0]).toBe(0);
    expect(atTop.length).toBeLessThanOrEqual(5 * 3);
    const atEnd = shownTiles(GUNS, maxScroll(GUNS));
    expect(atEnd[atEnd.length - 1]).toBe(79);
    expect(atEnd.length).toBeLessThan(20);
    // Every tile whose row touches the window is in the list.
    const middle = shownTiles(GUNS, 1000);
    for (let index = 0; index < GUNS.count; index++) {
      const y = tileCentre(GUNS, index).y;
      const inWindow = y + 95 > 1000 && y - 95 < 1000 + GUNS.windowHeight;
      if (inWindow) expect(middle).toContain(index);
    }
  });

  it('scrolls to show a tile without leaving the grid', () => {
    expect(scrollToShow(GUNS, 0)).toBe(0);
    expect(scrollToShow(GUNS, 79)).toBe(maxScroll(GUNS));
    const mid = scrollToShow(GUNS, 40);
    const y = tileCentre(GUNS, 40).y;
    expect(y).toBeGreaterThan(mid);
    expect(y).toBeLessThan(mid + GUNS.windowHeight);
    expect(scrollToShow(GUNS, 999)).toBe(maxScroll(GUNS));
  });

  it('tells a tap from a drag', () => {
    expect(isTap(0, 0)).toBe(true);
    expect(isTap(5, -6)).toBe(true);
    expect(isTap(0, TAP_SLOP_PX)).toBe(false);
    expect(isTap(30, 0)).toBe(false);
  });

  it('lets a flick carry on, slow down and stop', () => {
    expect(flingStart(100)).toBeLessThan(10);
    expect(flingStart(-100)).toBeGreaterThan(-10);
    let speed = flingStart(2);
    let travelled = 0;
    let steps = 0;
    while (speed !== 0 && steps < 1000) {
      travelled += speed * 16;
      speed = flingAfter(speed, 16);
      steps++;
    }
    expect(speed).toBe(0);
    expect(travelled).toBeGreaterThan(300);
    expect(travelled).toBeLessThan(1500);
    expect(flingAfter(0.001, 16)).toBe(0);
  });

  it('draws a scroll thumb only when there is something to scroll', () => {
    expect(scrollThumb({ ...GUNS, count: 6 }, 0, 628, 48)).toBeNull();
    const top = scrollThumb(GUNS, 0, 628, 48);
    const end = scrollThumb(GUNS, maxScroll(GUNS), 628, 48);
    expect(top?.top).toBe(0);
    expect(top?.height).toBeGreaterThanOrEqual(48);
    expect((end?.top ?? 0) + (end?.height ?? 0)).toBeCloseTo(628);
  });
});
