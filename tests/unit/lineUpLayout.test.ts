import { describe, expect, it } from 'vitest';

import { clapperOffered } from '../../src/scenes/carnival/lineup/launcherAd';
import { INTRO, backOut, introK, introPose } from '../../src/scenes/lineup/lineUpIntro';
import {
  ACTION_H,
  ACTION_W,
  ARROW_D,
  BANNER_H,
  BANNER_W,
  BEST_H,
  BEST_W,
  cardAt,
  cardPose,
  lineUpLayout,
  shownCards,
  snapTarget,
  type LineUpLayout,
} from '../../src/scenes/lineup/lineUpLayout';
import {
  bestIsElsewhere,
  canEquip,
  lineUpState,
  stepStop,
} from '../../src/scenes/lineup/lineUpState';
import {
  BACK_DIAMETER,
  MIN_TAP,
  menuBottom,
  menuTop,
  type MenuView,
} from '../../src/ui/menu/menuFrame';
import { viewSizeFor } from '../../src/utils/view';

/** The view utils/view.ts makes for a window of `w` x `h` CSS px, centred on (640, 360). */
function viewFor(w: number, h: number): MenuView {
  const s = viewSizeFor(w, h, true);
  return {
    left: (1280 - s.width) / 2,
    right: (1280 + s.width) / 2,
    top: (720 - s.height) / 2,
    bottom: (720 + s.height) / 2,
    portrait: s.portrait,
  };
}

const SCREENS: readonly [string, number, number][] = [
  ['phone 414x896', 414, 896],
  ['phone 390x844', 390, 844],
  ['small phone 360x640', 360, 640],
  ['desktop 1280x720', 1280, 720],
  ['tablet 820x1180', 820, 1180],
];

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const around = (x: number, y: number, w: number, h = w): Box => ({
  x: x - w / 2,
  y: y - h / 2,
  width: w,
  height: h,
});

