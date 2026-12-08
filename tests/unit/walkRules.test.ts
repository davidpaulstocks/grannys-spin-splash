import { describe, expect, it } from 'vitest';

import { MAP_CAGE_WIDTH, captiveOffset } from '../../src/scenes/map/captiveRules';
import { PILL_DROP, PILL_HEIGHT, PILL_WIDTH } from '../../src/scenes/map/mapMarks';
import { buildMapModel } from '../../src/scenes/map/mapModel';
import {
  ARRIVE_PX,
  CAMERA_FRACTION,
  CAMERA_LEAD_PX,
  EASE_MS,
  EDGE_MARGIN_PX,
  MIST_BEYOND_PX,
  WALK_SPEED,
  arrivedAt,
  cameraStep,
  cameraTarget,
  clampToBounds,
  directionTo,
  journeyDirection,
  keyDirection,
  mistLine,
  nearestArrival,
  poseFor,
  standSpot,
  stepWalk,
  walkBounds,
  type WalkState,
} from '../../src/scenes/map/walkRules';
import {
  COINS_PER_PLACE,
  COIN_REACH_PX,
  coinScatter,
  coinsInReach,
  edgeArrow,
  waddlePose,
} from '../../src/scenes/map/walkExtras';

const STILL: WalkState = { x: 100, y: 100, ramp: 0, dirX: 1, dirY: 0 };
const upright = buildMapModel(false, { width: 720, height: 1558 });
const sideways = buildMapModel(true, { width: 1280, height: 720 });
const wideSideways = buildMapModel(true, { width: 1558, height: 720 });

describe('walking', () => {
  it('eases up to full speed over EASE_MS', () => {
    const first = stepWalk(STILL, { dirX: 1, dirY: 0, remaining: Infinity }, EASE_MS / 4, null);
    expect(first.state.ramp).toBeCloseTo(0.25);
    expect(first.state.x - 100).toBeCloseTo((WALK_SPEED * 0.25 * (EASE_MS / 4)) / 1000);
    let state = STILL;
    for (let i = 0; i < 20; i++) {
      state = stepWalk(state, { dirX: 1, dirY: 0, remaining: Infinity }, 16, null).state;
    }
    expect(state.ramp).toBe(1);
    const before = state.x;
    const next = stepWalk(state, { dirX: 1, dirY: 0, remaining: Infinity }, 1000, null).state;
    expect(next.x - before).toBeCloseTo(WALK_SPEED);
  });

  it('eases out after the finger lifts, gliding only a little way', () => {
    let state: WalkState = { ...STILL, ramp: 1 };
    const start = state.x;
    for (let i = 0; i < 30; i++) state = stepWalk(state, null, 16, null).state;
    expect(state.ramp).toBe(0);
    expect(state.x - start).toBeGreaterThan(0);
    expect(state.x - start).toBeLessThan(WALK_SPEED * (EASE_MS / 1000));
  });

  it('arrives exactly at a target and never passes it', () => {
    let state: WalkState = { ...STILL, ramp: 1 };
    const target = { x: 160, y: 100 };
    for (let i = 0; i < 200; i++) {
      const to = directionTo(state, target);
      const result = stepWalk(
        state,
        { dirX: to.dirX, dirY: to.dirY, remaining: to.dist },
        16,
        null,
      );
      state = result.state;
      expect(state.x).toBeLessThanOrEqual(160.0001);
      if (result.arrived) break;
    }
    expect(state.x).toBeCloseTo(160);
    expect(state.ramp).toBe(0);
  });

  it('is stopped by the bounds and says so', () => {
    const bounds = { minX: 0, maxX: 120, minY: 0, maxY: 500 };
    let state: WalkState = { ...STILL, ramp: 1 };
    let blocked = false;
    for (let i = 0; i < 60; i++) {
      const result = stepWalk(state, { dirX: 1, dirY: 0, remaining: Infinity }, 16, bounds);
      state = result.state;
      blocked ||= result.blocked;
    }
    expect(blocked).toBe(true);
    expect(state.x).toBe(120);
  });

  it('keeps a point inside bounds', () => {
    const bounds = { minX: 10, maxX: 20, minY: 10, maxY: 20 };
    expect(clampToBounds({ x: 0, y: 99 }, bounds)).toEqual({ x: 10, y: 20 });
  });

  it('reads the arrow and WASD keys', () => {
    expect(keyDirection(false, false, false, false)).toBeNull();
    expect(keyDirection(false, true, false, false)).toEqual({ dirX: 1, dirY: 0 });
    const diagonal = keyDirection(true, false, true, false);
    expect(Math.hypot(diagonal?.dirX ?? 0, diagonal?.dirY ?? 0)).toBeCloseTo(1);
    expect(keyDirection(true, true, false, false)).toBeNull();
  });
});

