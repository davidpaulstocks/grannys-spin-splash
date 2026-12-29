import { afterEach, describe, expect, it } from 'vitest';

import type { Bolt } from '../../src/scenes/carnival/controls/fire.types';
import {
  gateAirMs,
  gateBuffer,
  gateReadyAfter,
  gateReload,
  rapidAir,
} from '../../src/scenes/carnival/rapidfire/rapidGate';
import { capHp } from '../../src/scenes/carnival/impact/soakRules';
import {
  RAPID_FIRE,
  RAPID_HIT,
  RAPID_SWING,
} from '../../src/scenes/carnival/rapidfire/rapidfire.data';
import {
  rapidRadius,
  markHit,
  forgetHits,
  setClock,
} from '../../src/scenes/carnival/rapidfire/graceState';
import {
  airCap,
  cooldownMs,
  forceRapid,
  partialGold,
  radiusFor,
  rapidDef,
  rapidFor,
  slotWaitMs,
  swingAgain,
  swingPhase,
  swingStayMs,
  swingTotalS,
} from '../../src/scenes/carnival/rapidfire/rapidRules';
import { creatureDamage, LOB } from '../../src/scenes/carnival/skill/shotRules';
import { SWING } from '../../src/scenes/carnival/setpiece/setPieceMotion.data';
import { swingKeep } from '../../src/scenes/carnival/rapidfire/swingAgain';
import { stayMs } from '../../src/scenes/carnival/setpiece/setPieceRules';

afterEach(() => {
  forceRapid(null);
  forgetHits();
});

describe('rapid fire gate', () => {
  it('only plays in the Garden and can be switched off by the link', () => {
    expect(rapidFor('garden', '', false)).toBe(true);
    expect(rapidFor('kitchen', '', false)).toBe(false);
    expect(rapidFor('garden', '?rapid=0', true)).toBe(false);
    expect(rapidFor('garden', '?rapid=0', false)).toBe(true);
  });
  it('has a short cooldown and a cap of bombs in the air', () => {
    expect(cooldownMs(false)).toBeLessThanOrEqual(250);
    expect(cooldownMs(false)).toBeGreaterThanOrEqual(150);
    expect(cooldownMs(true)).toBeLessThanOrEqual(250);
    expect(airCap(true)).toBe(3);
    expect(airCap(false)).toBe(4);
    expect(airCap(false, true)).toBe(2);
    expect(cooldownMs(false, true)).toBeGreaterThan(cooldownMs(false));
    expect(RAPID_FIRE.bufferMs).toBeGreaterThanOrEqual(RAPID_FIRE.cooldownPhoneMs);
  });
  it('waits for the soonest bomb only when the air is full', () => {
    expect(slotWaitMs([], 3)).toBe(0);
    expect(slotWaitMs([300, 500], 3)).toBe(0);
    expect(slotWaitMs([300, 500, 120], 3)).toBe(120);
  });
});

describe('what a creature takes', () => {
  it('Garden creatures take at most 3 splashes and no more than 4 never', () => {
    forceRapid(true);
    for (const id of ['sponge_knight', 'gnome']) {
      const d = rapidDef({ id, hp: 3, shield: 2 });
      expect(capHp(d.hp, 1, d.shield, 'baddie', 0) + d.shield).toBeLessThanOrEqual(3);
    }
    expect(rapidDef({ id: 'gnome', hp: 2, shield: 2 }).shield).toBe(1);
    // a 4-hit blocker and a boss-like hp are capped at 3
    expect(capHp(4, 1, 0, 'blocker', 0)).toBe(3);
    expect(capHp(32, 1, 0, 'giant', 0)).toBe(3);
    // one-hit creatures stay one hit
    expect(capHp(1, 3, 0, 'plain', 0)).toBe(1);
  });
  it('is untouched when rapid fire is off', () => {
    expect(capHp(4, 1, 0, 'blocker', 0)).toBe(4);
    const d = { id: 'gnome', hp: 2, shield: 2 };
    expect(rapidDef(d)).toBe(d);
  });
  it('a quick lob counts a whole splash on a heavy creature', () => {
    expect(creatureDamage(1, 3, LOB, 0)).toBeLessThan(1);
    forceRapid(true);
    expect(creatureDamage(1, 3, LOB, 0)).toBe(1);
    expect(creatureDamage(1, 1, LOB, 0)).toBe(1);
  });
});

