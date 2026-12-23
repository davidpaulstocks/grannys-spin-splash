import { describe, expect, it } from 'vitest';

import { TIERS } from '../../src/scenes/carnival/launchers/catalog.data';
import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import {
  CELL_MIN,
  DOT_PX,
  cellAt,
  clampRowScroll,
  lineUpLayout,
  maxRowScroll,
  panelLayout,
  scrollToCell,
  shownCells,
  type LineUpLayout,
} from '../../src/scenes/lineup/lineUpLayout';
import { GHOSTS, canEquip, lineUpState, tierComplete } from '../../src/scenes/lineup/lineUpState';
import {
  BACK_DIAMETER,
  MIN_TAP,
  menuBottom,
  menuTop,
  type MenuView,
} from '../../src/ui/menu/menuFrame';

/** A view as utils/view.ts makes it: centred on (640, 360). */
function viewOf(width: number, height: number): MenuView {
  return {
    left: (1280 - width) / 2,
    right: (1280 + width) / 2,
    top: (720 - height) / 2,
    bottom: (720 + height) / 2,
    portrait: height > width,
  };
}

const SCREENS: readonly [string, MenuView][] = [
  ['phone upright', viewOf(720, 1280)],
  ['tall phone upright', viewOf(720, 1560)],
  ['tablet upright', viewOf(1040, 1280)],
  ['desktop 16:9', viewOf(1280, 720)],
  ['wide phone sideways', viewOf(1560, 720)],
];

const scales = LAUNCHER_CATALOG.map((r) => r.scale);
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const around = (x: number, y: number, size: number): Box => ({
  x: x - size / 2,
  y: y - size / 2,
  width: size,
  height: size,
});

describe('the Line-Up layout', () => {
  for (const [name, v] of SCREENS) {
    describe(name, () => {
      const l: LineUpLayout = lineUpLayout(v, scales, TIERS.length);
      const boxes = (): [string, Box][] => [
        ['back', around(l.back.x, l.back.y, BACK_DIAMETER)],
        ['count', around(l.count.x, l.count.y, MIN_TAP)],
        ['panel', l.panel],
        ['row', l.row],
        ...l.dots.map((d): [string, Box] => [`dot ${d.tier}`, around(d.x, d.y, DOT_PX)]),
      ];

      it('keeps everything inside the screen and its clear strips', () => {
        for (const [what, b] of boxes()) {
          expect(b.x, what).toBeGreaterThanOrEqual(v.left);
          expect(b.x + b.width, what).toBeLessThanOrEqual(v.right + 0.01);
          expect(b.y, what).toBeGreaterThanOrEqual(menuTop(v) - 0.01);
          expect(b.y + b.height, what).toBeLessThanOrEqual(menuBottom(v) + 0.01);
        }
      });

      it('lets nothing overlap', () => {
        const all = boxes();
        for (let i = 0; i < all.length; i++)
          for (let j = i + 1; j < all.length; j++) {
            const [a, ba] = all[i] as [string, Box];
            const [b, bb] = all[j] as [string, Box];
            expect(overlaps(ba, bb), `${a} / ${b}`).toBe(false);
          }
      });

      it('gives every target a finger can hit at least MIN_TAP', () => {
        expect(l.dots.length).toBe(9);
        expect(DOT_PX).toBeGreaterThanOrEqual(MIN_TAP);
        expect(l.row.height).toBeGreaterThanOrEqual(MIN_TAP * 3);
        for (const c of l.cells)
          expect(c.width).toBeGreaterThanOrEqual(Math.max(CELL_MIN, MIN_TAP));
        expect(l.panel.height).toBeGreaterThanOrEqual(280);
      });

      it('stands the launchers smallest to biggest, the colossi as tall as the row allows', () => {
        const first = l.cells[0]?.drawH ?? 0;
        const last = l.cells[l.cells.length - 1]?.drawH ?? 0;
        expect(last / first).toBeGreaterThan(2.2);
        expect(last).toBeLessThanOrEqual(l.groundY - l.row.y);
      });

      it('fits the panel’s pieces inside it', () => {
        const p = panelLayout(l.panel);
        expect(p.picture.width).toBeGreaterThan(150);
        for (const s of [p.name, p.button, ...p.chips]) {
          expect(s.x).toBeGreaterThan(l.panel.x);
          expect(s.x).toBeLessThan(l.panel.x + l.panel.width);
          expect(s.y).toBeGreaterThan(l.panel.y);
          expect(s.y).toBeLessThan(l.panel.y + l.panel.height);
        }
        expect(overlaps(p.picture, around(p.button.x, p.button.y, MIN_TAP))).toBe(false);
      });
    });
  }

  it('scrolls, finds cells and builds only what is near the window', () => {
    const l = lineUpLayout(viewOf(720, 1280), scales, TIERS.length);
    expect(maxRowScroll(l)).toBeGreaterThan(10000);
    expect(clampRowScroll(l, -50)).toBe(0);
    expect(clampRowScroll(l, 1e9)).toBe(maxRowScroll(l));
    const s = scrollToCell(l, 40);
    const c = l.cells[40];
    expect(cellAt(l, s + l.row.width / 2)).toBe(40);
    expect(c && cellAt(l, c.x)).toBe(40);
    expect(cellAt(l, -1)).toBe(-1);
    expect(cellAt(l, l.contentWidth + 1)).toBe(-1);
    const shown = shownCells(l, s);
    expect(shown).toContain(40);
    expect(shown.length).toBeLessThan(20);
  });
});

describe('the Line-Up state', () => {
  const ladder = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  const price = (): number => 1000;
  it('shows owned in colour, the next filling, two ghosts after, the rest shadows', () => {
    const s = lineUpState({ ladder, owned: ['a', 'b'], selected: 'b', gold: 250, price });
    expect(s.entries.map((e) => e.state)).toEqual([
      'owned',
      'owned',
      'next',
      'ghost',
      'ghost',
      'shadow',
      'shadow',
    ]);
    expect(GHOSTS).toBe(3);
    expect(s.entries[2]?.fill).toBe(0.25);
    expect(s.nextId).toBe('c');
    expect(s.focus).toBe(2);
    expect(s.ownedCount).toBe(2);
    expect(s.total).toBe(7);
    expect(canEquip(s.entries[0] as never)).toBe(true);
    expect(canEquip(s.entries[1] as never)).toBe(false);
    expect(canEquip(s.entries[2] as never)).toBe(false);
  });
  it('keeps an old save’s gaps: the lowest unowned is next', () => {
    const s = lineUpState({ ladder, owned: ['a', 'b', 'd', 'x'], selected: 'd', gold: 0, price });
    expect(s.nextId).toBe('c');
    expect(s.entries[3]?.state).toBe('owned');
    expect(s.ownedCount).toBe(3);
    expect(tierComplete(s, 0, 1)).toBe(true);
    expect(tierComplete(s, 0, 2)).toBe(false);
  });
  it('opens on the one in hand when every one is owned', () => {
    const s = lineUpState({ ladder, owned: ladder, selected: 'e', gold: 0, price });
    expect(s.nextId).toBeNull();
    expect(s.focus).toBe(4);
  });
});