describe('where she may go', () => {
  it('runs the journey up the tall map and along the wide one', () => {
    expect(journeyDirection(upright)).toBe(-1);
    expect(journeyDirection(sideways)).toBe(1);
  });

  it('puts the mist line past the next place in the journey direction', () => {
    expect(mistLine(upright, 3000)).toBe(3000 - MIST_BEYOND_PX);
    expect(mistLine(sideways, 700)).toBe(700 + MIST_BEYOND_PX);
  });

  it('bounds the tall map by the mist line at the top and an edge margin elsewhere', () => {
    const bounds = walkBounds(upright, 3000 - MIST_BEYOND_PX);
    expect(bounds.minY).toBe(3000 - MIST_BEYOND_PX);
    expect(bounds.maxY).toBe(upright.length - EDGE_MARGIN_PX);
    expect(bounds.minX).toBe(EDGE_MARGIN_PX);
    expect(bounds.maxX).toBe(upright.thickness - EDGE_MARGIN_PX);
  });

  it('bounds the wide map by the mist line at the right', () => {
    const bounds = walkBounds(sideways, 900);
    expect(bounds.minX).toBe(EDGE_MARGIN_PX);
    expect(bounds.maxX).toBe(900);
    expect(bounds.minY).toBe(EDGE_MARGIN_PX);
    expect(bounds.maxY).toBe(sideways.thickness - EDGE_MARGIN_PX);
  });

  it('has no mist line once every place is restored', () => {
    expect(walkBounds(sideways, null).maxX).toBe(sideways.length - EDGE_MARGIN_PX);
    expect(walkBounds(upright, null).minY).toBe(EDGE_MARGIN_PX);
  });

  it('never lets a mist line past the map put the bounds outside it', () => {
    expect(walkBounds(sideways, sideways.length + 500).maxX).toBe(sideways.length - EDGE_MARGIN_PX);
  });

  it('stands beside a landmark, on the side with room, a little below it', () => {
    const spot = standSpot(sideways, { x: 900, y: 300 });
    expect(spot.x).toBeLessThan(900);
    expect(spot.y).toBeGreaterThan(300);
    expect(arrivedAt(spot, { x: 900, y: 300 })).toBe(true);
    expect(standSpot(sideways, { x: 100, y: 300 }).x).toBeGreaterThan(100);
    expect(standSpot(upright, { x: 150, y: 3000 }).x).toBeGreaterThan(150);
    expect(standSpot(upright, { x: 600, y: 3000 }).x).toBeLessThan(600);
  });
});

describe('arriving at a place', () => {
  it('counts within ARRIVE_PX only', () => {
    expect(arrivedAt({ x: 0, y: 0 }, { x: ARRIVE_PX, y: 0 })).toBe(true);
    expect(arrivedAt({ x: 0, y: 0 }, { x: ARRIVE_PX + 1, y: 0 })).toBe(false);
  });

  it('picks the nearest place in reach', () => {
    const places = [
      { id: 'a', x: 100, y: 0 },
      { id: 'b', x: 40, y: 0 },
      { id: 'c', x: 900, y: 0 },
    ];
    expect(nearestArrival({ x: 0, y: 0 }, places)).toBe('b');
    expect(nearestArrival({ x: 500, y: 500 }, places)).toBeNull();
  });
});

