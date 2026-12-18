import { afterEach, describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import {
  BUTTON_HEIGHT,
  BUTTON_HEIGHT_UPRIGHT,
  BUY_SAFE_MARGIN,
  buyBarLayout,
  type BuyRect,
} from '../../src/scenes/concert/buyBarLayout';
import { concertLeaderSpot } from '../../src/scenes/concert/concertLeaderSpot';
import { wallBottomFor } from '../../src/scenes/show/leaderRules';
import { buyOffers, nextBlasterOf, shownFor } from '../../src/scenes/concert/buyOffers';
import type { ConcertEconomy } from '../../src/scenes/concert/concertEconomy.types';
import { fillStep, ghostSpot } from '../../src/scenes/concert/ghostSeatRules';
import { gigWallArea } from '../../src/scenes/game/gigLayout';
import { showLayout } from '../../src/scenes/show/showLayout';
import { SaveManager } from '../../src/systems/SaveManager';
import { BOTTOM_CLEAR_UPRIGHT, MIN_TAP } from '../../src/ui/menu/menuFrame';
import { DESIGN_WIDTH, setViewSize, setViewWidth, view } from '../../src/utils/view';
import type { SaveData } from '../../src/types/save';

afterEach(() => setViewWidth(DESIGN_WIDTH));

/** A plain economy: the real one is tested in concertSim.test.ts. */
const CONCERT_ECONOMY: ConcertEconomy = {
  seatPrice: (_place, seat) => seat * 10,
  incomeScale: () => 1,
  blasterPrice: (rung) => rung * 1000,
  helperPrice: (_place, level) => 500 + level * 100,
};

const SIZES = [
  { name: '1280x720', width: 1280, height: 720, portrait: false },
  { name: '1560x720', width: 1560, height: 720, portrait: false },
  { name: '720x1280', width: 720, height: 1280, portrait: true },
  { name: '1040x1280', width: 1040, height: 1280, portrait: true },
] as const;

function overlap(a: BuyRect, b: BuyRect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

function fresh(): SaveData {
  localStorage.clear();
  return new SaveManager().load();
}

describe('the buy bar layout', () => {
  for (const size of SIZES) {
    describe(size.name, () => {
      const layout = (): ReturnType<typeof buyBarLayout> => {
        setViewSize(size);
        return buyBarLayout();
      };

      it('makes every button and the chip at least 112 px and a finger target', () => {
        const l = layout();
        for (const r of [...Object.values(l.buttons), l.chip]) {
          expect(r.width).toBeGreaterThanOrEqual(112);
          expect(r.height).toBeGreaterThanOrEqual(112);
          expect(r.width).toBeGreaterThanOrEqual(MIN_TAP);
        }
        expect(l.buttons.seat.height).toBe(view.portrait ? BUTTON_HEIGHT_UPRIGHT : BUTTON_HEIGHT);
        expect(l.buttons.seat.height).toBeGreaterThanOrEqual(view.portrait ? 140 : 156);
        expect(l.chip.width).toBeGreaterThanOrEqual(view.portrait ? 112 : 128);
      });

      it('keeps everything inside the view and above the clear strip upright', () => {
        const l = layout();
        for (const r of [...Object.values(l.buttons), l.chip]) {
          expect(r.x).toBeGreaterThanOrEqual(view.left);
          expect(r.x + r.width).toBeLessThanOrEqual(view.right);
          expect(r.y).toBeGreaterThanOrEqual(view.top);
          expect(r.y + r.height).toBeLessThanOrEqual(
            view.portrait ? view.bottom - BOTTOM_CLEAR_UPRIGHT : view.bottom,
          );
        }
      });

      it('never overlaps another button, the chip, the rig, the counter, the pause button or any wall', () => {
        const l = layout();
        const all = [...Object.values(l.buttons), l.chip];
        all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false)));
        const hud = showLayout();
        const pause = {
          x: hud.pause.x - hud.pauseSize / 2,
          y: hud.pause.y - hud.pauseSize / 2,
          width: hud.pauseSize,
          height: hud.pauseSize,
        };
        for (const r of all) {
          expect(overlap(r, l.rig)).toBe(false);
          expect(overlap(r, hud.coinPlate)).toBe(false);
          expect(overlap(r, pause)).toBe(false);
          for (const world of WORLD_DEFS) {
            if (world.wallArea) expect(overlap(r, gigWallArea(world.wallArea))).toBe(false);
          }
        }
      });
    });
  }
});

