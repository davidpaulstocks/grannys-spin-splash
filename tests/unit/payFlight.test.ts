/**
 * Flight by time (the `pay` arm, docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.4, item E4):
 * every payload has a flight time and a lob; a bolt's speed is its distance over that time, floored and
 * capped; the aim's lead uses the same time, so a slower shot still lands on what was aimed at; and
 * with the arm off nothing about a bolt changes.
 */

import { describe, expect, it } from 'vitest';

import { leadPoint, LEAD_MAX_PAY_S, type Leadable } from '../../src/scenes/carnival/aimLead';
import { stepMotion, type Motion } from '../../src/scenes/carnival/behaviours';
import { BOLT_OVERSHOOT, BOLT_SPEED, TOP_STRIP_PX } from '../../src/scenes/carnival/carnival.data';
import { applyLauncher } from '../../src/scenes/carnival/launchers/boltSetup';
import {
  FLIGHT_BY_PAYLOAD,
  FLIGHT_SPEED,
} from '../../src/scenes/carnival/launchers/flight/flight.data';
import {
  boltSpeedPx,
  flightSecondsFor,
  leadSecondsOf,
  payTraits,
  speedMulFor,
} from '../../src/scenes/carnival/launchers/flight/flightTimeRules';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import type { LauncherId } from '../../src/scenes/carnival/launchers/launcher.types';
import { ROLLER } from '../../src/scenes/carnival/launchers/payloads/payload.data';
import { FLIGHT } from '../../src/scenes/carnival/projlook/look.data';
import { arcLift } from '../../src/scenes/carnival/projlook/lookRules';
import type { Bolt } from '../../src/scenes/carnival/controls/fire.types';
import { restMuzzleY } from '../../src/scenes/show/rig/rigRules';

const IDS = Object.keys(FLIGHT_BY_PAYLOAD) as LauncherId[];
const ms = (id: LauncherId, d: number): number => flightSecondsFor(id, d) * 1000;

/** The farthest a creature can be from the muzzle: the field's top corners (field top is the view's top plus its strip). */
function fieldReach(width: number, height: number, portrait: boolean): number {
  const top = (720 - height) / 2;
  const bottom = top + height;
  const muzzle = restMuzzleY(bottom, height, portrait);
  return Math.hypot(width / 2, muzzle - (top + TOP_STRIP_PX));
}

function bolt(over: Partial<Bolt> = {}): Bolt {
  return {
    img: null as unknown as Bolt['img'],
    fixed: false,
    alive: true,
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    angle: -Math.PI / 2,
    left: 600,
    size: 1,
    pierce: 0,
    ricochets: 0,
    tier: 0,
    perfect: false,
    press: true,
    cageOnly: false,
    exact: true,
    hits: new Set<number>(),
    ...over,
  };
}

