/** Hide and splash (docs/GARDEN_CALM_2026-12-29.md): the turns behind and out of cover, and who goes where. */
import { describe, expect, it } from 'vitest';

import { coverPlaces } from '../../src/r3d/diorama/occluder.data';
import { coversFor, isHidden } from '../../src/r3d/diorama/occluderRules';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { eyeDistance } from '../../src/r3d/project';
import { PEEK } from '../../src/scenes/carnival/peek/peek.data';
import {
  canHit,
  coverFor,
  newPeeker,
  outShare,
  peekOn,
  peekPose,
  peekShare,
  planFor,
  sidesOf,
  stepPeek,
  tellOut,
} from '../../src/scenes/carnival/peek/peekRules';

const stages = [
  [720, 1558, 260],
  [1280, 720, 180],
].map(([w, h, play]) =>
  stageFor(w as number, h as number, eyeDistance(h as number), -(play as number)),
);
const coversOf = (s: (typeof stages)[number], peek = true) =>
  coversFor(s, { x: 0, y: s.eyeY, z: s.d }, peek);

describe('its switch', () => {
  it('?peek=0 only where test links work', () => {
    expect(peekOn('', true, true)).toBe(true);
    expect(peekOn('?peek=0', true, true)).toBe(false);
    expect(peekOn('?peek=0', false, true)).toBe(true);
    expect(peekOn('', true, false)).toBe(false);
  });
});

describe('the turns', () => {
  const run = (wave: number, chasedUntil = 0) => {
    const p = newPeeker();
    const plan = planFor(wave);
    const seen: string[] = [p.phase];
    const windows: number[] = [];
    let open = 0;
    let shut = 0;
    let ms = 0;
    for (; ms < 60000 && p.phase !== 'gone'; ms += 16) {
      if (stepPeek(p, plan, 16, ms < chasedUntil)) seen.push(p.phase);
      if (canHit(p)) open += 16;
      else if (open > 0) {
        windows.push(open);
        open = 0;
      }
      shut = canHit(p) ? 0 : shut + 16;
      expect(shut).toBeLessThan(2400);
    }
    return { seen, windows, ms };
  };

  it('hidden, a warning, out, in the open, back; and after its trips it goes', () => {
    const { seen } = run(2);
    const trip = ['tell', 'emerge', 'exposed', 'duck', 'hidden'];
    expect(seen).toEqual(['hidden', ...trip, ...trip, 'gone']);
  });

  it('stands out for one and a half to three and a half seconds, longest in wave 1', () => {
    const w = [1, 2, 3, 4, 5].map((n) => run(n).windows);
    for (const list of w)
      for (const ms of list) {
        expect(ms).toBeGreaterThanOrEqual(1500);
        expect(ms).toBeLessThanOrEqual(3600);
      }
    w.slice(1).forEach((list, i) => expect(list[0] ?? 0).toBeLessThan(w[i]?.[0] ?? 0));
    expect(w[0]).toHaveLength(PEEK.trips[0]);
  });

  it('warns for about half a second before it can be hit', () => {
    expect(PEEK.tellMs).toBeGreaterThanOrEqual(450);
    const p = { ...newPeeker(), phase: 'tell' as const, ms: PEEK.tellMs - 1 };
    expect(canHit(p)).toBe(false);
    expect(outShare(p, 0.3)).toBeCloseTo(0.3);
  });

  it('is held in the open by a bomb on its way, and not for ever', () => {
    const free = run(1).windows[0] ?? 0;
    const held = run(1, 60000).windows[0] ?? 0;
    expect(held).toBeGreaterThan(free + 1000);
    expect(held).toBeLessThan(free + PEEK.holdMs + 100);
  });
});

describe('the cover', () => {
  it('is three: the bush, the tree and the hedge between them; two with the game off', () => {
    for (const s of stages) {
      expect(coversOf(s).map((c) => c.id)).toEqual(['bush', 'tree', 'hedge']);
      expect(coversOf(s, false)).toHaveLength(2);
      expect(coverPlaces(s.tall, false)).toHaveLength(2);
      const [bush, tree, hedge] = coversOf(s);
      expect(hedge?.x).toBeGreaterThan(bush?.x ?? 0);
      expect(hedge?.x).toBeLessThan(tree?.x ?? 0);
      // Farther back on the lawn than either.
      expect(hedge?.footY).toBeLessThan(Math.min(bush?.footY ?? 0, tree?.footY ?? 0));
    }
  });

  it('hides a creature wholly, shows its ears as the warning, and lets it stand clear on screen', () => {
    for (const s of stages) {
      const size = 120 * (s.tall ? 0.72 : 1);
      for (const c of coversOf(s))
        for (const side of sidesOf(c, size, s.width / 2)) {
          const hid = peekPose(c, side, size, 0);
          expect(isHidden(c, hid.x, hid.y, size / 2)).toBe(true);
          const tell = peekPose(c, side, size, tellOut(c, side, size));
          const past =
            side === 'over'
              ? c.y - c.ry - (tell.y - size / 2)
              : Math.abs(tell.x - c.x) + size / 2 - c.rx;
          expect(past / size).toBeGreaterThan(0.15);
          expect(past / size).toBeLessThan(0.5);
          const out = peekPose(c, side, size, 1);
          expect(isHidden(c, out.x, out.y, size / 2)).toBe(false);
          expect(Math.abs(out.x) + size / 2).toBeLessThanOrEqual(s.width / 2 + size * 0.5);
        }
    }
  });

  it('one creature to a cover, and it comes out somewhere else when it can', () => {
    const s = coversOf(stages[0] as (typeof stages)[number]);
    for (let i = 0; i < 20; i++) {
      const at = coverFor(s, new Set(['tree']), 'bush', null, i / 20);
      expect(at?.id).toBe('hedge');
    }
    expect(coverFor(s, new Set(['tree', 'hedge']), 'bush', null, 0.5)?.id).toBe('bush');
    expect(coverFor(s, new Set(['bush', 'tree', 'hedge']), null, null, 0.5)).toBeNull();
    const tree = s[1];
    if (tree) expect(coverFor(s, new Set(), null, tree, 0)?.id).toBe('tree');
  });

  it('everybody plays in wave 1, most later', () => {
    expect(peekShare(1)).toBe(1);
    for (const w of [2, 3, 4, 5, 9]) expect(peekShare(w)).toBeGreaterThanOrEqual(0.5);
  });
});
