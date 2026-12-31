/** Package D4 of the duel: he is the gold thing in a lunge, any hit in time returns it, and nothing of it outlives it. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { Scale: {}, BlendModes: { ADD: 1 } } }));
vi.mock('../../src/poki', () => ({ measure: vi.fn() }));
vi.mock('../../src/audio/SFX', () => ({ playRisingWhoosh: vi.fn(), playCounter: vi.fn() }));
vi.mock('../../src/scenes/carnival/bossread2/clearArt', () => ({
  CLEAR_ART: { ring: 'bc_ring' },
  RING_R: 100,
  prepareClearArt: vi.fn(),
}));
vi.mock('../../src/scenes/carnival/bigattack/bigAttackArt', () => ({
  BIG_ART: { shadow: 'big-shadow', arrow: 'big-arrow', lane: 'big-lane', streak: 'big-streak' },
  LANE_HALF: { w: 32, h: 32 },
  ARROW_R: 64,
  bakeBigArt: vi.fn(),
}));
const held = vi.hoisted(() => ({ win: false }));
vi.mock('../../src/scenes/carnival/reward/winPlay', () => ({ winHeld: () => held.win }));

import { BigAttacks } from '../../src/scenes/carnival/bigattack/BigAttacks';
import { LUNGE } from '../../src/scenes/carnival/bigattack/bigAttack.data';
import { DuelLunge } from '../../src/scenes/carnival/bigattack/DuelLunge';
import {
  GOLD_LOOK,
  goldNow,
  mixHex,
  pulseTurns,
} from '../../src/scenes/carnival/bigattack/duelLungeRules';
import { resetShieldKnock, shieldKnocked } from '../../src/scenes/carnival/charge/shieldKnock';
import { chargePose, divePose, reelPose } from '../../src/scenes/carnival/bosses/moves/lungeRules';
import { HEAD_SHARE, type BossStage } from '../../src/scenes/carnival/bosses/moves/bossMoveRules';
import { BEAT } from '../../src/scenes/carnival/duel/duel.data';
import { DuelFight } from '../../src/scenes/carnival/duel/DuelFight';
import type { DuelEvent, DuelHost } from '../../src/scenes/carnival/duel/duel.types';
import { duelSeam, setActiveDuel } from '../../src/scenes/carnival/duel/duelSeam';

const DT = 1 / 60;
type Look = (img: object) => void;

function image(): object {
  const o = {
    visible: true,
    setDepth: () => o,
    setTint: () => o,
    setPosition: () => o,
    setAlpha: () => o,
    setScale: () => o,
    setRotation: () => o,
    setVisible: (v: boolean) => {
      o.visible = v;
      return o;
    },
    destroy: vi.fn(),
  };
  return o;
}

/** A fight at `stage` with the lunge's part in it, whose throws are always answered at once. */
function fightAt(stage: number) {
  const ticks: (() => void)[] = [];
  const target = {
    x: 600,
    y: 200,
    size: 200,
    tell: false,
    isBoss: true,
    onPlace: null as Look | null,
  };
  const boss = { state: 'fight', target };
  const moves = { charge: vi.fn(), dive: vi.fn(), reel: vi.fn(), reset: vi.fn() };
  const missileLanded = vi.fn();
  const scene = {
    add: { image },
    time: { now: 0 },
    events: {
      on: (_: string, f: () => void) => ticks.push(f),
      once: vi.fn(),
      off: vi.fn(),
    },
  };
  const h = { scene, missileLanded, fx: { kick: vi.fn() }, aimPoint: () => ({ x: 640, y: 0 }) };
  const fight = new DuelFight({
    stage,
    maxHp: 18,
    kinds: ['throw', 'lunge'],
    hp: () => 18,
    knockOuts: () => 0,
    slow: () => false,
    rng: () => 0,
  });
  const part = new DuelLunge({ h, boss, moves } as unknown as DuelHost, fight);
  const seen: DuelEvent[] = [];
  fight.setParts([
    { on: (e) => void (e.type === 'flight' && e.q.kind === 'throw' && fight.answer(1000)) },
    part,
    { on: (e) => void seen.push(e) },
  ]);
  setActiveDuel(fight);
  const step = (n = 1): void => {
    for (let i = 0; i < n; i++) {
      scene.time.now += DT * 1000;
      if (boss.state === 'fight') fight.step(DT);
      fight.updateParts(DT);
      ticks.forEach((t) => t());
    }
  };
  const until = (ok: () => boolean): void => {
    for (let i = 0; i < 6000 && !ok(); i++) step();
    expect(ok()).toBe(true);
  };
  return { fight, part, boss, target, moves, missileLanded, seen, step, until, scene };
}