describe('the table of flight times (section 3.4)', () => {
  it('gives every payload a time and a lob in the order of the table', () => {
    expect(FLIGHT_BY_PAYLOAD.piercer).toMatchObject({ ms: 170, arc: 0 });
    expect(FLIGHT_BY_PAYLOAD.rapid.ms).toBe(200);
    expect(FLIGHT_BY_PAYLOAD.bomb.ms).toBe(240);
    for (const id of ['triple', 'bouncer'] as const) {
      expect(FLIGHT_BY_PAYLOAD[id].ms).toBeGreaterThanOrEqual(260);
      expect(FLIGHT_BY_PAYLOAD[id].ms).toBeLessThanOrEqual(320);
    }
    expect(FLIGHT_BY_PAYLOAD.puddle.ms).toBeGreaterThanOrEqual(300);
    expect(FLIGHT_BY_PAYLOAD.cluster.ms).toBeGreaterThanOrEqual(340);
    expect(FLIGHT_BY_PAYLOAD.cluster.ms).toBeLessThanOrEqual(380);
    expect(FLIGHT_BY_PAYLOAD.wide.ms).toBe(420);
    expect(FLIGHT_BY_PAYLOAD.volley.ms).toBe(420);
    expect(FLIGHT_BY_PAYLOAD.lobber.ms).toBe(480);
    expect(FLIGHT_BY_PAYLOAD.mega.ms).toBe(850);
    expect(FLIGHT_BY_PAYLOAD.mega.arc).toBeGreaterThanOrEqual(0.16);
    expect(FLIGHT_BY_PAYLOAD.mega.arc).toBeLessThanOrEqual(0.22);
  });

  it('takes its flight time over a middling throw, the same on a phone and a desktop', () => {
    // A roller rolls part of its way and a pinball flies at its own speed: their rows are not their times.
    for (const id of IDS.filter((i) => i !== 'roller' && i !== 'pinball')) {
      const t = FLIGHT_BY_PAYLOAD[id].ms;
      // Any throw the floor and the cap leave alone takes exactly its time.
      const lo = ((FLIGHT_BY_PAYLOAD[id].floorPxS ?? FLIGHT_SPEED.floorPxS) * t) / 1000;
      const hi = (FLIGHT_SPEED.capPxS * t) / 1000;
      for (const d of [lo + 1, (lo + hi) / 2, hi - 1])
        expect(ms(id, d), `${id} ${d}`).toBeCloseTo(t, 6);
    }
  });

  it('floors a short lob at 700 px/s (the mega at 350) and caps a long throw at today’s top speed', () => {
    expect(FLIGHT_SPEED.capPxS).toBe(BOLT_SPEED * 1.6);
    expect(boltSpeedPx('lobber', 100)).toBe(FLIGHT_SPEED.floorPxS);
    // The mega's own floor is lower, so it hangs even on a short throw.
    expect(boltSpeedPx('mega', 100)).toBe(FLIGHT_BY_PAYLOAD.mega.floorPxS);
    expect(ms('mega', 300)).toBeCloseTo(850, 6);
    expect(ms('mega', 200)).toBeGreaterThan(560);
    expect(boltSpeedPx('piercer', 5000)).toBe(FLIGHT_SPEED.capPxS);
    for (const id of IDS)
      for (const d of [10, 200, 600, 1200, 3000]) {
        const floor = FLIGHT_BY_PAYLOAD[id].floorPxS ?? FLIGHT_SPEED.floorPxS;
        expect(boltSpeedPx(id, d)).toBeGreaterThanOrEqual(floor);
        expect(boltSpeedPx(id, d)).toBeLessThanOrEqual(FLIGHT_SPEED.capPxS);
      }
    expect(speedMulFor('bomb', 600)).toBeCloseTo(600 / 0.24 / BOLT_SPEED, 6);
  });

  it('keeps the first three launchers a player meets snappy: 260 ms or less over the field', () => {
    const wide = fieldReach(1280, 720, false);
    const phone = fieldReach(720, 1558, true);
    expect(wide).toBeLessThan(1080);
    for (const id of ['bomb', 'rapid', 'triple'] as const) {
      for (let d = 20; d <= 1080; d += 20) expect(ms(id, d), `${id} ${d}`).toBeLessThanOrEqual(260);
      expect(ms(id, wide)).toBeLessThanOrEqual(260);
      // A tall phone's top corners are a little past 1080 px: there today's top speed holds it near 260 ms.
      expect(ms(id, phone)).toBeLessThanOrEqual(270);
    }
  });

  it('times a roller as its throw to the first third and its roll on to the landing', () => {
    const d = 600;
    const air = d * ROLLER.touchShare;
    expect(flightSecondsFor('roller', d)).toBeCloseTo(
      air / boltSpeedPx('roller', air) + (d - air) / ROLLER.speedPxS,
      6,
    );
    expect(flightSecondsFor('roller', 1100)).toBeLessThanOrEqual(LEAD_MAX_PAY_S);
  });

  it('draws each bomb with its payload’s own lob, the mega’s high enough to read as hanging', () => {
    const t = payTraits(FLIGHT.heavy, 'mega');
    expect(t.arcShare).toBe(FLIGHT_BY_PAYLOAD.mega.arc);
    expect(arcLift(0.5, 800, t)).toBeCloseTo(0.19 * 800, 6);
    expect(arcLift(0.5, 800, payTraits(FLIGHT.dart, 'piercer'))).toBe(0);
    expect(arcLift(0.5, 600, payTraits(FLIGHT.heavy, 'lobber'))).toBeGreaterThan(50);
  });
});

describe('the lead uses the same flight time, so slower shots still land', () => {
  const bounds = { left: 280, right: 1000, top: -349, bottom: 516 };
  const muzzle = { x: 640, y: 686 };

  function crosser(vx: number, y: number): { m: Motion; t: Leadable } {
    const m: Motion = {
      x: 400,
      y,
      vx,
      vy: 0,
      age: 1,
      dir: 1,
      phase: 0,
      cx: 400,
      cy: y,
      amp: 0,
      life: Infinity,
      leaving: false,
      entered: true,
    };
    const t: Leadable = {
      x: m.x,
      y: m.y,
      m,
      size: 100,
      speedScale: 1,
      isBoss: false,
      def: { behaviour: 'straight', speed: Math.abs(vx) },
    };
    return { m, t };
  }

  for (const id of IDS)
    it(`a creature crossing at 260 px/s is where a ${id} lands when it lands`, () => {
      for (const y of [0, 250]) {
        const { m, t } = crosser(260, y);
        const seconds = (d: number): number => flightSecondsFor(id, d);
        const at = leadPoint(t, muzzle, bounds, 1, seconds);
        // The bolt flies to the led point by the same rule it is launched with.
        const arrive = flightSecondsFor(id, Math.hypot(at.x - muzzle.x, at.y - muzzle.y));
        expect(arrive).toBeLessThanOrEqual(LEAD_MAX_PAY_S);
        const ahead = { ...m };
        for (let left = arrive; left > 1e-6; left -= Math.min(1 / 120, left))
          stepMotion('straight', ahead, Math.min(1 / 120, left), bounds, 260, 100);
        expect(Math.hypot(at.x - ahead.x, at.y - ahead.y), `${id} at y ${y}`).toBeLessThan(6);
        // A shot as slow as the mega leads far further than today's quick bomb would have.
        if (id === 'mega') expect(at.x - 400).toBeGreaterThan(260 * 0.5);
      }
    });

  it('gives the lead a clock only with the arm on', () => {
    expect(
      leadSecondsOf(launcherFor({ id: 'castle_crasher', rarityRank: 2, powerRating: 2e5 })),
    ).toBeUndefined();
    const on = leadSecondsOf(
      launcherFor({ id: 'castle_crasher', rarityRank: 2, powerRating: 2e5 }, true),
    );
    expect(on?.(700)).toBeCloseTo(flightSecondsFor('mega', 700), 6);
  });
});