describe('facing', () => {
  it('shows her back going up the screen and her front otherwise, flipped to the way she goes', () => {
    expect(poseFor(0, -1, true, false)).toEqual({ pose: 'back', flipX: false });
    expect(poseFor(-0.6, -0.8, true, false)).toEqual({ pose: 'back', flipX: true });
    expect(poseFor(0.9, 0.2, true, true)).toEqual({ pose: 'front', flipX: false });
    expect(poseFor(0, 1, true, true)).toEqual({ pose: 'front', flipX: true });
    expect(poseFor(0, -1, false, false).pose).toBe('front');
  });
});

describe('the camera', () => {
  const range = { min: -150, max: 3000 };

  it('keeps her 45% of the way along the window, leading in the way she moves', () => {
    expect(cameraTarget(1000, 1000, 0, 0, range)).toBeCloseTo(1000 - 1000 * CAMERA_FRACTION);
    expect(cameraTarget(1000, 1000, 1, 1, range)).toBeCloseTo(1000 - 450 + CAMERA_LEAD_PX);
    expect(cameraTarget(1000, 1000, -1, 1, range)).toBeCloseTo(1000 - 450 - CAMERA_LEAD_PX);
    expect(cameraTarget(1000, 1000, 1, 0.5, range)).toBeCloseTo(1000 - 450 + CAMERA_LEAD_PX / 2);
  });

  it('stays inside the scroll range, upright and sideways', () => {
    for (const [windowLength, model] of [
      [1558, upright],
      [1280, sideways],
      [1558, wideSideways],
    ] as const) {
      const r = { min: -100, max: model.length - windowLength + 60 };
      expect(cameraTarget(-5000, windowLength, 0, 0, r)).toBe(-100);
      expect(cameraTarget(model.length * 2, windowLength, 1, 1, r)).toBe(r.max);
    }
  });

  it('catches up smoothly without overshooting', () => {
    let at = 0;
    for (let i = 0; i < 200; i++) {
      at = cameraStep(at, 500, 16);
      expect(at).toBeLessThanOrEqual(500);
    }
    expect(at).toBe(500);
    expect(cameraStep(0, 500, 16)).toBeGreaterThan(0);
  });
});

describe('coins to find', () => {
  const places = Array.from({ length: 8 }, (_, i) => ({
    x: 400 + (i % 2) * 400,
    y: 4000 - i * 380,
  }));
  const bounds = walkBounds(upright, null);

  it('scatters up to three around each place reached, the same every time', () => {
    const a = coinScatter(places, 4, bounds);
    const b = coinScatter(places, 4, bounds);
    expect(a).toEqual(b);
    expect(a.length).toBeLessThanOrEqual(4 * COINS_PER_PLACE);
    expect(a.length).toBeGreaterThan(4 * COINS_PER_PLACE - 4);
    expect(new Set(a.map((c) => c.id)).size).toBe(a.length);
  });

  it('puts none on a landmark, outside the bounds or under the controls', () => {
    const coins = coinScatter(places, 8, bounds, 3000);
    for (const coin of coins) {
      expect(coin.x).toBeGreaterThanOrEqual(bounds.minX);
      expect(coin.x).toBeLessThanOrEqual(bounds.maxX);
      expect(coin.y).toBeLessThanOrEqual(3000);
      for (const place of places) {
        expect(Math.hypot(place.x - coin.x, place.y - coin.y)).toBeGreaterThanOrEqual(150);
      }
    }
  });

  it('adds coins as more places are reached, keeping the earlier ones where they were', () => {
    const few = coinScatter(places, 2, bounds);
    const more = coinScatter(places, 5, bounds);
    expect(more.length).toBeGreaterThan(few.length);
    expect(more.slice(0, few.length)).toEqual(few);
  });

  it('collects a coin within reach', () => {
    const coins = [
      { id: 'near', x: 100, y: 100 },
      { id: 'far', x: 100 + COIN_REACH_PX + 5, y: 100 },
    ];
    expect(coinsInReach({ x: 100, y: 100 }, coins)).toEqual(['near']);
  });

  it('scatters on the wide map too, above its control band', () => {
    const wide = Array.from({ length: 6 }, (_, i) => ({ x: 300 + i * 500, y: i % 2 ? 450 : 250 }));
    const coins = coinScatter(wide, 6, walkBounds(sideways, null), 500);
    expect(coins.length).toBeGreaterThan(0);
    for (const coin of coins) expect(coin.y).toBeLessThanOrEqual(500);
  });
});