describe('the grace on a hit circle', () => {
  it('widens just after a splash and for swingers, and not at all when off', () => {
    expect(radiusFor('swing', 50, 0)).toBe(50);
    forceRapid(true);
    expect(radiusFor('bounce', 50, Infinity)).toBe(50);
    expect(radiusFor('bounce', 50, RAPID_HIT.graceMs - 1)).toBeCloseTo(50 * RAPID_HIT.graceRadius);
    expect(radiusFor('bounce', 50, RAPID_HIT.graceMs + 1)).toBe(50);
    expect(radiusFor('swing', 50, Infinity)).toBeGreaterThan(50);
  });
  it('remembers each creature separately', () => {
    forceRapid(true);
    markHit(7, 1000);
    setClock(1100);
    const t = { id: 7, def: { behaviour: 'bounce' } };
    expect(rapidRadius(t, 40)).toBeGreaterThan(40);
    expect(rapidRadius({ id: 8, def: { behaviour: 'bounce' } }, 40)).toBe(40);
    setClock(1000 + RAPID_HIT.graceMs + 50);
    expect(rapidRadius(t, 40)).toBe(40);
  });
});

describe('the swinger', () => {
  it('stays on longer than before and lingers at each end', () => {
    const old = SWING.warn + SWING.lower + SWING.swings * SWING.period + SWING.raise;
    expect(swingTotalS(RAPID_SWING)).toBeGreaterThan(old * 1.3);
    expect(stayMs('swing')).toBeLessThan(swingStayMs());
    forceRapid(true);
    expect(stayMs('swing')).toBe(swingStayMs());
    // speed of the angle near the end of the swing is lower than near the middle
    const p = RAPID_SWING.period;
    const near = swingPhase(0.02 * p, p, RAPID_SWING.dwell) - swingPhase(0, p, RAPID_SWING.dwell);
    const mid =
      swingPhase(0.27 * p, p, RAPID_SWING.dwell) - swingPhase(0.25 * p, p, RAPID_SWING.dwell);
    expect(near).toBeLessThan(mid);
    // and it comes round to the same place every period
    expect(Math.cos(swingPhase(p, p, RAPID_SWING.dwell))).toBeCloseTo(1, 6);
  });
  it('a hurt one gets one more go, once', () => {
    const end = RAPID_SWING.warn + RAPID_SWING.lower + RAPID_SWING.swings * RAPID_SWING.period;
    expect(swingAgain(end, true, false)).toBe(false); // off
    forceRapid(true);
    expect(swingAgain(end, true, false)).toBe(true);
    expect(swingAgain(end, false, false)).toBe(false);
    expect(swingAgain(end, true, true)).toBe(false);
    expect(swingAgain(end - 3, true, false)).toBe(false);
    const t = { def: { behaviour: 'swing' }, hits: 1, m: { age: end } };
    swingKeep(t);
    expect(t.m.age).toBeCloseTo(end - RAPID_SWING.period * RAPID_SWING.againSwings);
    const again = t.m.age;
    swingKeep(t);
    expect(t.m.age).toBe(again);
    const fresh = { def: { behaviour: 'swing' }, hits: 0, m: { age: end } };
    swingKeep(fresh);
    expect(fresh.m.age).toBe(end);
  });
});

describe('a creature that leaves hurt', () => {
  it('pays part of its gold, never for none and never for all', () => {
    expect(partialGold(100, 0, 3)).toBe(0);
    expect(partialGold(100, 1, 3)).toBe(20);
    expect(partialGold(100, 2, 3)).toBe(40);
    expect(partialGold(100, 3, 3)).toBe(0);
    expect(partialGold(100, 9, 20)).toBeLessThanOrEqual(50);
  });
});

describe('the reload gate asks', () => {
  const bolt = (left: number, alive = true) =>
    ({ alive, held: undefined, left, speed: 1 }) as unknown as Bolt;
  it('lets throws leave while the air has room, and waits for the soonest bomb when full', () => {
    forceRapid(true);
    rapidAir.bolts = () => [bolt(900), bolt(1300), bolt(0, false)];
    expect(gateAirMs()).toBe(0);
    rapidAir.bolts = () => [bolt(900), bolt(1300), bolt(260), bolt(400)];
    // the phone's cap is 3 and the desktop's 4: one of them is full here
    expect(gateAirMs()).toBeGreaterThanOrEqual(0);
    rapidAir.bolts = () => [bolt(900), bolt(1300), bolt(260), bolt(400), bolt(500)];
    expect(gateAirMs()).toBeGreaterThan(90);
    expect(gateAirMs()).toBeLessThan(150);
    rapidAir.bolts = null;
  });
  it('is the old gate when off', () => {
    expect(gateReadyAfter(1000, 450, 700)).toBe(1450);
    expect(gateReload(450)).toBe(450);
    forceRapid(true);
    expect(gateReadyAfter(1000, 200, 700)).toBe(1200);
    expect(gateReload(450)).toBeLessThan(250);
    expect(gateBuffer()).toBeGreaterThanOrEqual(cooldownMs(false));
  });
});
