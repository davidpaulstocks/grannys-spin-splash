import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { PLACE_BOSSES } from '../../src/scenes/carnival/bosses/placeBosses.data';
import {
  BIG_ONE_PICTURE,
  BOUNCY_PICTURE,
  bigOneId,
  bouncyId,
} from '../../src/scenes/carnival/waves/placeCast.data';
import { gangFor } from '../../src/scenes/carnival/gang/gangSwitch';
import { themeSequence } from '../../src/scenes/carnival/waves/waveRules';
import { piecesOf } from '../../src/scenes/carnival/setpiece/setPieceRules';
import { targetDef } from '../../src/scenes/carnival/targets.data';

const PLACES = MAP_PLACES.map((p) => p.id);
/** Creatures that fit a theme wherever they are used (a washing machine: laundry-like places only). */
const THEMED = new Set<string>(['tumble_dryer']);

describe('each world has its own big one and bouncer', () => {
  it('covers all 25 worlds', () => {
    for (const p of PLACES) {
      expect(BIG_ONE_PICTURE[p], p).toBeTruthy();
      expect(BOUNCY_PICTURE[p], p).toBeTruthy();
    }
  });

  it('shows no creature as star, co-star or big one in more than two worlds unless it fits the theme', () => {
    const count = new Map<string, Set<string>>();
    const add = (pic: string, p: string): void => {
      count.set(pic, (count.get(pic) ?? new Set()).add(p));
    };
    for (const p of PLACES) {
      for (const piece of piecesOf(p).filter((x) => x.role !== 'critter'))
        if (piece.art.type !== 'baked') add(piece.art.id, p);
      add(BIG_ONE_PICTURE[p] ?? '', p);
    }
    for (const [pic, worlds] of count)
      if (!THEMED.has(pic)) expect(worlds.size, `${pic}: ${[...worlds]}`).toBeLessThanOrEqual(2);
  });

  it('never repeats the big one in its own world as star, co-star, boss or bouncer', () => {
    for (const p of PLACES) {
      const others = [
        ...piecesOf(p).map((x) => (x.art.type === 'baked' ? '' : x.art.id)),
        PLACE_BOSSES.find((b) => b.placeId === p)?.picture,
        BOUNCY_PICTURE[p],
      ];
      expect(others, p).not.toContain(BIG_ONE_PICTURE[p]);
    }
  });

  it('puts the washing machine only in the Workshop (its star) and never leads a wave with the bloomers', () => {
    for (const p of PLACES) {
      for (let round = 0; round < 3; round++) {
        for (const t of themeSequence(p, round)) {
          expect(t.lead ?? '').not.toBe('bloomers');
          expect(t.pool).not.toContain('tumble_dryer');
          // A place with a gang throws its gang instead (`gang.test.ts`).
          if (gangFor(p)) continue;
          if (t.id === 'bigone') expect(t.lead).toBe(bigOneId(p));
          if (t.id === 'bouncy') expect(t.pool).toContain(bouncyId(p));
        }
      }
    }
  });

  it('keeps the big one a 32-hit giant and the bouncer a one-hit baddie', () => {
    for (const p of PLACES) {
      expect(targetDef(bigOneId(p))).toMatchObject({ kind: 'giant', hp: 32, gold: 220 });
      expect(targetDef(bouncyId(p))).toMatchObject({ kind: 'baddie', hp: 1, gold: 22 });
    }
  });
});
