import { describe, expect, it } from 'vitest';

import {
  handsPoint,
  planFlight,
  releaseCeiling,
  type StageBox,
} from '../../src/scenes/carnival/ammo/ammoRules';
import {
  WARN_SOUND,
  recipePeak,
  recipeSeconds,
} from '../../src/scenes/carnival/ammo/ammoSounds.data';
import type { AmmoDef, FlightSpec } from '../../src/scenes/carnival/ammo/ammo.types';
import { AMMO_IDS, BOMB_AMMO, ammoDef } from '../../src/scenes/carnival/ammo/bossAmmo.data';
import {
  WARN,
  arrowAlpha,
  impactS,
  inLauncherZone,
  leadS,
  loadBeat,
  loadPose,
  ringShare,
  warnBegan,
  warnStartS,
  warningsNow,
  type WarnInput,
} from '../../src/scenes/carnival/ammo/warnRules';
import { phasesFor } from '../../src/scenes/carnival/bosses/placeBossRules';
import { WORLD_TIERS } from '../../src/scenes/carnival/jeopardy/jeopardy.data';
import { tierFor } from '../../src/scenes/carnival/jeopardy/jeopardyRules';

const BOXES: Record<string, StageBox> = {
  upright: { left: 0, right: 720, top: 70, lineY: 768, bottom: 1280 },
  sideways: { left: 0, right: 1280, top: 70, lineY: 490, bottom: 720 },
};
/** Every boss's missile: the 24 painted ones and the baked bomb (25). */
const DEFS: AmmoDef[] = [...AMMO_IDS.map(ammoDef), BOMB_AMMO];
const DT = 1 / 30;
/** The first world and the last tier are enough for the timelines (the leads are checked for every tier). */
const ENDS = [WORLD_TIERS[0], WORLD_TIERS[WORLD_TIERS.length - 1]].map(
  (t) => (t as { upTo: number }).upTo,
);

interface Thrown {
  flight: FlightSpec;
  warn: boolean;
}

/** What a boss of `world` could throw in a box: from high and low, both sides, aimed (in the zone) and harmless. */
function throwsFor(def: AmmoDef, box: StageBox, world: number): Thrown[] {
  const tier = { telegraphS: tierFor(world, false).telegraphS, world };
  const mid = (box.left + box.right) / 2;
  const hands = handsPoint(mid, box.bottom);
  const speeds = phasesFor('bomber', world - 1).flatMap((p) => p.attacks.map((a) => a.speed));
  const out: Thrown[] = [];
  for (const speed of [Math.min(...speeds), Math.max(...speeds)])
    for (const fromX of [mid - 250, mid + 250])
      for (const fromY of [box.top + 60, releaseCeiling(box)])
        for (const aimed of [true, false])
          for (const side of [-1, 1]) {
            const to = aimed
              ? { x: hands.x + 20 * side, y: hands.y }
              : { x: mid + side * (box.right - box.left) * 0.4, y: box.bottom - 50 };
            const flight = planFlight({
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
            });
            // Hearts on: only an aimed one is a threat; it warns only if it comes down in the zone.
            out.push({ flight, warn: aimed && inLauncherZone(to, hands, box) });
          }
  return out;
}

const at = (x: Thrown, t: number): WarnInput => ({ on: true, warn: x.warn, flight: x.flight, t });

