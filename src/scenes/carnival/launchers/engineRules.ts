/**
 * A launcher's engine and its feel under the `eng` arm (pure, unit-tested in `tests/unit/
 * engineRules.test.ts`; docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.3, E2). The engine and
 * the scale class give the pull's length and the time a full pull takes to fill (a quick pull still
 * fires: `drawnPower` lets it go at its floor), the camera knock and the tap kick. With the arm off
 * every number is today's, so play is unchanged.
 */

import type { EngineId, ScaleClass } from './catalog.types';
import { rowOf } from './catalogRules';
import { ENGINES, type TetherKind } from './engine.data';
import { CLASS_DRAW, ENGINE_TAP_KICK, KNOCK } from './engineMotion.data';
import type { LauncherSpec } from './launcher.types';

/** What a launcher's engine and class make of it. */
export interface EngineFeel {
  readonly engine: EngineId;
  readonly pullScale: number;
  readonly drawMs: number;
  /** The camera knock on release, 0 to 7 (today's sling is 1). */
  readonly camera: number;
  readonly tether: TetherKind;
}

/** Launcher `id`'s engine and scale class (a launcher the catalogue does not know is a pocket sling). */
export function engineOf(id: string): { engine: EngineId; scale: ScaleClass } {
  const row = rowOf(id);
  return { engine: row?.engine ?? 'sling', scale: row?.scale ?? 1 };
}

/** The feel of engine `engine` on a machine of class `scale`. */
export function engineFeel(engine: EngineId, scale: ScaleClass): EngineFeel {
  const e = ENGINES[engine];
  return {
    engine,
    pullScale: e.pullScale,
    drawMs: Math.round(e.drawMs * (1 + CLASS_DRAW * Math.max(0, scale - 3))),
    camera: e.camera,
    tether: e.tether,
  };
}

/** Launcher spec `spec` as its engine pulls it (`eng`), or exactly as it is (the arm off). */
export function withEngine(spec: LauncherSpec, eng: boolean): LauncherSpec {
  if (!eng) return spec;
  const { engine, scale } = engineOf(spec.gunId);
  const f = engineFeel(engine, scale);
  return { ...spec, pullScale: f.pullScale, drawMs: f.drawMs };
}

/** How many times today's knock the table's camera number `n` gives (1 for the sling, 3.7 for a colossus). */
export function knockMultiple(n: number): number {
  return 1 + KNOCK.perStep * (n - 1);
}

/**
 * The release's camera knock for a pull of `power`: today's (`camera` null: the arm off), none for a
 * camera of 0, else `knockMultiple(camera)` times it, its travel capped (`KNOCK.capPx` at `refWidth`)
 * and divided by `density` squared (the render scale), so it travels the same on every screen.
 */
export function knockFor(
  power: number,
  camera: number | null,
  density = 1,
): { ms: number; strength: number } | null {
  const p = Math.max(0, Math.min(1, Number.isFinite(power) ? power : 0));
  const today = { ms: KNOCK.ms, strength: KNOCK.base + KNOCK.perPower * p };
  if (camera === null) return today;
  if (camera <= 0) return null;
  const travel = Math.min(today.strength * knockMultiple(camera), KNOCK.capPx / KNOCK.refWidth);
  const d = density > 0 ? density : 1;
  return { ms: KNOCK.ms + KNOCK.msPerCamera * (camera - 1), strength: travel / (d * d) };
}

/** How far a plain click (no pull) kicks the rig, px: the engine's (`eng`), else today's `todayPx`. */
export function tapKickFor(engine: EngineId, eng: boolean, todayPx: number): number {
  return eng ? ENGINE_TAP_KICK[engine] : todayPx;
}
