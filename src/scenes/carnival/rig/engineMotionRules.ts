/**
 * How the rig moves when its engine lets go, and as it charges, under the `eng` arm (pure, unit-tested
 * in `tests/unit/engineMotion.test.ts`; numbers in `launchers/engineMotion.data.ts`). Each returns what
 * `releaseKick` returns for the sling (px back along the barrel, negative is forward; a stretch of its
 * height) plus a hop (px up). The draw-back of the pull is let go first; then the engine's own motion.
 */

import type { EngineId } from '../launchers/catalog.types';
import {
  DRAW_RETURN_MS,
  ENGINE_CHARGE,
  ENGINE_RELEASE,
  TREMBLE_RATE,
} from '../launchers/engineMotion.data';
import { releaseKick, tension } from './slingFeelRules';

/** The rig's release pose: px back along the barrel, a stretch of its height, px up. */
export interface ReleasePose {
  readonly backPx: number;
  readonly stretch: number;
  readonly hopPx?: number;
}

const ease = (k: number): number => k * k * (3 - 2 * k);

/** The engine's own motion `ms` after a release of pull `f` (0 to 1), or null once it has settled. */
function motion(engine: EngineId, ms: number, f: number): ReleasePose | null {
  const m = ENGINE_RELEASE[engine];
  switch (m.kind) {
    case 'lunge':
      return releaseKick(ms, f * m.scale, 0);
    case 'double': {
      const a = releaseKick(ms, f * m.scale, 0);
      const b = ms >= m.gapMs ? releaseKick(ms - m.gapMs, f * m.scale * m.second, 0) : null;
      if (!a && !b) return null;
      return {
        backPx: (a?.backPx ?? 0) + (b?.backPx ?? 0),
        stretch: (a?.stretch ?? 0) + (b?.stretch ?? 0),
      };
    }
    case 'recoil':
      return ms >= m.ms ? null : { backPx: m.px * f * Math.exp((-3 * ms) / m.ms), stretch: 0 };
    case 'wobble': {
      if (ms >= m.ms) return null;
      const t = ms / m.ms;
      const backPx = -m.px * f * Math.exp(-3 * t) * Math.sin(2 * Math.PI * m.wobbles * t);
      return { backPx, stretch: (-backPx / 200) * f };
    }
    case 'hop':
      return ms >= m.ms
        ? null
        : { backPx: 0, stretch: 0, hopPx: m.px * f * Math.sin((Math.PI * ms) / m.ms) };
    case 'jump': {
      const k = ms / m.peakMs;
      if (k >= 6) return null;
      return { backPx: -m.px * f * k * Math.exp(1 - k), stretch: 0 };
    }
    case 'roll': {
      if (ms >= m.outMs + m.homeMs) return null;
      const out = ms < m.outMs ? ms / m.outMs : 1 - ease((ms - m.outMs) / m.homeMs);
      return { backPx: m.px * f * out, stretch: 0 };
    }
    case 'thud': {
      const t = ms - m.atMs;
      if (t > 160) return null;
      return {
        backPx: 0,
        stretch: 0,
        hopPx: t < 0 ? 0 : -m.px * Math.exp(-t / 45) * Math.min(1, t / 12),
      };
    }
  }
}

/**
 * The rig's pose `ms` after engine `engine` let go of a pull of `f`, drawn back `pulledBackPx` (as
 * `releaseKick`): the sling's is today's; the others let the draw-back go at once and add their own.
 * Null once settled.
 */
export function engineRelease(
  engine: EngineId,
  ms: number,
  f: number,
  pulledBackPx: number,
): ReleasePose | null {
  if (!(ms >= 0)) return null;
  if (engine === 'sling') return releaseKick(ms, f, pulledBackPx);
  const own = motion(engine, ms, Math.max(0, Math.min(1, f)));
  const back = pulledBackPx * Math.exp(-ms / DRAW_RETURN_MS);
  if (!own && back < 0.5) return null;
  return { backPx: (own?.backPx ?? 0) + back, stretch: own?.stretch ?? 0, hopPx: own?.hopPx ?? 0 };
}

/** How the rig looks as engine `engine` charges a pull drawn to `shown` (0 to 1), at `nowMs`: a turn, px back, a stretch. */
export function engineCharge(
  engine: EngineId,
  shown: number,
  nowMs: number,
): { rot: number; back: number; stretch: number } {
  const c = ENGINE_CHARGE[engine];
  const s = Math.max(0, Math.min(1, shown));
  // `|| 0` keeps a still machine at +0 (never -0).
  return {
    rot: c.tremble * tension(s) * Math.sin(nowMs * TREMBLE_RATE) || 0,
    back: c.lean * s || 0,
    stretch: c.lift * s || 0,
  };
}
