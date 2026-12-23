import { existsSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { MOTION, STRAY, strayAt, strayEnvelope } from '../../src/scenes/carnival/ammo/ammoMotion';
import {
  AIMED_LOOK,
  DECOY_LOOK,
  DIVE_S,
  FIRST_WORLD_WARN_S,
  PLAIN_HIT_PX,
  flightAt,
  handsPoint,
  hitRadius,
  plainWarnS,
  planFlight,
  probeTier,
  releaseCeiling,
  sizeAt,
  warnFloor,
  type StageBox,
} from '../../src/scenes/carnival/ammo/ammoRules';
import {
  POP_SOUND,
  THROW_SOUND,
  recipePeak,
  recipeSeconds,
} from '../../src/scenes/carnival/ammo/ammoSounds.data';
import { heldPose } from '../../src/scenes/carnival/ammo/ammoTell';
import type { AmmoDef } from '../../src/scenes/carnival/ammo/ammo.types';
import {
  AMMO_IDS,
  AMMO_PLACE,
  BOMB_AMMO,
  ammoDef,
  ammoFor,
} from '../../src/scenes/carnival/ammo/bossAmmo.data';
import { phasesFor } from '../../src/scenes/carnival/bosses/placeBossRules';
import { PLACE_BOSSES } from '../../src/scenes/carnival/bosses/placeBosses.data';
import { VILLAINS } from '../../src/scenes/carnival/bosses/villains.data';
import { MIN_TELEGRAPH_S, WORLD_TIERS } from '../../src/scenes/carnival/jeopardy/jeopardy.data';
import { planBombs, tierFor, worldNumber } from '../../src/scenes/carnival/jeopardy/jeopardyRules';

/** An upright phone and a sideways screen, as the carnival lays them out (top strip 70, play line at 60% and 68%). */
const BOXES: Record<string, StageBox> = {
  upright: { left: 0, right: 720, top: 70, lineY: 768, bottom: 1280 },
  sideways: { left: 0, right: 1280, top: 70, lineY: 490, bottom: 720 },
};
const DEFS: AmmoDef[] = [...AMMO_IDS.map(ammoDef), BOMB_AMMO];
const FLOOR_UP = 50;

/** Every flight a boss could throw in a view: from high, from the lowest it may leave, from either side, aimed and not. */
function flightsFor(def: AmmoDef, box: StageBox, world: number, speed: number) {
  const tier = { telegraphS: tierFor(world, false).telegraphS, world };
  const mid = (box.left + box.right) / 2;
  const out = [];
  for (const fromX of [mid - 250, mid, mid + 250])
    for (const fromY of [box.top + 60, releaseCeiling(box), box.lineY + 80])
      for (const aimed of [true, false])
        for (const side of [-1, 1]) {
          const to = aimed
            ? handsPoint(mid + 20 * side, box.bottom)
            : { x: mid + side * 230, y: box.bottom - FLOOR_UP };
          const ask = {
            from: { x: fromX, y: fromY },
            to,
            aimed,
            motion: def.motion,
            amp: def.amp,
            speed,
            tier,
            box,
            side,
            seed: 0.37,
          };
          out.push({ ask, flight: planFlight(ask), tier });
        }
  return out;
}

describe('boss ammo: one painted missile per villain', () => {
  it('has a row and a picture of at most 20 KB for every villain, in journey order', () => {
    expect(AMMO_IDS.map((id) => AMMO_PLACE[id])).toEqual(VILLAINS.map((v) => v.placeId));
    for (const id of AMMO_IDS) {
      const file = `public/sprites/villains/ammo/${id}.webp`;
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, file).toBeLessThanOrEqual(20 * 1024);
      expect(existsSync(`public/sprites/visitors/${id}_idle.webp`), id).toBe(true);
    }
  });
  it('gives a place with no villain of its own the baked bomb', () => {
    expect(ammoFor('space')).toBe(BOMB_AMMO);
    expect(ammoFor('nowhere')).toBe(BOMB_AMMO);
    for (const b of PLACE_BOSSES)
      expect(ammoFor(b.placeId).id === 'bomb').toBe(b.placeId === 'space');
  });
  it('makes every boss different: its own missile, sound and mix of flight, trail, tell and strike', () => {
    const defs = AMMO_IDS.map(ammoDef);
    expect(new Set(defs.map((d) => d.name)).size).toBe(defs.length);
    const mix = defs.map((d) => [d.motion, d.trail.bit, d.tell, d.strike, d.roam].join('/'));
    expect(new Set(mix).size).toBe(defs.length);
    const sounds = AMMO_IDS.map((id) => JSON.stringify(THROW_SOUND[id]));
    expect(new Set(sounds).size).toBe(defs.length);
  });
  it('never gives two neighbours on the journey the same flight or the same strike', () => {
    const defs = AMMO_IDS.map(ammoDef);
    for (let i = 1; i < defs.length; i++) {
      const a = defs[i - 1] as AmmoDef;
      const b = defs[i] as AmmoDef;
      expect(a.motion, `${a.id} and ${b.id}`).not.toBe(b.motion);
      expect(a.strike, `${a.id} and ${b.id}`).not.toBe(b.strike);
    }
  });
  it('uses every flight archetype and every strike at least twice', () => {
    const defs = AMMO_IDS.map(ammoDef);
    for (const m of Object.keys(MOTION).filter((k) => k !== 'straight'))
      expect(defs.filter((d) => d.motion === m).length, m).toBeGreaterThanOrEqual(2);
    for (const s of ['lunge', 'swoop', 'slam', 'rush', 'roll', 'hop', 'whirl'])
      expect(defs.filter((d) => d.strike === s).length, s).toBeGreaterThanOrEqual(2);
  });
});