const before = { ...duelSeam };
beforeEach(() => {
  held.win = false;
  resetShieldKnock();
});
afterEach(() => {
  Object.assign(duelSeam, before);
  setActiveDuel(null);
});

describe('a lunge', () => {
  it.each(Array.from({ length: 24 }, (_, i) => i + 2))(
    'at stage %i: a tap on him in the wind-up is the return, he reels, and the series opens him',
    (stage) => {
      const g = fightAt(stage);
      g.until(() => g.part.stage === 'gold');
      g.step(6);
      expect([g.part.signs, g.target.tell, g.fight.gold]).toEqual([5, true, true]);
      expect(shieldKnocked()).toBe(true);
      // A quick lob off the weak point: the least a hit can be.
      g.fight.hit({ weak: false, perfect: false });
      expect(g.seen.at(-1)?.type).toBe('returned');
      expect([g.part.stage, g.part.signs, g.target.tell]).toEqual(['idle', 0, false]);
      expect(g.moves.reel).toHaveBeenCalledTimes(1);
      // The rest of the series is answered too (stages 9 on ask two or three).
      g.until(() => {
        if (g.part.stage === 'gold') g.fight.hit({ weak: false, perfect: false });
        return g.fight.open;
      });
      expect(g.part.signs).toBe(0);
      expect(g.missileLanded).not.toHaveBeenCalled();
    },
  );

  it('not hit, comes down once: one blow on Granny, and his shadow and arrow are gone before it', () => {
    const g = fightAt(2);
    g.until(() => g.part.stage === 'dive');
    expect(g.part.signs).toBe(0);
    expect(g.moves.dive).toHaveBeenCalledWith(expect.anything(), LUNGE.diveMs);
    g.step(Math.ceil(LUNGE.diveMs / (DT * 1000)) + 2);
    expect(g.missileLanded).toHaveBeenCalledTimes(1);
    expect(g.missileLanded.mock.calls[0]?.[1]).toBe(true);
    const landed = g.seen.find((e) => e.type === 'landed');
    expect(landed).toMatchObject({ stalled: false });
    expect(g.part.stage).toBe('idle');
  });

  it('is too late to hit once he is coming down', () => {
    const g = fightAt(2);
    g.until(() => g.part.stage === 'dive');
    g.fight.hit({ weak: true, perfect: true });
    expect(g.fight.state.beat).toBe('flight');
    expect(g.part.stage).toBe('dive');
  });

  it.each(['gold', 'dive'] as const)('beaten in the middle of the %s, leaves nothing', (when) => {
    const g = fightAt(4);
    g.until(() => g.part.stage === when);
    g.step(3);
    g.boss.state = 'defeat';
    g.step();
    expect([g.part.stage, g.part.signs, g.target.tell]).toEqual(['idle', 0, false]);
    g.step(120);
    expect(g.missileLanded).not.toHaveBeenCalled();
  });

  it('leaves nothing when a Big Win stops the fight, and when a retry clears the air', () => {
    const g = fightAt(4);
    g.until(() => g.part.stage === 'gold' && g.part.signs > 0);
    held.win = true;
    g.step();
    expect(g.part.signs).toBe(0);
    held.win = false;
    const again = fightAt(4);
    again.until(() => again.part.stage === 'dive');
    again.fight.cancel(1000);
    expect(again.part.stage).toBe('idle');
    again.step(40);
    expect(again.missileLanded).not.toHaveBeenCalled();
  });

  it('lights him gold only while he can be hit', () => {
    const g = fightAt(2);
    const setTint = vi.fn();
    g.target.onPlace?.({ setTint });
    expect(setTint).not.toHaveBeenCalled();
    g.until(() => g.part.stage === 'gold');
    g.target.onPlace?.({ setTint });
    expect(setTint).toHaveBeenCalledTimes(1);
    g.until(() => g.part.stage === 'dive');
    g.target.onPlace?.({ setTint });
    expect(setTint).toHaveBeenCalledTimes(1);
  });
});

