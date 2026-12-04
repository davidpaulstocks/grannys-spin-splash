import { describe, expect, it } from 'vitest';

import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { gridCell, listenLayout } from '../../src/scenes/listen/listenLayout';

const CENTRE_X = 640;
const BUTTON_HALF_HEIGHT = 32;

describe('the listening page layout', () => {
  const sideways = { top: 0, left: 0, right: 1280, bottom: 720, portrait: false };
  const upright = { top: -280, left: 280, right: 1000, bottom: 1000, portrait: true };

  it.each([sideways, upright])(
    'keeps every world button on the screen and off its neighbours',
    (screen) => {
      const at = listenLayout(screen);
      expect(at.buttonWidth).toBeLessThan(at.spacingX);
      const cells = WORLD_DEFS.map((_, index) => gridCell(at, index, CENTRE_X));
      for (const cell of cells) {
        expect(cell.x - at.buttonWidth / 2).toBeGreaterThanOrEqual(screen.left);
        expect(cell.x + at.buttonWidth / 2).toBeLessThanOrEqual(screen.right);
        expect(cell.y + BUTTON_HALF_HEIGHT).toBeLessThanOrEqual(screen.bottom);
      }
      expect(new Set(cells.map((cell) => `${cell.x},${cell.y}`)).size).toBe(WORLD_DEFS.length);
    },
  );

  it.each([sideways, upright])('keeps the card clear of the title and the grid', (screen) => {
    const at = listenLayout(screen);
    expect(at.card.y - at.card.height / 2).toBeGreaterThan(at.titleY);
    expect(at.card.y + at.card.height / 2).toBeLessThan(at.gridTop - BUTTON_HALF_HEIGHT);
    expect(at.card.width).toBeLessThanOrEqual(screen.right - screen.left);
  });

  it('is five across sideways and two across upright', () => {
    expect(listenLayout(sideways).columns).toBe(5);
    expect(listenLayout(upright).columns).toBe(2);
  });
});
