import { describe, expect, it } from 'vitest';

import {
  PICKER_TILE_HEIGHT,
  PICKER_TILE_WIDTH,
  pickerLayout,
} from '../../src/ui/grannyPickerLayout';

describe('the granny picker', () => {
  it('is one row of six on the panel it has always had when the screen is sideways', () => {
    const at = pickerLayout(6, false);
    expect(at.panel).toEqual({ x: 640, y: 366, width: 1164, height: 476 });
    expect(new Set(at.tiles.map((t) => t.top)).size).toBe(1);
    expect(at.tiles[0]).toEqual({ x: 640 - 470, top: 178 });
    expect(at.closeY).toBe(664);
  });

  it('is two rows of three on an upright screen, inside the screen with CLOSE under it', () => {
    const at = pickerLayout(6, true);
    const left = at.panel.x - at.panel.width / 2;
    const right = at.panel.x + at.panel.width / 2;
    // The upright view is 720 wide about x 640 and at least 1280 tall about y 360.
    expect(left).toBeGreaterThanOrEqual(280 + 16);
    expect(right).toBeLessThanOrEqual(1000 - 16);
    expect(at.panel.y - at.panel.height / 2 - 27).toBeGreaterThanOrEqual(-280 + 16);
    expect(at.closeY + 40).toBeLessThanOrEqual(1000 - 16);
    expect(new Set(at.tiles.map((t) => t.top)).size).toBe(2);
    for (const t of at.tiles) {
      expect(t.x - PICKER_TILE_WIDTH / 2).toBeGreaterThanOrEqual(left + 16);
      expect(t.x + PICKER_TILE_WIDTH / 2).toBeLessThanOrEqual(right - 16);
      expect(t.top + PICKER_TILE_HEIGHT).toBeLessThanOrEqual(at.panel.y + at.panel.height / 2 - 16);
    }
    // No two tiles overlap.
    at.tiles.forEach((a, i) =>
      at.tiles.slice(i + 1).forEach((b) => {
        const apart =
          Math.abs(a.x - b.x) >= PICKER_TILE_WIDTH || Math.abs(a.top - b.top) >= PICKER_TILE_HEIGHT;
        expect(apart).toBe(true);
      }),
    );
  });

  it('centres a short last row', () => {
    const at = pickerLayout(5, true);
    const last = at.tiles.slice(3);
    expect((last[0]?.x ?? 0) + (last[1]?.x ?? 0)).toBe(1280);
  });
});