describe('the warning is never short, whatever the boss, the world or the screen', () => {
  it('holds the floors: 1.2 s in the first world, 0.75 s anywhere, the tier everywhere', () => {
    expect(warnFloor({ telegraphS: 0.2, world: 1 })).toBe(FIRST_WORLD_WARN_S);
    expect(warnFloor({ telegraphS: 0.2, world: 9 })).toBe(MIN_TELEGRAPH_S);
    expect(warnFloor({ telegraphS: 1.4, world: 1 })).toBe(1.4);
  });
  it('gives every missile of every boss at least the tier and never less than a plain one', () => {
    for (const def of DEFS)
      for (const box of Object.values(BOXES))
        for (const t of WORLD_TIERS) {
          const world = t.upTo;
          // The fastest attack a boss of that world can throw (phase three's volley), at the tier's pace.
          const fastest = Math.max(
            ...phasesFor('bomber', world - 1).flatMap((p) => p.attacks.map((a) => a.speed)),
          );
          for (const { flight, ask, tier } of flightsFor(def, box, world, fastest * t.speed)) {
            expect(flight.warnS, `${def.id} world ${world}`).toBeGreaterThanOrEqual(
              warnFloor(tier) - 1e-9,
            );
            expect(flight.warnS).toBeGreaterThanOrEqual(MIN_TELEGRAPH_S);
            if (world === 1) expect(flight.warnS).toBeGreaterThanOrEqual(FIRST_WORLD_WARN_S);
            expect(flight.warnS).toBeGreaterThanOrEqual(
              plainWarnS(flight.from, flight.entry, ask.speed, tier) - 1e-9,
            );
          }
        }
  });
  it('keeps every missile above the play line for the whole warning and inside the screen', () => {
    for (const def of DEFS)
      for (const box of Object.values(BOXES))
        for (const { flight } of flightsFor(def, box, 1, 300)) {
          expect(flight.from.y).toBeLessThanOrEqual(releaseCeiling(box) + 1e-9);
          // One check a flight (thousands of flights): the first sample that breaks a rule is named.
          let bad = '';
          for (let i = 0; i < 40 && !bad; i++) {
            const p = flightAt(flight, def.motion, (flight.warnS * i) / 40);
            if (p.y > box.lineY + 0.5) bad = `below the line at ${i}`;
            else if (p.y < box.top - 40) bad = `over the top at ${i}`;
            else if (p.x < box.left - 30 || p.x > box.right + 30) bad = `off the side at ${i}`;
            else if (Math.abs(p.toLineS - flight.warnS * (1 - i / 40)) > 1e-6)
              bad = `clock at ${i}`;
          }
          expect(bad, def.id).toBe('');
        }
  });
  it('crosses the line exactly where the warning says and ends exactly where it was sent', () => {
    for (const def of DEFS)
      for (const box of Object.values(BOXES))
        for (const { flight } of flightsFor(def, box, 5, 420)) {
          const atLine = flightAt(flight, def.motion, flight.warnS - 1e-6);
          expect(Math.hypot(atLine.x - flight.entry.x, atLine.y - flight.entry.y)).toBeLessThan(1);
          const end = flightAt(flight, def.motion, flight.warnS + flight.diveS + 1e-6);
          expect(end.done).toBe(true);
          expect(end.x).toBeCloseTo(flight.to.x, 6);
          expect(end.y).toBeCloseTo(flight.to.y, 6);
        }
  });
  it('sends only the aimed missile at Granny: a quick charge, bigger; the others fall wide at an easy pace', () => {
    for (const def of DEFS) {
      const box = BOXES.upright as StageBox;
      for (const { flight } of flightsFor(def, box, 3, 380)) {
        if (flight.aimed) {
          expect(flight.diveS).toBe(DIVE_S);
          expect(
            sizeAt(def, true, flightAt(flight, def.motion, flight.warnS + DIVE_S)),
          ).toBeGreaterThan(1.4);
        } else {
          expect(flight.diveS).toBeGreaterThanOrEqual(0.25);
          expect(Math.abs(flight.to.x - 360)).toBeGreaterThanOrEqual(190);
        }
      }
    }
  });
});

