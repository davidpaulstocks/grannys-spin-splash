import { describe, expect, it } from 'vitest';

import { ghostReserve } from '../../src/scenes/concert/ghostReserve';
import { ghostSpot } from '../../src/scenes/concert/ghostSeatRules';
import { layoutBand } from '../../src/utils/grid';
import { bandMaxPerRow } from '../../src/scenes/game/gigLayout';

const AREA = { x: 100, y: 100, width: 1000, height: 400 };

describe('ghostReserve', () => {
  it('keeps one place free while a seat is still to buy, none when the band is full', () => {
    expect(ghostReserve(1, 8)).toBe(1);
    expect(ghostReserve(7, 8)).toBe(1);
    expect(ghostReserve(8, 8)).toBe(0);
  });

  it('puts the musicians and the ghost in one layout, so the ghost never lands on a musician', () => {
    for (let seated = 1; seated < 8; seated += 1) {
      const count = seated + ghostReserve(seated, 8);
      const { positions } = layoutBand(
        count,
        AREA.x,
        AREA.y,
        AREA.width,
        AREA.height,
        bandMaxPerRow(count),
      );
      const ghost = ghostSpot(AREA, seated);
      positions.slice(0, seated).forEach((p) => {
        expect(Math.hypot(p.x - ghost.x, p.y - ghost.y)).toBeGreaterThan(ghost.radius);
      });
    }
  });
});
