import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { paceFor } from '../../src/scenes/carnival/waves/placePace';
import { MOMENT_KINDS, PARADE, PINATA } from '../../src/scenes/carnival/bigmoment/bigMoment.data';
import {
  momentFor,
  momentIds,
  paradeJackpot,
  paradeStep,
  paradeWon,
  pinataBurst,
} from '../../src/scenes/carnival/bigmoment/bigMomentRules';
import { WAVES_PER_ROUND } from '../../src/scenes/carnival/carnival.data';
import { mayStart } from '../../src/scenes/carnival/greatgong/greatGongRules';
import { GG_CLEAR_OF_FEATURE_MS } from '../../src/scenes/carnival/greatgong/greatGong.data';
import { SOAK } from '../../src/scenes/carnival/impact/soak.data';
import { capHp } from '../../src/scenes/carnival/impact/soakRules';
import { BASE_SIZE_PX } from '../../src/scenes/carnival/setpiece/setPieces.data';
import {
  FeatureFeed,
  SET_PIECES,
  featureFor,
  featurePlan,
  gongWave,
  lateBonus,
  pieceGold,
  piecesOf,
} from '../../src/scenes/carnival/setpiece/setPieceRules';
import { SET_PIECE_TARGETS } from '../../src/scenes/carnival/setpiece/setPieceTargets';

const GATE = {
  roundMs: 0,
  retreat: false,
  playing: true,
  bossOnWall: false,
  swoopers: 0,
  sinceSwooperMs: 1e9,
  gongUp: false,
};

describe('set pieces: who they are', () => {
  it('every world has one to three, each 1.6x to 2.5x as big or a small critter', () => {
    for (const p of MAP_PLACES) {
      const ps = piecesOf(p.id);
      expect(ps.length, p.id).toBeGreaterThanOrEqual(1);
      expect(ps.length, p.id).toBeLessThanOrEqual(3);
      for (const s of ps) {
        const scale = s.size / BASE_SIZE_PX;
        if (s.role === 'critter') expect(scale).toBeLessThan(1);
        else {
          expect(scale).toBeGreaterThanOrEqual(1.6 - 0.01);
          expect(scale).toBeLessThanOrEqual(2.5 + 0.01);
        }
      }
    }
  });

  it('never needs more than the hit cap (4 splashes) with its shield counted', () => {
    for (const s of SET_PIECES) expect(s.hp + s.shield).toBeLessThanOrEqual(SOAK.maxSplashes);
    for (const d of SET_PIECE_TARGETS)
      expect(capHp(d.hp, 3, d.shield, d.kind) + d.shield).toBeLessThanOrEqual(
        d.kind === 'giant' ? SOAK.maxSplashesGiant : SOAK.maxSplashes,
      );
  });

  it('the harder to hit and the more splashes, the more it pays; a small quick one pays a lot', () => {
    expect(pieceGold('zoom', 3, 200)).toBeGreaterThan(pieceGold('loom', 3, 200));
    expect(pieceGold('loom', 4, 200)).toBeGreaterThan(pieceGold('loom', 2, 200));
    expect(pieceGold('dart', 1, 90)).toBeGreaterThan(pieceGold('dart', 1, 200));
  });

  it('a looming piece pays more the closer it has come, and nothing extra far away', () => {
    expect(lateBonus(100, 0)).toBe(0);
    expect(lateBonus(100, 1)).toBeGreaterThan(lateBonus(100, 0.4));
  });

  it('the pieces use many different moves, each reused across worlds', () => {
    const moves = new Map<string, number>();
    for (const s of SET_PIECES) moves.set(s.move, (moves.get(s.move) ?? 0) + 1);
    expect(moves.size).toBeGreaterThanOrEqual(9);
    for (const [m, n] of moves) if (m !== 'drift') expect(n, m).toBeGreaterThan(1);
  });
});

describe('the plan of a round: at most one feature a wave, never the first unless the world opens with its star', () => {
  it('holds in every world and lap', () => {
    for (const p of MAP_PLACES)
      for (let round = 0; round < 4; round++) {
        const opens = paceFor(p.id).pieceIn === 1;
        const waves = featurePlan(p.id, round).map((f) => f.wave);
        expect(new Set(waves).size, `${p.id}/${round}`).toBe(waves.length);
        for (const w of waves) {
          expect(w).toBeGreaterThanOrEqual(opens ? 1 : 2);
          expect(w).toBeLessThanOrEqual(WAVES_PER_ROUND);
        }
        const first = featureFor(p.id, 1, round);
        if (opens) expect(first?.kind ?? 'star').toBe('star');
        else expect(first).toBeNull();
      }
  });

  it('is the same every time it is asked', () => {
    expect(featurePlan('kitchen', 1)).toEqual(featurePlan('kitchen', 1));
  });
});