describe('the arrow at the screen edge', () => {
  const screen = { left: 0, top: 0, right: 1280, bottom: 720 };

  it('is not shown for a target on screen', () => {
    expect(edgeArrow({ x: 600, y: 300 }, screen)).toBeNull();
  });

  it('sits inside the edge and points at a target off the right', () => {
    const arrow = edgeArrow({ x: 3000, y: 360 }, screen);
    expect(arrow?.x).toBeCloseTo(1280 - 64);
    expect(arrow?.y).toBeCloseTo(360);
    expect(arrow?.angle).toBeCloseTo(0);
  });

  it('points up for a target far above on an upright screen', () => {
    const arrow = edgeArrow({ x: 360, y: -3000 }, { left: 0, top: 0, right: 720, bottom: 1558 });
    expect(arrow?.y).toBeCloseTo(64);
    expect(arrow?.angle).toBeCloseTo(-Math.PI / 2);
  });
});

describe('the waddle', () => {
  it('lands each footfall squashed on the ground and rocks the other way each step', () => {
    expect(waddlePose(0).bobPx).toBeCloseTo(0);
    expect(waddlePose(0).squash).toBeGreaterThan(0.06);
    expect(waddlePose(Math.PI / 2).bobPx).toBeCloseTo(6);
    expect(waddlePose(Math.PI / 2).squash).toBeCloseTo(0);
    expect(waddlePose(Math.PI / 2).rockDeg).toBeCloseTo(6);
    expect(waddlePose((3 * Math.PI) / 2).rockDeg).toBeCloseTo(-6);
  });
});

describe('the caged bandleader beside a landmark', () => {
  const models = [
    sideways,
    wideSideways,
    upright,
    buildMapModel(false, { width: 1040, height: 1280 }),
  ];

  it('stands on the other side of every landmark from Granny, never under her', () => {
    for (const model of models) {
      for (const place of model.places) {
        const cage = captiveOffset(model, place);
        const granny = standSpot(model, place);
        expect(Math.sign(cage.x)).toBe(-Math.sign(granny.x - place.x));
        expect(Math.abs(place.x + cage.x - granny.x)).toBeGreaterThan(MAP_CAGE_WIDTH);
      }
    }
  });

  it('clears the star pill under every landmark, and stays inside the map', () => {
    for (const model of models) {
      const across = model.wide ? model.length : model.thickness;
      for (const place of model.places) {
        const cage = captiveOffset(model, place);
        const apart = Math.abs(cage.x) >= PILL_WIDTH / 2 + MAP_CAGE_WIDTH / 2;
        expect(apart || cage.y <= PILL_DROP - PILL_HEIGHT / 2).toBe(true);
        expect(place.x + cage.x - MAP_CAGE_WIDTH / 2).toBeGreaterThanOrEqual(0);
        expect(place.x + cage.x + MAP_CAGE_WIDTH / 2).toBeLessThanOrEqual(across);
      }
    }
  });
});
