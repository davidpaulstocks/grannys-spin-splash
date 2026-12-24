/**
 * What one release throws, shared by the sling and the mouse (pure plan, thin scheduler): today's
 * burst to the planned point (the first now, the rest a gap apart), or, with the `pay` arm on, a
 * volley's balloons each to its own ring. A new release ends a volley still leaving, so one launcher
 * never holds more balloons in flight than one volley and the presses since (the bolt pool is
 * `BOLT_CAP`; tested in `tests/unit/payVolley.test.ts`).
 */

import type Phaser from 'phaser';

import type { ShotOptions } from '../../controls/fire.types';
import type { Shot } from '../../skill/shotRules';
import { burstCount, type Pt } from '../launcherRules';
import type { LauncherSpec } from '../launcher.types';
import { VOLLEY } from './payload.data';

/** One bomb of a release: where it is aimed, when it leaves (ms after the release), its fan and size. */
export interface ReleaseShot {
  readonly x: number;
  readonly y: number;
  readonly delayMs: number;
  readonly spread: readonly number[];
  readonly sizeMul: number;
  /** One balloon of a volley (a later release ends the ones still waiting). */
  readonly volley: boolean;
}

/** What a release needs of its plan (`LaunchPlan`). */
export interface ReleaseLaunch {
  readonly point: Pt;
  readonly spread: readonly number[];
  /** A volley's landings, one balloon each (none for every other payload). */
  readonly shots?: readonly Pt[];
  readonly plan: { readonly fixed: boolean; readonly cageOnly: boolean };
}

/** The bombs of one release in the order they leave: a volley's to its rings, else today's burst. */
export function releasePlan(
  lp: ReleaseLaunch,
  spec: Pick<LauncherSpec, 'burst' | 'burstGapMs'>,
  power: number,
  size: number,
): ReleaseShot[] {
  if (lp.shots && lp.shots.length > 1)
    return lp.shots.map((p, i) => ({
      x: p.x,
      y: p.y,
      delayMs: i * VOLLEY.gapMs,
      spread: [0],
      sizeMul: 1,
      volley: true,
    }));
  const n = burstCount(spec, power);
  // A rapid burst's small bombs are the same size however hard the pull.
  const sizeMul = n > 1 ? 1 : size;
  return Array.from({ length: n }, (_, i) => ({
    x: lp.point.x,
    y: lp.point.y,
    delayMs: i * spec.burstGapMs,
    spread: lp.spread,
    sizeMul,
    volley: false,
  }));
}

/** The volley balloons still to leave, by scene. */
const _waiting = new WeakMap<Phaser.Scene, Phaser.Time.TimerEvent[]>();

/** How one release is thrown: its bombs' size, the first shots' help, the kind of throw (`skill/`). */
export interface ReleaseHow {
  readonly forgiving: boolean;
  readonly size: number;
  readonly shot?: Shot | null;
  /** The power a burst's count is read at (a mouse's quick lob counts as a light pull); else the throw's. */
  readonly burstPower?: number;
}

/** Throws a release: the first bomb now, the rest after their gaps; balloons of a volley still waiting are dropped. */
export function throwRelease(
  scene: Phaser.Scene,
  fire: { shootAt(x: number, y: number, o: ShotOptions): void },
  lp: ReleaseLaunch,
  spec: Pick<LauncherSpec, 'burst' | 'burstGapMs'>,
  power: number,
  o: ReleaseHow,
): void {
  for (const t of _waiting.get(scene) ?? []) t.remove(false);
  _waiting.delete(scene);
  const waiting: Phaser.Time.TimerEvent[] = [];
  for (const s of releasePlan(lp, spec, o.burstPower ?? power, o.size)) {
    const go = (): void =>
      fire.shootAt(s.x, s.y, {
        resolved: true,
        exact: true,
        fixed: lp.plan.fixed,
        cageOnly: lp.plan.cageOnly,
        forgiving: o.forgiving,
        spread: s.spread,
        sizeMul: s.sizeMul,
        quiet: false,
        ...(o.shot ? { shot: o.shot } : {}),
      });
    if (s.delayMs <= 0) go();
    else {
      const t = scene.time.delayedCall(s.delayMs, go);
      if (s.volley) waiting.push(t);
    }
  }
  if (waiting.length > 0) _waiting.set(scene, waiting);
}

/**
 * The most bolts one launcher holds in flight while releases come every `pressGapMs` (pure, for the
 * pool's test): each release's bombs leave as planned, a release ends the balloons of a volley still
 * waiting, and a bomb is in flight for `flightMs` after it leaves.
 */
export function peakInFlight(
  shots: readonly ReleaseShot[],
  pressGapMs: number,
  presses: number,
  flightMs: number,
): number {
  const leaves: number[] = [];
  for (let k = 0; k < presses; k++) {
    const at = k * pressGapMs;
    const next = (k + 1) * pressGapMs;
    for (const s of shots) {
      const t = at + s.delayMs;
      // A balloon of a volley still waiting when the next release comes is dropped.
      if (s.volley && s.delayMs > 0 && k + 1 < presses && t >= next) continue;
      leaves.push(t);
    }
  }
  let peak = 0;
  for (const t of leaves) {
    const alive = leaves.filter((u) => u <= t && u + flightMs > t).length;
    peak = Math.max(peak, alive * Math.max(1, shots[0]?.spread.length ?? 1));
  }
  return peak;
}