describe('no pattern is harder to hit than the plain missile', () => {
  it('never shrinks the hit disc, grows it with the stray and always covers its own line', () => {
    for (const def of DEFS)
      for (const box of Object.values(BOXES))
        for (const { flight } of flightsFor(def, box, 1, 300)) {
          const r = hitRadius(flight);
          expect(r).toBeGreaterThanOrEqual(PLAIN_HIT_PX);
          let worst = 0;
          for (let i = 0; i <= 40; i++) {
            const p = flightAt(flight, def.motion, (flight.warnS * i) / 40);
            worst = Math.max(worst, Math.hypot(p.x - p.lineX, p.y - p.lineY));
          }
          expect(worst, `${def.id} strays ${worst}`).toBeLessThanOrEqual(flight.reachPx + 1e-6);
          expect(worst + 10).toBeLessThanOrEqual(r);
        }
  });
  it('is back on its line for the last stretch before the play line', () => {
    expect(strayEnvelope(STRAY.goneBy)).toBe(0);
    expect(strayEnvelope(1)).toBe(0);
    expect(strayEnvelope(0)).toBe(0);
    for (const m of Object.keys(MOTION) as (keyof typeof MOTION)[]) {
      const s = strayAt(m, 0.97, 60, 0.3);
      expect(Math.abs(s.side) + Math.abs(s.up)).toBe(0);
    }
  });
  it('weaves less when the warning is short', () => {
    const box = BOXES.upright as StageBox;
    const def = ammoDef('glitter');
    const ask = {
      from: { x: 360, y: 300 },
      to: handsPoint(360, box.bottom),
      aimed: true,
      motion: def.motion,
      amp: def.amp,
      box,
      side: 1,
      seed: 0,
    };
    const slow = planFlight({ ...ask, speed: 200, tier: { telegraphS: 1.4, world: 1 } });
    const fast = planFlight({ ...ask, speed: 2000, tier: { telegraphS: 0.8, world: 20 } });
    expect(fast.reachPx).toBeLessThan(slow.reachPx);
  });
});

describe('an aimed missile and a harmless one never look alike', () => {
  it('draws the harmless one clearly smaller and paler, with no danger glow and a thin trail', () => {
    expect(AIMED_LOOK.scale / DECOY_LOOK.scale).toBeGreaterThanOrEqual(1.4);
    expect(DECOY_LOOK.alpha).toBeLessThanOrEqual(0.75);
    expect(AIMED_LOOK.alpha).toBe(1);
    expect(AIMED_LOOK.halo).toBe(true);
    expect(DECOY_LOOK.halo).toBe(false);
    expect(DECOY_LOOK.trailEvery).toBeGreaterThan(AIMED_LOOK.trailEvery);
  });
});

describe('reading the tier from the jeopardy planner', () => {
  it('matches the tier table for every world, with and without gentle help and a retry', () => {
    const lineY = 768;
    const landY = 1230;
    for (const t of WORLD_TIERS)
      for (const gentle of [false, true])
        for (const slow of [1, 0.8]) {
          const tier = tierFor(t.upTo, gentle, slow);
          const plan = (raw: Parameters<typeof planBombs>[0], phase: number, grannyX: number) =>
            planBombs(raw, { tier, phase, grannyX, landY, lineY, rng: () => 0.5 });
          for (const phase of [0, 1, 2]) {
            const got = probeTier(plan, phase, 360, lineY);
            expect(got.telegraphS).toBeCloseTo(tier.telegraphS, 6);
            expect(got.speed).toBeCloseTo(tier.speed, 6);
          }
        }
  });
  it('knows the journey: the garden is the first world', () => {
    expect(worldNumber('garden')).toBe(1);
    expect(worldNumber(AMMO_PLACE.fang)).toBe(24);
  });
});

describe('sounds and tells', () => {
  it('keeps every sound short and quiet', () => {
    for (const r of [...Object.values(THROW_SOUND), ...Object.values(POP_SOUND)]) {
      expect(recipeSeconds(r)).toBeLessThanOrEqual(0.6);
      expect(recipePeak(r)).toBeLessThanOrEqual(0.35);
      expect(r.length).toBeGreaterThan(0);
    }
  });
  it('shows the held missile from nothing to full size, in view the whole tell', () => {
    for (const def of AMMO_IDS.map(ammoDef)) {
      expect(heldPose(def.tell, 0, 0).scale * heldPose(def.tell, 0, 0).alpha).toBeLessThan(0.7);
      const end = heldPose(def.tell, 1, 800);
      expect(end.alpha).toBe(1);
      expect(end.scale).toBeGreaterThan(0.9);
      for (let i = 0; i <= 20; i++) {
        const p = heldPose(def.tell, i / 20, i * 40);
        expect(Math.abs(p.dx)).toBeLessThanOrEqual(30);
        expect(Math.abs(p.dy)).toBeLessThanOrEqual(80);
      }
    }
  });
});
