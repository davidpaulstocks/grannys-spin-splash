/** The eight launchers, the table that puts every blaster on one, and the numbers that grow them up the ladder. */

import { LAUNCHER_CATALOG, builtPayloadOf } from './catalogRules';
import type { Archetype, LauncherId } from './launcher.types';
import { LAST_LAUNCHER_PAYLOAD, PAY_BUILT_PAYLOADS } from './payloads/payBuilt';

/** The owner: the boomerang flies out and back, so its impact is hard to see; it is not ready, and its two blasters (Banana, Aurora) throw a bouncer instead. Set true to bring it back (the unit tests keep testing its mechanics, so they run with it on). */
export const BOOMERANG_READY: boolean = import.meta.env.MODE === 'test';
import { PAY_ARCHETYPES } from './payloads/payloadArchetypes';

export const ARCHETYPES: Readonly<Record<LauncherId, Archetype>> = {
  // Quick light pulls, a small fast bomb.
  bomb: {
    id: 'bomb',
    label: 'Bomb',
    pullScale: 0.8,
    rangeCurve: 1.5,
    drawMs: 0,
    speed: 1.3,
    size: 0.85,
    fan: 1,
    fanStep: 0,
    burst: 1,
    burstGapMs: 0,
    splash: 0,
    bounces: 0,
    pierce: 0,
    puddleS: 0,
    puddleR: 0,
    shake: 0,
  },
  // Big and slow, a long pull and time to draw, a big splash and a thump.
  lobber: {
    id: 'lobber',
    label: 'Lobber',
    pullScale: 1.15,
    rangeCurve: 2,
    drawMs: 550,
    speed: 0.65,
    size: 1.5,
    fan: 1,
    fanStep: 0,
    burst: 1,
    burstGapMs: 0,
    splash: 105,
    bounces: 0,
    pierce: 0,
    puddleS: 0,
    puddleR: 0,
    shake: 5,
  },
  // Three bombs in a fan: three rings.
  triple: {
    id: 'triple',
    label: 'Triple',
    pullScale: 1,
    rangeCurve: 1.8,
    drawMs: 120,
    speed: 1,
    size: 0.85,
    fan: 3,
    fanStep: 0.13,
    burst: 1,
    burstGapMs: 0,
    splash: 0,
    bounces: 0,
    pierce: 0,
    puddleS: 0,
    puddleR: 0,
    shake: 0,
  },
  // Hops off the floor or the first target to the next one.
  bouncer: {
    id: 'bouncer',
    label: 'Bouncer',
    pullScale: 1,
    rangeCurve: 1.8,
    drawMs: 0,
    speed: 1,
    size: 1,
    fan: 1,
    fanStep: 0,
    burst: 1,
    burstGapMs: 0,
    splash: 0,
    bounces: 1,
    pierce: 0,
    puddleS: 0,
    puddleR: 0,
    shake: 0,
  },
  // Fast, passes through every target on the line to the ring.
  piercer: {
    id: 'piercer',
    label: 'Piercer',
    pullScale: 1.05,
    rangeCurve: 1.6,
    drawMs: 200,
    speed: 1.6,
    size: 0.9,
    fan: 1,
    fanStep: 0,
    burst: 1,
    burstGapMs: 0,
    splash: 0,
    bounces: 0,
    pierce: 99,
    puddleS: 0,
    puddleR: 0,
    shake: 0,
  },
  // Leaves a soaking puddle that keeps hitting what stands in it.
  puddle: {
    id: 'puddle',
    label: 'Puddle',
    pullScale: 1,
    rangeCurve: 1.8,
    drawMs: 150,
    speed: 0.9,
    size: 1.1,
    fan: 1,
    fanStep: 0,
    burst: 1,
    burstGapMs: 0,
    splash: 0,
    bounces: 0,
    pierce: 0,
    puddleS: 2,
    puddleR: 80,
    shake: 0,
  },
  // A quick burst of small bombs on one release.
  rapid: {
    id: 'rapid',
    label: 'Rapid',
    pullScale: 0.9,
    rangeCurve: 1.6,
    drawMs: 0,
    speed: 1.15,
    size: 0.62,
    fan: 1,
    fanStep: 0,
    burst: 3,
    burstGapMs: 95,
    splash: 0,
    bounces: 0,
    pierce: 0,
    puddleS: 0,
    puddleR: 0,
    shake: 0,
  },
  // A huge splash radius.
  wide: {
    id: 'wide',
    label: 'Wide',
    pullScale: 1.05,
    rangeCurve: 1.9,
    drawMs: 350,
    speed: 0.8,
    size: 1.2,
    fan: 1,
    fanStep: 0,
    burst: 1,
    burstGapMs: 0,
    splash: 165,
    bounces: 0,
    pierce: 0,
    puddleS: 0,
    puddleR: 0,
    shake: 2,
  },
  // Thrown only with the `pay` arm on (payloads/payloadArchetypes.ts).
  ...PAY_ARCHETYPES,
};

/**
 * Every launcher's archetype, by id: the payload its catalogue row names when that payload is built,
 * else its row's fallback (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.6). The retired
 * blasters keep theirs.
 */
export const LAUNCHER_BY_GUN: Readonly<Record<string, LauncherId>> = {
  pistol: 'bomb',
  hose: 'puddle',
  ...Object.fromEntries(LAUNCHER_CATALOG.map((r) => [r.id, builtPayloadOf(r.id)])),
};

/**
 * The same with the `pay` arm on: a launcher whose payload the arm builds throws its own, and the last
 * launcher on the ladder (the Macaron Blaster) throws the last launcher's own payload.
 */
export const LAUNCHER_BY_GUN_PAY: Readonly<Record<string, LauncherId>> = {
  ...LAUNCHER_BY_GUN,
  ...Object.fromEntries(
    LAUNCHER_CATALOG.map((r) => {
      const own = builtPayloadOf(r.id, PAY_BUILT_PAYLOADS);
      return [r.id, own === 'boomerang' && !BOOMERANG_READY ? 'bouncer' : own];
    }),
  ),
  [LAUNCHER_CATALOG[LAUNCHER_CATALOG.length - 1]?.id ?? '']: LAST_LAUNCHER_PAYLOAD,
};

/** Rarity rank (common 0 .. ultimate 8) to a stage 0..3: how far up the ladder a blaster stands. */
export const STAGE_BY_RARITY_RANK: readonly number[] = [0, 0, 1, 1, 2, 2, 3, 3, 3];

/** How the stage grows each launcher (beyond sizes): see launcherRules.ts. */
export const GROWTH = {
  /** Splash, puddle radius and shake grow this much a stage, and with the power rating. */
  perStage: 0.22,
  perDecadeOfPower: 0.06,
  maxPowerFactor: 1.4,
  radiusCapPx: 260,
  /** Fan bombs gained at stage 2 (a fan of 3 becomes 5), rapid bombs a stage, puddle seconds a stage. */
  fanStage: 2,
  fanExtra: 2,
  rapidPerStage: 1,
  puddleSPerStage: 0.5,
  /** Bounces: one more at stage 1 and again at stage 3. */
  bounceStages: [1, 3],
  /** A plain bomb gets a small burst at stage 2 and twin bombs at stage 3. */
  bombSplash: 40,
  bombSplashStage: 2,
  bombTwinStage: 3,
  /** A piercer's bomb grows 15% a stage. */
  piercerSizePerStage: 0.15,
  /** A pull that has not drawn fully fires at least this share of its power at once. */
  drawFloor: 0.35,
  /** The reference POWER rating (the first blaster). */
  baseRating: 200,
} as const;