describe('the Line-Up carousel layout', () => {
  for (const [name, w, h] of SCREENS) {
    describe(name, () => {
      const v = viewFor(w, h);
      const l: LineUpLayout = lineUpLayout(v);
      const hero = around(l.hero.x, l.hero.y, l.size);
      const boxes = (): [string, Box][] => [
        ['back', around(l.back.x, l.back.y, BACK_DIAMETER)],
        ['count', around(l.count.x, l.count.y, MIN_TAP)],
        ['hero', hero],
        ['left', around(l.left.x, l.left.y, ARROW_D)],
        ['right', around(l.right.x, l.right.y, ARROW_D)],
        ['name', around(l.name.x, l.name.y, l.size, 56)],
        ['play', around(l.pair[0].x, l.pair[0].y, ACTION_W, ACTION_H)],
        ['clapper', around(l.pair[1].x, l.pair[1].y, ACTION_W, ACTION_H)],
        ['best', around(l.best.x, l.best.y, BEST_W, BEST_H)],
        ['banner', around(l.banner.x, l.banner.y, BANNER_W, BANNER_H)],
      ];

      it('keeps everything inside the screen and its clear strips', () => {
        for (const [what, b] of boxes()) {
          expect(b.x, what).toBeGreaterThanOrEqual(v.left - 0.01);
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

      it('makes the picture big and every target a finger can hit at least MIN_TAP', () => {
        expect(l.size).toBeGreaterThanOrEqual(v.portrait ? 440 : 300);
        expect(ARROW_D).toBeGreaterThanOrEqual(MIN_TAP);
        expect(ACTION_H).toBeGreaterThanOrEqual(MIN_TAP);
        expect(BEST_H).toBeGreaterThanOrEqual(MIN_TAP);
        expect(l.swipe.height).toBeGreaterThanOrEqual(MIN_TAP * 3);
      });

      it('sets the video button beside the standard one, the same size', () => {
        expect(l.pair[0].y).toBe(l.pair[1].y);
        expect(l.pair[1].x - l.pair[0].x).toBeGreaterThanOrEqual(ACTION_W);
        expect((l.pair[0].x + l.pair[1].x) / 2).toBeCloseTo(l.action.x);
      });
    });
  }

  it('stands the neighbours smaller either side and fades the far ones', () => {
    const l = lineUpLayout(viewFor(414, 896));
    const mid = cardPose(l, 0);
    expect(mid.x).toBe(l.hero.x);
    expect(mid.scale).toBe(1);
    const right = cardPose(l, 1);
    const left = cardPose(l, -1);
    expect(right.x - l.hero.x).toBeCloseTo(l.hero.x - left.x);
    expect(right.scale).toBeLessThan(0.7);
    expect(right.depth).toBeLessThan(mid.depth);
    // Neighbours never sit under the big card.
    expect(right.x - (l.size * right.scale) / 2).toBeGreaterThan(l.hero.x + l.size / 2);
    expect(cardPose(l, 2).alpha).toBeLessThan(right.alpha);
    expect(cardPose(l, 3).alpha).toBe(0);
  });

  it('builds only the cards near the middle, settles on a card and finds the one tapped', () => {
    expect(shownCards(0, 90)).toEqual([0, 1, 2]);
    expect(shownCards(40, 90)).toEqual([38, 39, 40, 41, 42]);
    expect(shownCards(89, 90)).toEqual([87, 88, 89]);
    expect(snapTarget(4.3, 0, 90)).toBe(4);
    expect(snapTarget(4.3, 0.02, 90)).toBe(8);
    expect(snapTarget(1, -1, 90)).toBe(0);
    expect(snapTarget(88, 1, 90)).toBe(89);
    const l = lineUpLayout(viewFor(1280, 720));
    expect(cardAt(l, 10, 90, l.hero.x)).toBe(10);
    expect(cardAt(l, 10, 90, cardPose(l, 1).x)).toBe(11);
    expect(cardAt(l, 10, 90, cardPose(l, -1).x)).toBe(9);
  });
});

describe('the Line-Up state', () => {
  const ladder = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  const price = (): number => 1000;

  it('shows owned in colour, the next filling, the rest locked; opens on the one in hand', () => {
    const s = lineUpState({ ladder, owned: ['a', 'b', 'c'], selected: 'b', gold: 250, price });
    expect(s.entries.map((e) => e.state)).toEqual([
      'owned',
      'owned',
      'owned',
      'next',
      'locked',
      'locked',
      'locked',
    ]);
    expect(s.entries[3]?.fill).toBe(0.25);
    expect(s.nextId).toBe('d');
    expect(s.focus).toBe(1);
    expect(s.best).toBe(2);
    expect(s.ownedCount).toBe(3);
    expect(s.total).toBe(7);
    expect(canEquip(s.entries[0] as never)).toBe(true);
    expect(canEquip(s.entries[1] as never)).toBe(false);
    expect(canEquip(s.entries[3] as never)).toBe(false);
    expect(bestIsElsewhere(s)).toBe(true);
  });

  it('hides the best-one button when the best is already in hand', () => {
    const s = lineUpState({ ladder, owned: ['a', 'b'], selected: 'b', gold: 0, price });
    expect(bestIsElsewhere(s)).toBe(false);
  });

  it('keeps an old save’s gaps: the lowest unowned is next', () => {
    const s = lineUpState({ ladder, owned: ['a', 'b', 'd', 'x'], selected: 'd', gold: 0, price });
    expect(s.nextId).toBe('c');
    expect(s.entries[3]?.state).toBe('owned');
    expect(s.ownedCount).toBe(3);
    expect(s.best).toBe(3);
  });

  it('opens on the best owned when the one in hand is not on the ladder', () => {
    const s = lineUpState({ ladder, owned: ['a', 'b'], selected: 'zz', gold: 0, price });
    expect(s.focus).toBe(1);
    const all = lineUpState({ ladder, owned: ladder, selected: 'e', gold: 0, price });
    expect(all.nextId).toBeNull();
    expect(all.focus).toBe(4);
  });

  it('hops the arrows between owned launchers and the next one, never into the locked ones', () => {
    const s = lineUpState({ ladder, owned: ['a', 'c', 'd'], selected: 'd', gold: 0, price });
    // a owned, b next, c owned, d owned, e..g locked.
    expect(stepStop(s, 3, -1)).toBe(2);
    expect(stepStop(s, 2, -1)).toBe(1);
    expect(stepStop(s, 1, -1)).toBe(0);
    expect(stepStop(s, 0, -1)).toBe(-1);
    expect(stepStop(s, 3, 1)).toBe(-1);
    expect(stepStop(s, 0, 1)).toBe(1);
    // From a locked card swiped to by hand, the left arrow comes back to the nearest stop.
    expect(stepStop(s, 6, -1)).toBe(3);
    expect(stepStop(s, 6, 1)).toBe(-1);
  });
});

describe('the Line-Up opening', () => {
  it('bursts the middle card out first and the neighbours after, overshooting and settling', () => {
    expect(introK(0, 0)).toBe(0);
    expect(introK(INTRO.cardMs, 0)).toBeCloseTo(1);
    expect(introK(INTRO.cardMs * 0.7, 0)).toBeGreaterThan(1);
    expect(introK(INTRO.staggerMs, 1)).toBe(0);
    expect(introK(INTRO.staggerMs * 2 + INTRO.cardMs, 2)).toBeCloseTo(1);
    expect(backOut(0)).toBeCloseTo(0);
    expect(backOut(1)).toBeCloseTo(1);
    expect(INTRO.doneMs).toBeLessThanOrEqual(600);
    expect(INTRO.staggerMs * 2 + INTRO.cardMs).toBeLessThanOrEqual(INTRO.doneMs);
  });

  it('flies a card from the pip to where it stands', () => {
    const pose = { x: 600, y: 400, scale: 1, alpha: 1, depth: 20 };
    const from = { x: 1100, y: 100 };
    const start = introPose(pose, from, 0);
    expect(start.x).toBe(1100);
    expect(start.scale).toBeLessThan(0.1);
    expect(start.alpha).toBe(0);
    const end = introPose(pose, from, 1);
    expect(end).toEqual(pose);
  });
});

describe('the Line-Up video offer', () => {
  const ok = { nextId: 'x', ready: true, sdk: true, running: false };
  it('is offered only for a next launcher, when the SDK can show a video and none is running', () => {
    expect(clapperOffered(ok)).toBe(true);
    expect(clapperOffered({ ...ok, nextId: null })).toBe(false);
    expect(clapperOffered({ ...ok, ready: false })).toBe(false);
    expect(clapperOffered({ ...ok, sdk: false })).toBe(false);
    expect(clapperOffered({ ...ok, running: true })).toBe(false);
  });
});