describe('a bolt flies by time only with the arm on', () => {
  const tier = { size: 1, pierce: 0, ricochet: false };

  it('with the arm off keeps today’s speed and sets no payload trait', () => {
    const b = bolt();
    const l = launcherFor({ id: 'shark_soaker', rarityRank: 0, powerRating: 200 });
    applyLauncher(b, l, tier, 1);
    expect(b.speed).toBe(l.speed);
    expect(b.roll).toBeUndefined();
    expect(b.cluster).toBeUndefined();
    expect(b.reachMul).toBeUndefined();
  });

  it('with the arm on flies its aimed distance in its payload’s time (less the overshoot when not exact)', () => {
    const l = launcherFor({ id: 'shark_soaker', rarityRank: 0, powerRating: 200 }, true);
    const exact = bolt({ left: 600, exact: true });
    applyLauncher(exact, l, tier, 1);
    expect((600 / (BOLT_SPEED * (exact.speed ?? 0))) * 1000).toBeCloseTo(240, 6);
    const tap = bolt({ left: 600 + BOLT_OVERSHOOT, exact: false });
    applyLauncher(tap, l, tier, 1);
    expect((600 / (BOLT_SPEED * (tap.speed ?? 0))) * 1000).toBeCloseTo(240, 6);
  });

  it('flies a launcher of each payload in exactly the time the lead allows for it', () => {
    const one: Readonly<Record<LauncherId, string>> = {
      bomb: 'shark_soaker',
      rapid: 'bubble_blitz',
      triple: 'squirter',
      puddle: 'slime_slinger',
      lobber: 'rocking_chair_flinger',
      bouncer: 'splashjr',
      piercer: 'paper_plane_launcher',
      wide: 'hydro_blaster',
      volley: 'snowball_slinger',
      cluster: 'popcorn_popper',
      roller: 'bowling_ball_blaster',
      mega: 'castle_crasher',
      seeker: 'snake_blaster',
      geyser: 'triceratops_tank',
      sticky: 'chicken_egg_blaster',
      boomerang: 'banana_blaster',
      macaron: 'macaron_blaster',
      rain: 'oasis_soaker',
      pinball: 'star_pony',
      wave: 'surf_soaker',
      bola: 'saucer_spinner',
      freeze: 'blizzard_blaster',
      vortex: 'turbo_tornado',
    };
    for (const id of IDS) {
      const l = launcherFor({ id: one[id], rarityRank: 1, powerRating: 500 }, true);
      expect(l.id, one[id]).toBe(id);
      for (const d of [250, 600, 1000]) {
        const b = bolt({ left: d, exact: true });
        applyLauncher(b, l, tier, 1);
        const speed = BOLT_SPEED * (b.speed ?? 0);
        // A roller flies to its touchdown, then rolls the rest of the way at the roll's speed; a
        // boomerang reaches the aimed spot at half its loop's time, however far.
        const t = b.path
          ? b.path.s / 2
          : b.roll
            ? b.left / speed + (d - b.left) / ROLLER.speedPxS
            : d / speed;
        expect(t, `${id} ${d}`).toBeCloseTo(flightSecondsFor(id, d), 6);
      }
    }
  });

  it('resets every payload trait on a pooled bolt', () => {
    const b = bolt({
      cluster: { count: 5, splash: 40 },
      aftershock: 300,
      mega: true,
      reachMul: 1.8,
    });
    applyLauncher(
      b,
      launcherFor({ id: 'shark_soaker', rarityRank: 0, powerRating: 200 }, true),
      tier,
      1,
    );
    expect(b.cluster).toBeNull();
    expect(b.aftershock).toBe(0);
    expect(b.mega).toBe(false);
    expect(b.reachMul).toBe(1);
    expect(b.roll).toBeNull();
  });
});