describe('big moments take turns', () => {
  it('neighbouring worlds never have the same moment, and the lap moves it on', () => {
    for (let i = 0; i + 1 < MAP_PLACES.length; i++) expect(momentFor(i)).not.toBe(momentFor(i + 1));
    expect(momentFor(0, 1)).not.toBe(momentFor(0, 0));
    expect(new Set(MOMENT_KINDS.map((_, i) => momentFor(i))).size).toBe(MOMENT_KINDS.length);
  });

  it('what each moment throws is bounded', () => {
    expect(momentIds('parade')).toHaveLength(PARADE.count);
    expect(momentIds('pinata')).toHaveLength(1);
    expect(momentIds('gong')).toHaveLength(0);
    expect(pinataBurst().length).toBeLessThanOrEqual(5);
  });

  it('the parade pays a rising ladder and a jackpot only for every balloon', () => {
    expect(paradeStep(2)).toBeGreaterThan(paradeStep(1));
    expect(paradeStep(99)).toBe(paradeStep(PARADE.count));
    expect(paradeWon(PARADE.count, 0)).toBe(true);
    expect(paradeWon(PARADE.count - 1, 1)).toBe(false);
    expect(paradeJackpot(10)).toBeGreaterThan(paradeJackpot(0));
    expect(PINATA.splashes).toBeLessThanOrEqual(SOAK.maxSplashes);
  });
});

describe('the Great Gong is a rare jackpot', () => {
  it('comes only in its planned wave, once a lap, in some worlds', () => {
    const waves = MAP_PLACES.map((p) => gongWave(p.id, 0));
    expect(waves.filter((w) => w !== null).length).toBeGreaterThan(0);
    expect(waves.filter((w) => w === null).length).toBeGreaterThan(waves.length / 2);
    for (const w of waves) if (w !== null) expect(w).toBeGreaterThanOrEqual(2);
  });

  it('keeps 20 s clear of a set piece or boss and out of other waves', () => {
    expect(mayStart({ ...GATE, inPlannedWave: true })).toBe(true);
    expect(mayStart({ ...GATE, inPlannedWave: false })).toBe(false);
    expect(
      mayStart({ ...GATE, inPlannedWave: true, sinceFeatureMs: GG_CLEAR_OF_FEATURE_MS - 1 }),
    ).toBe(false);
    expect(mayStart({ ...GATE, inPlannedWave: true, sinceFeatureMs: GG_CLEAR_OF_FEATURE_MS })).toBe(
      true,
    );
  });

  it('has no set piece in the wave before it', () => {
    for (const p of MAP_PLACES) {
      const w = gongWave(p.id, 0);
      if (w === null) continue;
      expect(featureFor(p.id, w - 1, 0)).toBeNull();
    }
  });
});

describe('the feature feed deals one feature a wave, once', () => {
  const flow = (
    runMs: number,
  ): { phase: string; runMs: number; held: number; noteExtra(ms?: number): void } => ({
    phase: 'run',
    runMs,
    held: 0,
    noteExtra(): void {
      this.held++;
    },
  });

  it('gives nothing in wave 1, then the plan at its moment, once', () => {
    const feed = new FeatureFeed();
    expect(feed.due('garden', 1, 1, 0, flow(99999))).toEqual([]);
    const f = featurePlan('garden', 0)[0];
    if (!f) throw new Error('no feature');
    const early = flow(f.atMs - 1);
    expect(feed.due('garden', f.wave, f.wave, 0, early)).toEqual([]);
    const on = flow(f.atMs);
    expect(feed.due('garden', f.wave, f.wave, 0, on)).toEqual(f.ids);
    expect(on.held).toBe(f.ids.length);
    expect(feed.due('garden', f.wave, f.wave, 0, flow(f.atMs + 500))).toEqual([]);
  });

  it('thins the wall while a feature is due or out, and not otherwise', () => {
    const feed = new FeatureFeed();
    const f = featurePlan('garden', 0)[0];
    if (!f) throw new Error('no feature');
    feed.due('garden', f.wave, f.wave, 0, flow(0));
    expect(feed.cap(0)).toBe(Infinity);
    expect(feed.cap(f.atMs)).toBeLessThan(Infinity);
    expect(feed.cap(f.atMs + f.holdMs + 5000)).toBe(Infinity);
  });
});