describe('the old big attacks', () => {
  it('ask nothing and answer nothing in a duel, and are as they were without one', () => {
    const g = fightAt(25);
    const h = { scene: g.scene, fx: {}, hud: {} };
    const big = new BigAttacks(h as never, { ...g.target } as never, 25);
    big.start('fast', 6000);
    expect([big.due(99_000), big.counter(1, 0, 0)]).toEqual([null, 0]);
    setActiveDuel(null);
    const old = new BigAttacks(h as never, { ...g.target } as never, 25);
    expect(old.due(4000)).toBeNull();
    expect([null, 'fast']).toContain(old.due(99_000));
  });
});

describe('his body', () => {
  const s: BossStage = {
    left: 280,
    right: 1000,
    headTop: 60,
    lineY: 560,
    size: 220,
    home: { x: 640, y: 210 },
  };
  const from = { x: 640, y: 210 };
  it('starts where he is, rises and swells, and sways only when asked', () => {
    expect(chargePose(0, 0, from, false, s)).toMatchObject({ x: 640, y: 210, scale: 1, rot: 0 });
    const end = chargePose(1, 1100, from, false, s);
    expect(end.y).toBeLessThan(210);
    expect(end.scale).toBeGreaterThan(1.1);
    expect(end.x).toBe(640);
    expect(chargePose(0.3, 375, from, true, s).x).toBeGreaterThan(700);
  });
  it('comes down on her hands, and reels back to his own size, his head always under the bar', () => {
    const wound = chargePose(1, 1100, from, false, s);
    expect(divePose(0, wound, { x: 500, y: 640 })).toMatchObject({ x: wound.x, y: wound.y });
    const down = divePose(1, wound, { x: 500, y: 640 });
    expect([down.y, down.x < 530, down.scale]).toEqual([560, true, 1.3]);
    for (let k = 0; k <= 1; k += 0.05)
      for (const p of [chargePose(k, k * 1100, from, true, s), reelPose(k, wound, 1, s)]) {
        expect(p.y - HEAD_SHARE * s.size * p.scale).toBeGreaterThanOrEqual(s.headTop - 0.01);
        expect(p.x).toBeGreaterThan(s.left);
        expect(p.x).toBeLessThan(s.right);
      }
    const rest = reelPose(1, wound, 1, s);
    expect(rest.scale).toBe(1);
    expect(rest.rot).toBeCloseTo(0, 6);
    expect(rest.squash).toBe(0);
  });
});

describe('the gold', () => {
  it('closes its ring as he comes down and never throbs faster than three a second', () => {
    expect(goldNow(0, 1200).close).toBe(GOLD_LOOK.close.from);
    expect(goldNow(1200, 1200).close).toBeCloseTo(1, 6);
    for (const warn of [900, 1400])
      for (let t = 0; t < warn; t += 50)
        expect((pulseTurns(t + 50, warn) - pulseTurns(t, warn)) / 0.05).toBeLessThanOrEqual(3.001);
    expect(BEAT.perfectMs).toBe(400);
    expect(mixHex(0x000000, 0xffffff, 0.5)).toBe(0x808080);
    expect(mixHex(0xffe9a8, 0xffc93c, 1)).toBe(0xffc93c);
  });
});
