import { describe, expect, it } from 'vitest';

import { layGlyphs } from '../../src/ui/glyphRowRules';
import { strokeArc } from '../../src/utils/cheapShapes';

/** A stand-in for a Phaser Graphics that records the path it is given. */
function recorder(): {
  g: Parameters<typeof strokeArc>[0];
  calls: string[];
  points: [number, number][];
} {
  const calls: string[] = [];
  const points: [number, number][] = [];
  const g = {
    beginPath: () => calls.push('begin'),
    moveTo: (x: number, y: number) => {
      calls.push('move');
      points.push([x, y]);
    },
    lineTo: (x: number, y: number) => {
      calls.push('line');
      points.push([x, y]);
    },
    closePath: () => calls.push('close'),
    strokePath: () => calls.push('stroke'),
  } as unknown as Parameters<typeof strokeArc>[0];
  return { g, calls, points };
}

describe('layGlyphs: a row of glyph pictures laid out as the one Text would draw it', () => {
  it('puts each left edge at the running sum of the advances before it', () => {
    const { xs, width } = layGlyphs([10, 12, 8], 4, 'left');
    expect(xs).toEqual([0, 10, 22]);
    // The Text's own width: the advances and one outline.
    expect(width).toBe(34);
  });

  it('centres the row on its anchor', () => {
    const { xs, width } = layGlyphs([10, 12, 8], 4, 'centre');
    expect(width).toBe(34);
    expect(xs).toEqual([-17, -7, 5]);
  });

  it('is empty for no characters', () => {
    expect(layGlyphs([], 4, 'left')).toEqual({ xs: [], width: 0 });
    expect(layGlyphs([], 4, 'centre')).toEqual({ xs: [], width: 0 });
  });
});

describe('cheap shapes: the cage drain arc, redrawn every frame with a third of the points', () => {
  it('traces a partial arc with pieces in proportion to its turn, from start to end', () => {
    const { g, calls, points } = recorder();
    strokeArc(g, 0, 0, 10, -Math.PI / 2, 0);
    // A quarter turn: nine of the thirty-six pieces.
    expect(calls.filter((c) => c === 'line')).toHaveLength(9);
    expect(points[0]?.[0]).toBeCloseTo(0, 6);
    expect(points[0]?.[1]).toBeCloseTo(-10, 6);
    expect(points.at(-1)?.[0]).toBeCloseTo(10, 6);
    expect(points.at(-1)?.[1]).toBeCloseTo(0, 6);
  });
});
