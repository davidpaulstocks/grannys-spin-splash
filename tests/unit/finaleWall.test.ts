import { afterEach, describe, expect, it } from 'vitest';

import { BANDLEADERS } from '../../src/entities/bandleader/bandleader.data';
import {
  FINALE_BAND,
  FINALE_ID,
  FINALE_WORLD,
  isFinale,
  showWorldFor,
} from '../../src/entities/world/finale.data';
import { SPINNER_DEFS } from '../../src/entities/spinner/spinner.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { bandMaxPerRow, gigWallArea } from '../../src/scenes/game/gigLayout';
import { actSizes, fullBand, gigForBand } from '../../src/scenes/show/showRules';
import { fitScaleForBand, layoutBand } from '../../src/utils/grid';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view } from '../../src/utils/view';

afterEach(() => {
  setViewWidth(DESIGN_WIDTH);
});

const SIZES = [
  { width: 1280, height: 720, portrait: false },
  { width: 1560, height: 720, portrait: false },
  { width: 720, height: 1280, portrait: true },
  { width: 720, height: 1560, portrait: true },
  { width: 1040, height: 1280, portrait: true },
] as const;

/** A bandleader's picture should still read on a hub: its spinner is at least this many px in radius. */
const MIN_RADIUS = 34;

describe('the Grand Finale world', () => {
  it('is not one of the places, is made from the Garden and seats twenty-five', () => {
    expect(WORLD_DEFS.map((w) => w.id)).not.toContain(FINALE_ID);
    expect(MAP_PLACES.map((p) => p.id)).not.toContain(FINALE_ID);
    expect(FINALE_WORLD.types).toEqual(WORLD_DEFS[0]?.types);
    expect(FINALE_BAND).toBe(25);
    expect(fullBand(FINALE_WORLD)).toBe(25);
    expect(actSizes(25)).toEqual([4, 15, 25]);
  });

  it('puts a bandleader on every hub, in the order of the journey', () => {
    expect(FINALE_WORLD.seatPictures).toHaveLength(25);
    expect(FINALE_WORLD.seatPictures).toEqual(BANDLEADERS.map((l) => l.spriteKey));
    expect(BANDLEADERS.map((l) => l.worldId)).toEqual(MAP_PLACES.map((p) => p.id));
  });

  it('is found by its id, and every other id gets its own place', () => {
    expect(isFinale('finale')).toBe(true);
    expect(isFinale('garden')).toBe(false);
    expect(showWorldFor('finale')).toBe(FINALE_WORLD);
    expect(showWorldFor('kitchen').id).toBe('kitchen');
    expect(showWorldFor('nowhere')).toBe(WORLD_DEFS[0]);
  });

  it('lays out each act with its own count', () => {
    for (const count of actSizes(25)) expect(gigForBand(FINALE_WORLD, count).band).toBe(count);
  });
});

describe('the Grand Finale wall fits', () => {
  for (const size of SIZES) {
    it(`seats 25 in the clear at ${size.width}x${size.height}`, () => {
      setViewSize(size);
      const area = gigWallArea(FINALE_WORLD.wallArea ?? { x: 0, y: 0, width: 0, height: 0 });
      const perRow = bandMaxPerRow(25);
      expect(perRow).toBe(size.portrait ? 5 : 7);
      const layout = layoutBand(25, area.x, area.y, area.width, area.height, perRow);
      expect(layout.positions).toHaveLength(25);
      expect(layout.rows).toBe(size.portrait ? 5 : 4);
      const maxRadius = Math.max(
        ...FINALE_WORLD.types.map((k) => SPINNER_DEFS.find((d) => d.type === k)?.r ?? 0),
      );
      const radius =
        fitScaleForBand(layout.cols, layout.rows, area.width, area.height, maxRadius) * maxRadius;
      expect(radius).toBeGreaterThanOrEqual(MIN_RADIUS);
      for (const p of layout.positions) {
        expect(p.x - radius).toBeGreaterThanOrEqual(view.left);
        expect(p.x + radius).toBeLessThanOrEqual(view.right);
        expect(p.y - radius).toBeGreaterThanOrEqual(view.top);
        expect(p.y + radius).toBeLessThanOrEqual(view.bottom);
      }
      // No two neighbours touch.
      for (const [i, a] of layout.positions.entries()) {
        for (const b of layout.positions.slice(i + 1)) {
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(radius * 2);
        }
      }
    });
  }

  it('leaves the rows of the other bands as they were: no world needs the wider rows', () => {
    setViewSize(SIZES[0]);
    expect(bandMaxPerRow(21)).toBeUndefined();
    expect(bandMaxPerRow(12)).toBeUndefined();
    setViewSize(SIZES[2]);
    expect(bandMaxPerRow(21)).toBe(4);
    expect(bandMaxPerRow(9)).toBe(3);
  });
});
