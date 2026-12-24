import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/scenes/carnival/impact/showExit', () => ({ showExit: vi.fn() }));
vi.mock('../../src/scenes/carnival/impact/bonk', () => ({ bonk: vi.fn() }));

import { DYING_MS } from '../../src/scenes/carnival/carnival.data';
import type { HitCtx } from '../../src/scenes/carnival/CarnivalHits';
import type { CarnivalTarget } from '../../src/scenes/carnival/CarnivalTarget';
import {
  SINGER_EXITS,
  emptyExit,
  fliesOff,
  singerExit,
} from '../../src/scenes/carnival/impact/emptyExit';
import type { Quality, Reaction } from '../../src/scenes/carnival/reactions.data';
import { SET_PIECE_TARGETS } from '../../src/scenes/carnival/setpiece/setPieceTargets';
import { singerHit } from '../../src/scenes/carnival/SingerHit';
import { TARGET_DEFS } from '../../src/scenes/carnival/targets.data';

const QUALITIES: readonly Quality[] = ['graze', 'clean', 'bullseye'];

/** Exits that are not flights swell or sag away in place within the dying time. */
const IN_PLACE: readonly Reaction[] = ['pop', 'confetti', 'coinburst', 'deflate', 'burst'];

describe('an emptied drop row always means an exit', () => {
  it('every creature kind in the data leaves the moment its last drop empties', () => {
    expect(DYING_MS).toBeLessThanOrEqual(300);
    for (const d of [...TARGET_DEFS, ...SET_PIECE_TARGETS]) {
      if (d.boss) continue;
      for (const q of QUALITIES)
        for (const r of [0, 0.3, 0.6, 0.99]) {
          const e = emptyExit(d.kind, q, null, r);
          expect(fliesOff(e) || IN_PLACE.includes(e), `${d.id} ${q} ${e}`).toBe(true);
        }
    }
  });

  it('a drenched singer flies off the stage, never the same exit twice running', () => {
    let last: Reaction | null = null;
    for (const r of [0, 0.2, 0.5, 0.7, 0.99, 0.1]) {
      const e = singerExit(last, r);
      expect(SINGER_EXITS).toContain(e);
      expect(fliesOff(e)).toBe(true);
      expect(e).not.toBe(last);
      last = e;
    }
  });
});

function fakeCtx(): HitCtx {
  const noop = (): void => undefined;
  const fx = {
    float: noop,
    coins: noop,
    confetti: noop,
    ring: noop,
    trail: noop,
    kick: noop,
    impact: { soak: { pips: noop, stars: noop, streak: noop } },
  };
  return {
    state: { drenches: 0 },
    combo: { chain: 0 },
    fx,
    audio: { accent: noop },
  } as unknown as HitCtx;
}

describe('the chef-cat case: a singer splashed to its last drop', () => {
  it('starts its exit on the same splash that empties its row', () => {
    const flight = { vx: 0, vy: 0, spin: 5, max: 1, offstage: false, t: 0 };
    const t = {
      x: 300,
      y: 300,
      size: 200,
      maxHp: 4,
      hp: 4,
      charge: 0,
      drenched: false,
      state: 'live',
      m: { age: 0, life: 99, leaving: false },
      tf: null,
      onTrail: null,
      flightVelocity: null as typeof flight | null,
      popped: null as Reaction | null,
      pop(e: Reaction) {
        this.popped = e;
        this.state = 'flung';
        this.flightVelocity = flight;
      },
    };
    const c = fakeCtx();
    for (let i = 0; i < 3; i++) {
      singerHit(c, t as unknown as CarnivalTarget, t.x, t.y, (g) => g, () => undefined);
      expect(t.state).toBe('live');
    }
    singerHit(c, t as unknown as CarnivalTarget, t.x, t.y, (g) => g, () => undefined);
    expect(t.hp).toBe(0);
    expect(t.state).toBe('flung');
    expect(t.popped && fliesOff(t.popped)).toBe(true);
    expect(flight.offstage).toBe(true);
    expect(c.state.drenches).toBe(1);
  });
});
