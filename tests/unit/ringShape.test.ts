import { describe, expect, it } from 'vitest';

import { SWEEP_GAP_HALF, arcsFor, fillPieces } from '../../src/scenes/show/ringShape';

const total = (pieces: readonly { from: number; to: number }[]): number =>
  pieces.reduce((sum, p) => sum + (p.to - p.from), 0);

describe('ring shapes', () => {
  it('a held or tapped ring is whole, a swept one has gaps at left and right', () => {
    expect(arcsFor('hold')).toHaveLength(1);
    expect(arcsFor('tap')).toHaveLength(1);
    const sweep = arcsFor('sweep');
    expect(sweep).toHaveLength(2);
    expect(total(sweep)).toBeCloseTo(Math.PI * 2 - 4 * SWEEP_GAP_HALF);
  });
  it('fills a whole ring by its share', () => {
    expect(total(fillPieces(arcsFor('hold'), 0.25))).toBeCloseTo(Math.PI / 2);
    expect(total(fillPieces(arcsFor('hold'), 1))).toBeCloseTo(Math.PI * 2);
    expect(fillPieces(arcsFor('hold'), 0)).toHaveLength(0);
  });
  it('clips a fill to a swept ring and fills all of it at one', () => {
    const arcs = arcsFor('sweep');
    expect(total(fillPieces(arcs, 1))).toBeCloseTo(total(arcs));
    expect(total(fillPieces(arcs, 0.5))).toBeLessThan(total(arcs));
  });
});