describe('the buy bar offers and disclosure', () => {
  it('offers the next seat, the next blaster up the ladder and the first helper level', () => {
    const save = fresh();
    const o = buyOffers(save, 'garden', 1, 8, CONCERT_ECONOMY);
    expect(o.seat).toBe(CONCERT_ECONOMY.seatPrice('garden', 2));
    const first = GUN_DEFS.find((g) => !save.unlockedGuns.includes(g.id));
    expect(o.blaster?.gunId).toBe(first?.id);
    expect(o.blaster?.price).toBeGreaterThan(0);
    expect(o.helper).toBe(CONCERT_ECONOMY.helperPrice('garden', 0));
    expect(nextBlasterOf(save)?.rung).toBeGreaterThanOrEqual(1);
  });

  it('has nothing to buy of a kind that is finished', () => {
    const save = { ...fresh(), concertHelperLevel: 10 };
    const o = buyOffers(save, 'garden', 8, 8, CONCERT_ECONOMY);
    expect(o.seat).toBeNull();
    expect(o.helper).toBeNull();
  });

  it('shows only MUSICIAN at first, BLASTER at half its price, HELPER once a leader is free', () => {
    const save = fresh();
    const o = buyOffers(save, 'garden', 1, 8, CONCERT_ECONOMY);
    const price = o.blaster?.price ?? 0;
    expect(shownFor(save, 'garden', 0, o, false)).toEqual({
      musician: true,
      blaster: false,
      helper: false,
    });
    expect(shownFor(save, 'garden', price / 2, o, false).blaster).toBe(true);
    expect(shownFor(save, 'garden', 0, o, true).blaster).toBe(true);
    const freed = { ...save, concert: { garden: { seats: 8, padlocks: 3 } } };
    expect(shownFor(freed, 'kitchen', 0, o, false).helper).toBe(true);
  });

  it('hides MUSICIAN once the band is full', () => {
    const save = fresh();
    const o = buyOffers(save, 'garden', 8, 8, CONCERT_ECONOMY);
    expect(shownFor(save, 'garden', 0, o, false).musician).toBe(false);
  });
});

describe('the ghost seat', () => {
  const AREA = { x: 96, y: 96, width: 1088, height: 400 };

  it('stands where the newcomer then appears: the last place of the next layout', () => {
    setViewSize({ width: 1280, height: 720, portrait: false });
    const two = ghostSpot(AREA, 1);
    expect(two.x).toBeGreaterThan(640);
    const nine = ghostSpot(AREA, 8);
    const ten = ghostSpot(AREA, 9);
    expect(ten.x === nine.x && ten.y === nine.y).toBe(false);
    expect(ghostSpot(AREA, 3).radius).toBeGreaterThan(0);
  });

  it('keeps its ring a sensible size and inside the wall', () => {
    setViewSize({ width: 1280, height: 720, portrait: false });
    for (let seated = 1; seated < 12; seated++) {
      const s = ghostSpot(AREA, seated);
      expect(s.radius).toBeGreaterThanOrEqual(40);
      expect(s.radius).toBeLessThanOrEqual(96);
      expect(s.x).toBeGreaterThan(AREA.x);
      expect(s.x).toBeLessThan(AREA.x + AREA.width);
      expect(s.y).toBeGreaterThan(AREA.y);
      expect(s.y).toBeLessThan(AREA.y + AREA.height);
    }
  });

  it('fills its arc by the share of the price held, in whole steps', () => {
    expect(fillStep(0, 100, 36)).toBe(0);
    expect(fillStep(50, 100, 36)).toBe(18);
    expect(fillStep(250, 100, 36)).toBe(36);
    expect(fillStep(5, 0, 36)).toBe(36);
  });
});

describe('the safe margin and the caged bandleader', () => {
  for (const size of SIZES) {
    it(`keeps every button 32 px from the screen's sides and the cage clear of them: ${size.name}`, () => {
      setViewSize(size);
      const l = buyBarLayout();
      for (const r of [...Object.values(l.buttons), l.chip]) {
        expect(r.x).toBeGreaterThanOrEqual(view.left + BUY_SAFE_MARGIN - 0.001);
        expect(r.x + r.width).toBeLessThanOrEqual(view.right - BUY_SAFE_MARGIN + 0.001);
        expect(view.bottom - (r.y + r.height)).toBeGreaterThanOrEqual(24 - 0.001);
      }
      for (const world of WORLD_DEFS) {
        const spot = concertLeaderSpot(wallBottomFor(world.id));
        const cage = {
          x: spot.x - spot.cageWidth / 2,
          y: spot.footY - spot.cageHeight,
          width: spot.cageWidth,
          height: spot.cageHeight,
        };
        expect(cage.x).toBeGreaterThanOrEqual(view.left + 16 - 0.001);
        expect(cage.y).toBeGreaterThanOrEqual(view.top);
        expect(overlap(cage, l.rig)).toBe(false);
        for (const r of [...Object.values(l.buttons), l.chip]) expect(overlap(cage, r)).toBe(false);
      }
    });
  }
});
