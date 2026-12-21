import { describe, expect, it } from 'vitest';

import { WashGrid } from '../../src/scenes/restore/wash/washGrid';

const grid = (): WashGrid => new WashGrid(0, 0, 240, 120, 24);

describe('WashGrid', () => {
  it('starts all pencil', () => {
    const g = grid();
    expect(g.cols).toBe(10);
    expect(g.rows).toBe(5);
    expect(g.coverage()).toBe(0);
    expect(g.serialise()).toBe('');
  });

  it('marks the cells whose centres a circle reaches and counts each once', () => {
    const g = grid();
    const first = g.markCircle(60, 60, 30);
    expect(first).toBeGreaterThan(0);
    expect(g.isColour(60, 60)).toBe(true);
    expect(g.isColour(230, 10)).toBe(false);
    expect(g.markCircle(60, 60, 30)).toBe(0);
    expect(g.coverage()).toBeCloseTo(first / g.size);
  });

  it('marks nothing for a circle off the picture or of no size', () => {
    const g = grid();
    expect(g.markCircle(-500, -500, 30)).toBe(0);
    expect(g.markCircle(60, 60, 0)).toBe(0);
  });

  it('marks a rectangle and covers everything when it is the whole picture', () => {
    const g = grid();
    g.markRect(0, 0, 240, 120);
    expect(g.coverage()).toBe(1);
  });

  it('covers a picture whose edge is not a whole cell when the whole picture is marked', () => {
    const g = new WashGrid(0, 0, 250, 130, 24);
    g.markRect(0, 0, 250, 130);
    expect(g.coverage()).toBe(1);
  });

  it('honours the picture origin', () => {
    const g = new WashGrid(100, 50, 240, 120, 24);
    g.markCircle(112, 62, 5);
    expect(g.isColour(112, 62)).toBe(true);
    expect(g.isColour(10, 10)).toBe(false);
  });

  it('round-trips through its text', () => {
    const a = grid();
    a.markCircle(60, 60, 40);
    a.markRect(150, 0, 240, 30);
    const b = grid();
    expect(b.load(a.serialise())).toBe(true);
    expect(b.coverage()).toBeCloseTo(a.coverage());
    expect(b.serialise()).toBe(a.serialise());
    expect(b.coveredCentres()).toEqual(a.coveredCentres());
  });

  it('resamples a grid of another shape and refuses nonsense', () => {
    const a = grid();
    a.markRect(0, 0, 120, 120);
    const wide = new WashGrid(0, 0, 480, 240, 24);
    expect(wide.load(a.serialise())).toBe(true);
    expect(wide.coverage()).toBeCloseTo(0.5, 1);
    expect(wide.load('garbage')).toBe(false);
    expect(wide.load('2,2,1.1')).toBe(false);
    expect(wide.coverage()).toBeCloseTo(0.5, 1);
  });

  it('lists the cells that rebuild a layer and forgets on clear', () => {
    const g = grid();
    g.markCircle(60, 60, 30);
    const list = g.coveredCentres();
    expect(list.length).toBeGreaterThan(0);
    for (const c of list) expect(g.isColour(c.x, c.y)).toBe(true);
    g.clear();
    expect(g.coverage()).toBe(0);
  });
});
