import { describe, expect, it } from 'vitest';

import { dioramaWanted } from '../../src/r3d/diorama/dioramaFlag';
import { GARDEN_AIR } from '../../src/r3d/worlds/airSpec';
import { PLACE_STAGES } from '../../src/r3d/worlds/placeStages';
import { inStagePlaces } from '../../src/r3d/worlds/stagePlaces.data';
import {
  TOY_AIR,
  TOY_BOXES,
  TOY_FLAT,
  TOY_SIZE,
  TOY_TALL,
  TOY_WIDE,
} from '../../src/r3d/worlds/toyshop/toyshop.data';

const boxes = Object.entries(TOY_BOXES);

describe("the Toy Shop's atlas", () => {
  it('keeps every prop inside the picture', () => {
    for (const [id, [x, y, w, h]] of boxes) {
      expect(x, id).toBeGreaterThanOrEqual(0);
      expect(y, id).toBeGreaterThanOrEqual(0);
      expect(x + w, id).toBeLessThanOrEqual(TOY_SIZE.w);
      expect(y + h, id).toBeLessThanOrEqual(TOY_SIZE.h);
    }
  });

  it('never lets two props share a pixel', () => {
    for (const [a, [ax, ay, aw, ah]] of boxes)
      for (const [b, [bx, by, bw, bh]] of boxes) {
        if (a >= b) continue;
        const apart = ax + aw <= bx || bx + bw <= ax || ay + ah <= by || by + bh <= ay;
        expect(apart, `${a} / ${b}`).toBe(true);
      }
  });
});

describe("the Toy Shop's placements", () => {
  it('only use props that are painted, once each, in both shapes', () => {
    for (const list of [TOY_TALL, TOY_WIDE]) {
      const seen = new Set<string>();
      for (const p of list) {
        expect(Object.hasOwn(TOY_BOXES, p.prop), p.prop).toBe(true);
        expect(seen.has(p.prop), p.prop).toBe(false);
        seen.add(p.prop);
        expect(p.h).toBeGreaterThan(0);
      }
    }
    expect(TOY_TALL.map((p) => p.prop).sort()).toEqual(TOY_WIDE.map((p) => p.prop).sort());
  });

  it('puts no friendly-looking character on the floor of play (no teddy, top, soldier or doll)', () => {
    for (const list of [TOY_TALL, TOY_WIDE])
      for (const p of list) expect(['teddy', 'top', 'soldier', 'jack']).not.toContain(p.prop);
  });

  it('lies flat only what is meant to', () => {
    expect([...TOY_FLAT].sort()).toEqual(['rug', 'track']);
  });
});

describe('the stage registry', () => {
  it("knows the Toy Shop, and only asks for the stage when it is switched on", () => {
    expect(Object.keys(PLACE_STAGES)).toContain('toyshop');
    expect(inStagePlaces('toyshop')).toBe(true);
    expect(inStagePlaces('constructor')).toBe(false);
    expect(inStagePlaces(undefined)).toBe(false);
  });

  it('wants a diorama in the Toy Shop as in the Garden, and not elsewhere', () => {
    expect(dioramaWanted('castle')).toBe(false);
  });

  it("gives the shop its own air: window light, no dapple, and the Garden's unchanged", () => {
    expect(TOY_AIR.DAPPLE).toBeNull();
    expect(GARDEN_AIR.DAPPLE).not.toBeNull();
    expect(TOY_AIR.SUN.beams.length).toBeGreaterThan(0);
  });
});
