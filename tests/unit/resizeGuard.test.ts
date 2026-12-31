import { describe, expect, it } from 'vitest';
import { HOLD_MS, ResizeGuard, collapsed } from '../../src/systems/resizeGuard';

const at = (width: number, height: number): { width: number; height: number } => ({
  width,
  height,
});
const phone = (): ResizeGuard => new ResizeGuard(at(384, 789), true);

describe('the resize guard', () => {
  it('knows a collapsed frame from every size Poki shows the game at', () => {
    for (const s of [at(352, 1), at(1, 700), at(384, 199), at(0, 0)])
      expect(collapsed(s)).toBe(true);
    for (const s of [at(640, 360), at(836, 470), at(384, 707), at(568, 232)])
      expect(collapsed(s)).toBe(false);
  });

  it('sits out the Friends panel as Poki logged it, and takes the sizes that come back', () => {
    const g = phone();
    expect(g.take(at(352, 1), 0)).toBe(false);
    expect(g.take(at(352, 1), 5000)).toBe(false);
    expect(g.take(at(384, 707), 5100)).toBe(true);
    expect(g.take(at(384, 789), 5200)).toBe(true);
  });

  it('acts on a real turn at once, both ways', () => {
    const g = phone();
    expect(g.take(at(789, 384), 0)).toBe(true);
    expect(g.take(at(384, 789), 10)).toBe(true);
  });

  it('does not take a half-opened frame for a turn', () => {
    const g = phone();
    g.take(at(352, 1), 0);
    expect(g.take(at(384, 300), 100)).toBe(false);
    expect(g.take(at(384, 789), 200)).toBe(true);
    // Nor a half-closed one, before it has collapsed.
    expect(g.take(at(384, 300), 300)).toBe(false);
    expect(g.take(at(384, 1), 350)).toBe(false);
  });

  it('acts on a phone turned while the frame was away, once it has held', () => {
    const g = phone();
    g.take(at(352, 1), 0);
    expect(g.take(at(789, 384), 1000)).toBe(false);
    expect(g.take(at(789, 384), 1000 + HOLD_MS)).toBe(true);
    expect(g.take(at(384, 789), 2000)).toBe(true);
  });

  it('acts on a window squeezed until it is wider than tall, once it has held', () => {
    const g = new ResizeGuard(at(700, 900), true);
    expect(g.take(at(700, 500), 0)).toBe(false);
    expect(g.take(at(700, 480), HOLD_MS)).toBe(true);
  });

  it('acts on everything when switched off', () => {
    const g = new ResizeGuard(at(384, 789), false);
    expect(g.take(at(352, 1), 0)).toBe(true);
  });
});