describe('the landing warning: one precise warning per missile that will really hit', () => {
  it('starts 0.8 to 1.0 s before the impact for every missile of every boss, never before it is thrown', () => {
    for (const def of DEFS)
      for (const box of Object.values(BOXES))
        for (const tier of WORLD_TIERS)
          for (const x of throwsFor(def, box, tier.upTo)) {
            const lead = leadS(x.flight);
            const label = `${def.id} world ${tier.upTo}`;
            expect(lead, label).toBeGreaterThanOrEqual(WARN.leadMin - 1e-9);
            expect(lead, label).toBeLessThanOrEqual(WARN.leadMax + 1e-9);
            expect(warnStartS(x.flight), label).toBeGreaterThanOrEqual(0);
            expect(warnStartS(x.flight) + lead).toBeCloseTo(impactS(x.flight), 9);
          }
  });

  it('shows the warning for exactly its lead, once, its ring closing on the impact; harmless ones get none', () => {
    const bad: string[] = [];
    let warned = 0;
    for (const def of DEFS)
      for (const box of Object.values(BOXES))
        for (const world of ENDS)
          for (const x of throwsFor(def, box, world)) {
            const label = `${def.id} world ${world} ${x.flight.aimed ? 'aimed' : 'wide'}`;
            const end = impactS(x.flight);
            let shown = 0;
            let begins = 0;
            let lastK = 0;
            let arrowS = 0;
            for (let t = 0; t < end + 0.2; t += DT) {
              if (x.warn && warnBegan(x.flight, t - DT, t)) begins++;
              const first = warningsNow([at(x, t)])[0];
              if (!first) continue;
              shown += DT;
              if (t >= end) bad.push(`${label}: shown after the impact`);
              if (first.k < lastK - 1e-9) bad.push(`${label}: ring opened again`);
              lastK = first.k;
              if (first.arrow > 0) arrowS += DT;
            }
            if (!x.warn) {
              if (shown > 0) bad.push(`${label}: a harmless one warned`);
              continue;
            }
            warned++;
            if (begins !== 1) bad.push(`${label}: began ${begins} times`);
            if (Math.abs(shown - leadS(x.flight)) > DT * 1.5) bad.push(`${label}: shown ${shown}`);
            if (lastK < 0.95) bad.push(`${label}: ring ended at ${lastK}`);
            // The arrow pops in and is gone within about half a second.
            if (
              arrowS > WARN.arrowHoldS + WARN.arrowFadeS + DT * 1.5 ||
              arrowS < WARN.arrowHoldS - DT
            )
              bad.push(`${label}: arrow up ${arrowS} s`);
          }
    expect(bad).toEqual([]);
    expect(warned).toBeGreaterThan(DEFS.length * 4);
  });

  it('never shows more than two arrows or three rings, however many are in the air', () => {
    const bad: string[] = [];
    for (const def of DEFS) {
      // A whole volley of aimed ones thrown 0.15 s apart (far more than the jeopardy ever allows).
      const volley = throwsFor(def, BOXES.upright as StageBox, 25).filter((x) => x.warn);
      if (volley.length <= 3) bad.push(`${def.id}: volley of ${volley.length}`);
      const longest = Math.max(...volley.map((x) => impactS(x.flight))) + volley.length * 0.15;
      for (const light of [false, true]) {
        const cap = light ? WARN.arrowCapLight : WARN.arrowCap;
        let most = 0;
        for (let t = 0; t < longest; t += DT) {
          const list = volley.map((x, i) => ({ ...at(x, t - i * 0.15), on: t - i * 0.15 >= 0 }));
          const w = warningsNow(list, light);
          most = Math.max(most, w.length);
          if (w.length > WARN.ringCap) bad.push(`${def.id}: ${w.length} rings`);
          w.forEach((q, i) => {
            if (i > 0 && q.left < (w[i - 1] as { left: number }).left) bad.push(`${def.id}: order`);
            if (i >= cap && q.arrow > 0) bad.push(`${def.id}: arrow ${i + 1} up`);
          });
        }
        if (most < 2) bad.push(`${def.id}: never overlapped`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('gives a missile that comes down outside the launcher zone no warning', () => {
    for (const box of Object.values(BOXES)) {
      const hands = handsPoint((box.left + box.right) / 2, box.bottom);
      expect(inLauncherZone(hands, hands, box)).toBe(true);
      expect(inLauncherZone({ x: hands.x + 140, y: hands.y }, hands, box)).toBe(true);
      expect(inLauncherZone({ x: box.right - 10, y: hands.y }, hands, box)).toBe(false);
      expect(inLauncherZone({ x: hands.x, y: box.lineY - 40 }, hands, box)).toBe(false);
    }
    const x = throwsFor(BOMB_AMMO, BOXES.sideways as StageBox, 3)[0] as Thrown;
    const off = { ...at(x, warnStartS(x.flight) + 0.1), warn: false };
    expect(warningsNow([off])).toEqual([]);
    expect(warningsNow([{ ...off, warn: true, on: false }])).toEqual([]);
  });

  it('closes the ring steadily and fades the arrow quickly', () => {
    expect(ringShare(0)).toBe(WARN.ringFrom);
    expect(ringShare(1)).toBe(WARN.ringTo);
    expect(ringShare(0.5)).toBeLessThan(ringShare(0.25));
    expect(arrowAlpha(-0.1)).toBe(0);
    expect(arrowAlpha(0)).toBe(1);
    expect(arrowAlpha(WARN.arrowHoldS)).toBe(1);
    expect(arrowAlpha(WARN.arrowHoldS + WARN.arrowFadeS)).toBe(0);
    expect(arrowAlpha(5)).toBe(0);
  });

  it('loads the throw over the last 0.4 s of the wind-up', () => {
    expect(loadBeat(Infinity)).toBe(0);
    expect(loadBeat(WARN.loadMs)).toBe(0);
    expect(loadBeat(WARN.loadMs / 2)).toBeCloseTo(0.5);
    expect(loadBeat(0)).toBe(1);
    expect(loadPose(1000)).toEqual({ backPx: 0, upPx: 0, grow: 1, tilt: 0, flash: false });
    expect(loadPose(WARN.loadMs * 0.95).flash).toBe(true);
    expect(loadPose(10).grow).toBeGreaterThan(1.15);
  });

  it('keeps the tick and the thud short, quiet and different', () => {
    for (const r of Object.values(WARN_SOUND)) {
      expect(recipeSeconds(r)).toBeLessThan(0.35);
      expect(recipePeak(r)).toBeLessThan(0.3);
    }
    expect(JSON.stringify(WARN_SOUND.tick)).not.toBe(JSON.stringify(WARN_SOUND.impact));
  });
});
