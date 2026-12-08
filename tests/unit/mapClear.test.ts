import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { buildMapModel } from '../../src/scenes/map/mapModel';
import { panelsToFetch, panelsWanted } from '../../src/scenes/map/panelRules';
import {
  placeLookFor,
  wearsPadlock,
  wearsStars,
  type PlaceLook,
} from '../../src/scenes/map/placeStates';
import {
  teaseWanted,
  TEASE_FAR_PX,
  TEASE_MAX,
  TEASE_NEAR_PX,
} from '../../src/scenes/map/teaseRules';
import {
  TRAIL_END_GAP_PX,
  TRAIL_MAX,
  buildJourneyPath,
  trailDots,
} from '../../src/scenes/map/trailRules';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

const ids = MAP_PLACES.map((p) => p.id);

function save(stars: Record<string, number>): SaveData {
  return { ...new SaveManager().load(), showStars: stars };
}

function looks(s: SaveData): PlaceLook[] {
  return ids.map((id) => placeLookFor(s, id));
}

describe('the three states of a place', () => {
  it('shows a brand-new save with the first place next and nothing done', () => {
    const l = looks(save({}));
    expect(l[0]).toBe('next');
    expect(l.filter((x) => x === 'done')).toHaveLength(0);
    expect(l.slice(1).every((x) => x === 'later')).toBe(true);
  });

  it('shows the first place done and the second next once the first is restored', () => {
    const l = looks(save({ [ids[0] ?? '']: 2 }));
    expect(l.slice(0, 3)).toEqual(['done', 'next', 'later']);
    expect(l.filter((x) => x === 'next')).toHaveLength(1);
  });

  it('never has more than one next place, and every restored place is done', () => {
    for (let k = 0; k <= ids.length; k++) {
      const stars: Record<string, number> = {};
      ids.slice(0, k).forEach((id) => (stars[id] = 1));
      const l = looks(save(stars));
      expect(l.filter((x) => x === 'next').length).toBe(k < ids.length ? 1 : 0);
      expect(l.filter((x) => x === 'done').length).toBe(k);
    }
  });

  it('shows the place just restored as waiting and the one it opens as later until the reveal', () => {
    const s = save({ [ids[0] ?? '']: 1 });
    const o = { restoredId: ids[0], openedId: ids[1] };
    expect(placeLookFor(s, ids[0] ?? '', o)).toBe('next');
    expect(placeLookFor(s, ids[1] ?? '', o)).toBe('later');
  });

  it('puts stars only on done places and a padlock only on later ones', () => {
    expect(wearsStars('done')).toBe(true);
    expect(wearsStars('next')).toBe(false);
    expect(wearsStars('later')).toBe(false);
    expect(wearsPadlock('later')).toBe(true);
    expect(wearsPadlock('next')).toBe(false);
    expect(wearsPadlock('done')).toBe(false);
  });
});

describe('the trail to the next place', () => {
  const model = buildMapModel(true, { width: 1280, height: 720 });
  const path = buildJourneyPath(model.places);
  const view = { wide: true, from: 0, to: model.length };

  it('runs through every place in order', () => {
    expect(path.places).toHaveLength(model.places.length);
    expect(path.places.every((p, i) => i === 0 || p > (path.places[i - 1] ?? 0))).toBe(true);
  });

  it('has no dots when Granny stands at the next place', () => {
    const spot = model.places[3] ?? { x: 0, y: 0, id: '' };
    expect(trailDots(path, spot, 3, 0, view)).toEqual([]);
  });

  it('lays dots from her toward the place, never past its ring', () => {
    const from = model.places[0] ?? { x: 0, y: 0, id: '' };
    const goal = model.places[3] ?? { x: 0, y: 0, id: '' };
    const dots = trailDots(path, from, 3, 0, view);
    expect(dots.length).toBeGreaterThan(2);
    for (const d of dots) {
      expect(Math.hypot(d.x - goal.x, d.y - goal.y)).toBeGreaterThanOrEqual(TRAIL_END_GAP_PX - 30);
    }
  });

  it('marches: the dots slide toward the place as time passes', () => {
    const from = model.places[0] ?? { x: 0, y: 0, id: '' };
    const a = trailDots(path, from, 3, 0, view)[1];
    const b = trailDots(path, from, 3, 200, view)[1];
    expect(a).toBeDefined();
    expect(b).toBeDefined();
    expect((b?.t ?? 0) - (a?.t ?? 0)).toBeGreaterThan(0);
  });

  it('draws only dots in view and never more than the cap', () => {
    const from = model.places[0] ?? { x: 0, y: 0, id: '' };
    const far = trailDots(path, from, model.places.length - 1, 0, view);
    expect(far.length).toBeLessThanOrEqual(TRAIL_MAX);
    const small = trailDots(path, from, model.places.length - 1, 0, {
      wide: true,
      from: 0,
      to: 600,
    });
    expect(small.every((d) => d.x <= 700)).toBe(true);
  });

  it('also leads back when she has walked past the next place', () => {
    const ahead = model.places[10] ?? { x: 0, y: 0, id: '' };
    const goal = model.places[3] ?? { x: 0, y: 0, id: '' };
    const dots = trailDots(path, ahead, 3, 0, view);
    expect(dots.length).toBeGreaterThan(0);
    const gap = (d: { x: number; y: number } | undefined): number =>
      Math.hypot((d?.x ?? 0) - goal.x, (d?.y ?? 0) - goal.y);
    expect(gap(dots.at(-1))).toBeLessThan(gap(dots[0]));
  });
});

describe('the captives teased beyond the next place', () => {
  const later = [
    { id: 'a', x: 0, y: 0 },
    { id: 'b', x: 400, y: 0 },
    { id: 'c', x: 450, y: 0 },
    { id: 'd', x: 300, y: 60 },
    { id: 'e', x: 5000, y: 0 },
  ];

  it('shows the nearest few that are close and none that are far', () => {
    const wanted = teaseWanted({ x: 300, y: 0 }, later, new Set());
    expect(wanted.length).toBeLessThanOrEqual(TEASE_MAX);
    expect(wanted).not.toContain('e');
    expect(wanted[0]).toBe('d');
  });

  it('keeps one a little longer once showing, and lets it go beyond that', () => {
    const feet = { x: TEASE_NEAR_PX + 50, y: 0 };
    expect(teaseWanted(feet, [{ id: 'z', x: 0, y: 0 }], new Set())).toEqual([]);
    expect(teaseWanted(feet, [{ id: 'z', x: 0, y: 0 }], new Set(['z']))).toEqual(['z']);
    expect(
      teaseWanted({ x: TEASE_FAR_PX + 10, y: 0 }, [{ id: 'z', x: 0, y: 0 }], new Set(['z'])),
    ).toEqual([]);
  });
});

describe('the map panels', () => {
  const model = buildMapModel(true, { width: 1280, height: 720 });
  const window = 1280;

  it('wants only the panels near the view, not all of them', () => {
    const wanted = panelsWanted(model.slices, 0, window);
    expect(wanted).toContain(0);
    expect(wanted.length).toBeLessThan(model.slices.length);
  });

  it('wants the panels she is heading for before she can see them', () => {
    const slice = model.slices[2];
    const scroll = (slice?.offset ?? 0) - window - 100;
    expect(panelsWanted(model.slices, scroll, window)).toContain(2);
  });

  it('fetches a panel once: not when loaded or already on its way', () => {
    expect(panelsToFetch([0, 1, 2], new Set([0]), new Set([1]))).toEqual([2]);
    expect(panelsToFetch([0], new Set([0]), new Set())).toEqual([]);
  });
});
